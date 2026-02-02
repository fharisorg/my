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
    
    // جلب المؤلفين الحاليين
    const existingAuthors = await base44.asServiceRole.entities.Author.list();
    const existingAuthorNames = new Set(existingAuthors.map(a => a.name.toLowerCase()));
    
    // استخراج أسماء المؤلفين من الكتب
    const authorNames = new Set();
    for (const book of books) {
      if (book.author_name && !existingAuthorNames.has(book.author_name.toLowerCase())) {
        authorNames.add(book.author_name);
      }
    }
    
    // إنشاء المؤلفين الجدد
    const createdAuthors = [];
    for (const authorName of authorNames) {
      const author = await base44.asServiceRole.entities.Author.create({
        name: authorName
      });
      createdAuthors.push(author);
    }

    // ربط الكتب بالمؤلفين الجدد
    let linkedCount = 0;
    for (const author of createdAuthors) {
      const matchingBooks = books.filter(book => 
        book.author_name === author.name && !book.author_id
      );
      
      for (const book of matchingBooks) {
        await base44.asServiceRole.entities.Book.update(book.id, {
          author_id: author.id,
          author_name: author.name
        });
        linkedCount++;
      }
    }

    return Response.json({
      success: true,
      message: `تم استيراد ${createdAuthors.length} مؤلف جديد وربط ${linkedCount} كتاب`,
      created_count: createdAuthors.length,
      linked_count: linkedCount,
      authors: createdAuthors.map(a => a.name)
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});