import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        // التحقق من صلاحيات المدير
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // قراءة جميع الكتب من Test database
        // استخدام fetch API لقراءة من Test
        const appId = Deno.env.get('BASE44_APP_ID');
        const token = await base44.auth.getAccessToken();
        
        const response = await fetch(`https://api.base44.com/v1/apps/${appId}/entities/Book?limit=10000&sort=-created_date&environment=dev`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Failed to fetch test books: ${response.statusText}`);
        }
        
        const testBooks = await response.json();
        
        if (!testBooks || testBooks.length === 0) {
            return Response.json({ 
                success: true, 
                message: 'لا توجد كتب في قاعدة Test للنقل',
                count: 0
            });
        }

        console.log(`Found ${testBooks.length} books in Test database`);

        // تحضير البيانات للنقل (إزالة الحقول التي لا نحتاجها)
        const booksToMigrate = testBooks.map(book => {
            const bookData = { ...book.data };
            // إزالة أي حقول قد تسبب مشاكل
            delete bookData.id;
            delete bookData.created_date;
            delete bookData.updated_date;
            delete bookData.created_by;
            return bookData;
        });

        // النقل على دفعات (100 كتاب في كل دفعة)
        const batchSize = 100;
        let totalMigrated = 0;
        const results = [];

        for (let i = 0; i < booksToMigrate.length; i += batchSize) {
            const batch = booksToMigrate.slice(i, i + batchSize);
            
            console.log(`Processing batch ${Math.floor(i / batchSize) + 1}, ${batch.length} books`);
            
            try {
                await base44.asServiceRole.entities.Book.bulkCreate(batch);
                totalMigrated += batch.length;
                console.log(`Batch ${Math.floor(i / batchSize) + 1} succeeded`);
                results.push({
                    batch: Math.floor(i / batchSize) + 1,
                    count: batch.length,
                    status: 'success'
                });
            } catch (error) {
                console.error(`Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message);
                results.push({
                    batch: Math.floor(i / batchSize) + 1,
                    count: batch.length,
                    status: 'error',
                    error: error.message
                });
            }
        }

        return Response.json({
            success: true,
            message: `تم نقل ${totalMigrated} كتاب من Test إلى Production`,
            totalBooks: testBooks.length,
            totalMigrated,
            batches: results
        });

    } catch (error) {
        return Response.json({ 
            success: false,
            error: error.message 
        }, { status: 500 });
    }
});