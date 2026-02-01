import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const csvText = await file.text();
    const lines = csvText.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return Response.json({ error: 'CSV file is empty or invalid' }, { status: 400 });
    }

    // Skip header row
    const dataLines = lines.slice(1);
    const books = [];

    for (const line of dataLines) {
      const values = parseCSVLine(line);
      
      if (values.length < 14) continue;

      const book = {
        isbn: values[0] || undefined,
        title: values[1],
        author_name: values[2] || undefined,
        publisher_name: values[3] || undefined,
        category: values[4] || undefined,
        summary: values[5] || undefined,
        description: values[6] || undefined,
        cover_image: values[7] || undefined,
        publication_year: values[8] ? parseInt(values[8]) : undefined,
        pages: values[9] ? parseInt(values[9]) : undefined,
        rating: values[10] ? parseFloat(values[10]) : undefined,
        tags: values[11] ? values[11].split(',').map(t => t.trim()).filter(t => t) : undefined,
        is_featured: values[12] === 'نعم' || values[12] === 'yes',
        audio_available: values[13] === 'نعم' || values[13] === 'yes'
      };

      if (book.title) {
        books.push(book);
      }
    }

    if (books.length === 0) {
      return Response.json({ error: 'No valid books found in CSV' }, { status: 400 });
    }

    await base44.asServiceRole.entities.Book.bulkCreate(books);

    return Response.json({
      success: true,
      message: `تم استيراد ${books.length} كتاب بنجاح`,
      imported: books.length
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current);
  return values;
}