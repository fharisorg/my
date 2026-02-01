import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // Fetch all books from Test database
        const response = await fetch(`${Deno.env.get('BASE44_API_URL')}/apps/${Deno.env.get('BASE44_APP_ID')}/entities/Book/records?limit=10000&environment=dev`, {
            headers: {
                'Authorization': `Bearer ${Deno.env.get('BASE44_SERVICE_ROLE_KEY')}`
            }
        });
        
        const testBooks = await response.json();
        
        if (!testBooks || testBooks.length === 0) {
            return Response.json({ 
                success: true, 
                message: 'No books found in Test database',
                migrated: 0 
            });
        }

        // Prepare books data for production
        const booksToMigrate = testBooks.map(book => {
            const bookData = { ...book.data };
            
            // Convert numeric fields properly
            if (bookData.publication_year) bookData.publication_year = Number(bookData.publication_year);
            if (bookData.pages) bookData.pages = Number(bookData.pages);
            if (bookData.rating) bookData.rating = Number(bookData.rating);
            if (bookData.reviews_count) bookData.reviews_count = Number(bookData.reviews_count);
            
            // Ensure boolean fields
            bookData.is_featured = !!bookData.is_featured;
            bookData.audio_available = !!bookData.audio_available;
            
            // Remove null values
            Object.keys(bookData).forEach(key => {
                if (bookData[key] === null || bookData[key] === undefined) {
                    delete bookData[key];
                }
            });
            
            return bookData;
        });

        // Migrate in batches of 100
        const batchSize = 100;
        let migratedCount = 0;
        const errors = [];

        for (let i = 0; i < booksToMigrate.length; i += batchSize) {
            const batch = booksToMigrate.slice(i, i + batchSize);
            
            try {
                await base44.asServiceRole.entities.Book.bulkCreate(batch);
                migratedCount += batch.length;
            } catch (error) {
                errors.push({
                    batch: Math.floor(i / batchSize) + 1,
                    error: error.message
                });
            }
        }

        return Response.json({
            success: true,
            message: `Successfully migrated ${migratedCount} books from Test to Production`,
            total_in_test: testBooks.length,
            migrated: migratedCount,
            errors: errors.length > 0 ? errors : undefined
        });

    } catch (error) {
        return Response.json({ 
            success: false,
            error: error.message 
        }, { status: 500 });
    }
});