import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { bookIds } = await req.json();
    
    if (!bookIds || bookIds.length === 0) {
      return Response.json({ error: 'يجب تحديد كتاب واحد على الأقل' }, { status: 400 });
    }

    const enrichedCount = { total: bookIds.length, enriched: 0, failed: 0 };
    const errors = [];

    for (const bookId of bookIds) {
      try {
        const book = await base44.asServiceRole.entities.Book.get(bookId);
        if (!book) {
          errors.push({ bookId, error: 'الكتاب غير موجود' });
          enrichedCount.failed++;
          continue;
        }

        const needsEnrichment = !book.summary || !book.description || !book.tags || book.tags.length === 0;
        
        if (!needsEnrichment) {
          continue;
        }

        // Prepare prompt for AI
        const prompt = `أنت خبير في الكتب العربية. لديك المعلومات التالية عن كتاب:

العنوان: ${book.title}
المؤلف: ${book.author_name || 'غير محدد'}
الناشر: ${book.publisher_name || 'غير محدد'}
التصنيف: ${book.category || 'غير محدد'}
${book.summary ? `الملخص الحالي: ${book.summary}` : ''}
${book.description ? `الوصف الحالي: ${book.description}` : ''}

المطلوب:
1. إنشاء ملخص قصير وجذاب (2-3 جمل) ${book.summary ? 'أو تحسين الملخص الموجود' : ''}
2. إنشاء وصف تفصيلي شامل (4-6 جمل) ${book.description ? 'أو تحسين الوصف الموجود' : ''}
3. اقتراح 5-8 وسوم مناسبة باللغة العربية تصف محتوى الكتاب وموضوعاته

تأكد من أن المحتوى:
- دقيق وواقعي بناءً على معلومات الكتاب المعروفة
- جذاب ويشجع القارئ
- باللغة العربية الفصحى
- مناسب لمنصة فهارس للكتب الإلكترونية`;

        const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              summary: { type: "string", description: "ملخص قصير 2-3 جمل" },
              description: { type: "string", description: "وصف تفصيلي 4-6 جمل" },
              tags: { 
                type: "array", 
                items: { type: "string" },
                description: "5-8 وسوم مناسبة"
              }
            },
            required: ["summary", "description", "tags"]
          }
        });

        // Update book with enriched content
        const updateData = {};
        if (!book.summary || book.summary.length < 50) {
          updateData.summary = response.summary;
        }
        if (!book.description || book.description.length < 100) {
          updateData.description = response.description;
        }
        if (!book.tags || book.tags.length === 0) {
          updateData.tags = response.tags.slice(0, 8);
        }

        if (Object.keys(updateData).length > 0) {
          await base44.asServiceRole.entities.Book.update(bookId, updateData);
          enrichedCount.enriched++;
        }

      } catch (error) {
        errors.push({ bookId, bookTitle: book?.title, error: error.message });
        enrichedCount.failed++;
      }
    }

    return Response.json({
      success: true,
      message: `تم إثراء ${enrichedCount.enriched} كتاب بنجاح`,
      stats: enrichedCount,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});