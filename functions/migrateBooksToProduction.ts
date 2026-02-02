import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        // التحقق من صلاحيات المدير
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // قراءة جميع الكتب من Test
        let allBooks = [];
        let skip = 0;
        const limit = 1000;
        
        while (true) {
            const batch = await base44.asServiceRole.entities.Book.filter({}, '-created_date', limit, skip, 'dev');
            if (!batch || batch.length === 0) break;
            allBooks = allBooks.concat(batch);
            if (batch.length < limit) break;
            skip += limit;
        }
        
        const testBooks = allBooks;
        
        if (!testBooks || testBooks.length === 0) {
            return Response.json({ 
                success: true, 
                message: 'لا توجد كتب في قاعدة Test للنقل',
                count: 0
            });
        }

        // تحضير البيانات للنقل (التأكد من وجود الحقول المطلوبة)
        const booksToMigrate = testBooks.map(book => {
            // book.data يحتوي على بيانات الكتاب
            return book.data;
        }).filter(book => book && book.title); // تصفية الكتب التي لا تحتوي على عنوان

        // النقل على دفعات (100 كتاب في كل دفعة)
        const batchSize = 100;
        let totalMigrated = 0;
        const results = [];

        for (let i = 0; i < booksToMigrate.length; i += batchSize) {
            const batch = booksToMigrate.slice(i, i + batchSize);
            
            try {
                await base44.asServiceRole.entities.Book.bulkCreate(batch, 'prod');
                totalMigrated += batch.length;
                results.push({
                    batch: Math.floor(i / batchSize) + 1,
                    count: batch.length,
                    status: 'success'
                });
            } catch (error) {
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