import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        console.log('Starting publishers linking process...');

        // جلب جميع الناشرين
        const publishers = [];
        let publisherSkip = 0;
        const publisherBatchSize = 500;
        
        while (true) {
            const batch = await base44.asServiceRole.entities.Publisher.filter(
                {},
                '-created_date',
                publisherBatchSize,
                publisherSkip
            );
            
            if (batch.length === 0) break;
            publishers.push(...batch);
            publisherSkip += batch.length;
            
            if (batch.length < publisherBatchSize) break;
        }

        console.log(`Fetched ${publishers.length} publishers`);

        // إنشاء map من اسم الناشر إلى معرفه
        const publisherMap = new Map();
        for (const publisher of publishers) {
            if (publisher.name) {
                publisherMap.set(publisher.name.trim().toLowerCase(), publisher.id);
            }
        }

        console.log(`Created publisher map with ${publisherMap.size} entries`);

        // جلب جميع الكتب
        const allBooks = [];
        let bookSkip = 0;
        const bookBatchSize = 500;
        
        while (true) {
            console.log(`Fetching books batch, skip: ${bookSkip}`);
            const batch = await base44.asServiceRole.entities.Book.filter(
                {},
                '-created_date',
                bookBatchSize,
                bookSkip
            );
            
            if (batch.length === 0) break;
            allBooks.push(...batch);
            bookSkip += batch.length;
            
            if (batch.length < bookBatchSize) break;
        }

        console.log(`Fetched ${allBooks.length} books`);

        // معالجة الكتب على دفعات
        const batchSize = 100;
        let updatedCount = 0;
        let alreadyLinkedCount = 0;
        let publisherNotFoundCount = 0;
        const results = [];

        for (let i = 0; i < allBooks.length; i += batchSize) {
            const batch = allBooks.slice(i, i + batchSize);
            console.log(`Processing batch ${Math.floor(i / batchSize) + 1}, ${batch.length} books`);

            const updates = [];

            for (const book of batch) {
                // تخطي الكتب المربوطة بالفعل
                if (book.publisher_id) {
                    alreadyLinkedCount++;
                    continue;
                }

                // البحث عن الناشر
                if (book.publisher_name) {
                    const publisherKey = book.publisher_name.trim().toLowerCase();
                    const publisherId = publisherMap.get(publisherKey);

                    if (publisherId) {
                        updates.push({
                            id: book.id,
                            publisher_id: publisherId
                        });
                    } else {
                        publisherNotFoundCount++;
                        console.log(`Publisher not found for book: ${book.title}, publisher: ${book.publisher_name}`);
                    }
                } else {
                    publisherNotFoundCount++;
                }
            }

            // تنفيذ التحديثات
            if (updates.length > 0) {
                try {
                    for (const update of updates) {
                        await base44.asServiceRole.entities.Book.update(update.id, { publisher_id: update.publisher_id });
                        // تأخير لتجنب تجاوز حد الطلبات
                        await new Promise(resolve => setTimeout(resolve, 200));
                    }
                    updatedCount += updates.length;
                    results.push({
                        batch: Math.floor(i / batchSize) + 1,
                        count: updates.length,
                        status: 'success'
                    });
                    console.log(`Batch ${Math.floor(i / batchSize) + 1} succeeded, updated ${updates.length} books`);
                } catch (error) {
                    console.error(`Batch ${Math.floor(i / batchSize) + 1} failed:`, error);
                    results.push({
                        batch: Math.floor(i / batchSize) + 1,
                        count: updates.length,
                        status: 'error',
                        error: error.message
                    });
                }
            } else {
                console.log(`Batch ${Math.floor(i / batchSize) + 1} had no updates`);
            }
        }

        return Response.json({
            success: true,
            message: `تم ربط ${updatedCount} كتاب بالناشرين`,
            totalBooks: allBooks.length,
            updatedBooks: updatedCount,
            alreadyLinked: alreadyLinkedCount,
            publisherNotFound: publisherNotFoundCount,
            batches: results
        });

    } catch (error) {
        console.error('Error linking books to publishers:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});