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

        const needsEnrichment = !book.summary || !book.description || !book.tags || book.tags.length === 0 || 
          book.summary.length < 50 || book.description.length < 100;
        
        if (!needsEnrichment) {
          continue;
        }

        // Prepare prompt for AI with web context
        const prompt = `أنت خبير متخصص في الكتب العربية والعالمية المترجمة. لديك المعلومات التالية عن كتاب:

العنوان: ${book.title}
المؤلف: ${book.author_name || 'غير محدد'}
الناشر: ${book.publisher_name || 'غير محدد'}
التصنيف: ${book.category || 'غير محدد'}
سنة النشر: ${book.publication_year || 'غير محددة'}
${book.summary ? `الملخص الحالي: ${book.summary}` : ''}
${book.description ? `الوصف الحالي: ${book.description}` : ''}
${book.tags && book.tags.length > 0 ? `الوسوم الحالية: ${book.tags.join('، ')}` : ''}

المطلوب منك:
1. ${book.summary && book.summary.length >= 50 ? 'تحسين وإعادة صياغة' : 'إنشاء'} ملخص قصير وجذاب (2-4 جمل) يجذب القراء ويثير فضولهم
2. ${book.description && book.description.length >= 100 ? 'تحسين وتوسيع' : 'إنشاء'} وصف تفصيلي شامل (5-8 جمل) يغطي محتوى الكتاب وأهميته وما يميزه
3. ${book.tags && book.tags.length > 0 ? 'تحسين وإضافة' : 'اقتراح'} 6-10 وسوم دقيقة باللغة العربية تصف الموضوعات الرئيسية، النوع الأدبي، المواضيع الفرعية

معايير الجودة:
- استخدم معلومات دقيقة من الإنترنت عن الكتاب إن كان معروفاً
- اجعل النصوص جذابة ومشوقة تحفز على القراءة
- استخدم اللغة العربية الفصحى الحديثة
- ركز على القيمة التي سيحصل عليها القارئ
- تجنب المبالغة أو الادعاءات غير الدقيقة
- اجعل الوسوم محددة ومفيدة للبحث والتصنيف`;

        const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          add_context_from_internet: true,
          response_json_schema: {
            type: "object",
            properties: {
              summary: { 
                type: "string", 
                description: "ملخص قصير جذاب 2-4 جمل يثير الفضول"
              },
              description: { 
                type: "string", 
                description: "وصف تفصيلي شامل 5-8 جمل يغطي المحتوى والقيمة"
              },
              tags: { 
                type: "array", 
                items: { type: "string" },
                description: "6-10 وسوم دقيقة ومتنوعة للتصنيف والبحث"
              },
              enhanced_title: {
                type: "string",
                description: "عنوان محسّن للكتاب إذا كان العنوان الأصلي قصير جداً أو يحتاج توضيح (اتركه فارغاً إن لم يكن ضرورياً)"
              }
            },
            required: ["summary", "description", "tags"]
          }
        });

        // Update book with enriched content
        const updateData = {};
        
        // Always update if the new content is better/longer
        if (!book.summary || book.summary.length < 50 || response.summary.length > book.summary.length) {
          updateData.summary = response.summary;
        }
        
        if (!book.description || book.description.length < 100 || response.description.length > book.description.length) {
          updateData.description = response.description;
        }
        
        // Merge tags: keep existing unique tags and add new ones
        const existingTags = book.tags || [];
        const newTags = response.tags || [];
        const mergedTags = [...new Set([...existingTags, ...newTags])].slice(0, 12);
        
        if (mergedTags.length > existingTags.length) {
          updateData.tags = mergedTags;
        }
        
        // Update title only if suggested and current title is too short
        if (response.enhanced_title && response.enhanced_title.trim() && 
            book.title.length < 20 && response.enhanced_title !== book.title) {
          updateData.title = response.enhanced_title;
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