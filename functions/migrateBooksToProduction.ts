import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        // التحقق من صلاحيات المدير
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // قراءة جميع الكتب من Test باستخدام service role
        const testBooks = await base44.asServiceRole.entities.Book.list('-created_date', 5000);
        
        console.log(`Total books found: ${testBooks?.length || 0}`);
        
        if (!testBooks || testBooks.length === 0) {
            return Response.json({ 
                success: true, 
                message: 'لا توجد كتب في قاعدة Test للنقل',
                count: 0
            });
        }

        // تحضير البيانات للنقل
        const booksToMigrate = testBooks
            .filter(book => book && book.title) // book نفسه يحتوي على البيانات مباشرة
            .map(book => ({
                title: book.title,
                author_name: book.author_name,
                author_id: book.author_id,
                summary: book.summary,
                description: book.description,
                publisher_id: book.publisher_id,
                publisher_name: book.publisher_name,
                tags: book.tags,
                cover_image: book.cover_image,
                category: book.category,
                publication_year: book.publication_year,
                pages: book.pages,
                isbn: book.isbn,
                download_links: book.download_links,
                purchase_links: book.purchase_links,
                rating: book.rating,
                reviews_count: book.reviews_count,
                is_featured: book.is_featured,
                audio_available: book.audio_available
            }));

        console.log(`Found ${booksToMigrate.length} books with titles to migrate`);
        if (booksToMigrate.length > 0) {
            console.log('First book sample:', JSON.stringify(booksToMigrate[0], null, 2));
        }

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
                results.push({
                    batch: Math.floor(i / batchSize) + 1,
                    count: batch.length,
                    status: 'success'
                });
                console.log(`Batch ${Math.floor(i / batchSize) + 1} succeeded`);
            } catch (error) {
                console.error(`Batch ${Math.floor(i / batchSize) + 1} failed:`, error);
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
        console.error('Error in migration:', error);
        return Response.json({ 
            success: false,
            error: error.message 
        }, { status: 500 });
    }
});