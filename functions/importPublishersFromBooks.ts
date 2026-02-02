import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // جلب جميع الكتب
    const books = await base44.asServiceRole.entities.Book.list();
    
    // جلب الناشرين الحاليين
    const existingPublishers = await base44.asServiceRole.entities.Publisher.list();
    const existingPublisherNames = new Set(existingPublishers.map(p => p.name.toLowerCase()));
    
    // استخراج أسماء الناشرين من الكتب
    const publisherNames = new Set();
    for (const book of books) {
      if (book.publisher_name && !existingPublisherNames.has(book.publisher_name.toLowerCase())) {
        publisherNames.add(book.publisher_name);
      }
    }
    
    // إنشاء الناشرين الجدد
    const createdPublishers = [];
    for (const publisherName of publisherNames) {
      const publisher = await base44.asServiceRole.entities.Publisher.create({
        name: publisherName
      });
      createdPublishers.push(publisher);
    }

    // ربط الكتب بالناشرين الجدد
    let linkedCount = 0;
    for (const publisher of createdPublishers) {
      const matchingBooks = books.filter(book => 
        book.publisher_name === publisher.name && !book.publisher_id
      );
      
      for (const book of matchingBooks) {
        await base44.asServiceRole.entities.Book.update(book.id, {
          publisher_id: publisher.id,
          publisher_name: publisher.name
        });
        linkedCount++;
      }
    }

    return Response.json({
      success: true,
      message: `تم استيراد ${createdPublishers.length} ناشر جديد وربط ${linkedCount} كتاب`,
      created_count: createdPublishers.length,
      linked_count: linkedCount,
      publishers: createdPublishers.map(p => p.name)
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});