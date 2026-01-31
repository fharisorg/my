import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { spreadsheetId, sheetName } = await req.json();

    if (!spreadsheetId) {
      return Response.json({ error: 'Spreadsheet ID is required' }, { status: 400 });
    }

    // Get Google Sheets access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlesheets');

    // Fetch data from Google Sheets
    const range = sheetName ? `${sheetName}!A:O` : 'A:O';
    const sheetsUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;
    
    const response = await fetch(sheetsUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Google Sheets API error: ${error}` }, { status: response.status });
    }

    const data = await response.json();
    const rows = data.values || [];

    if (rows.length === 0) {
      return Response.json({ error: 'No data found in spreadsheet' }, { status: 400 });
    }

    // First row is headers
    const headers = rows[0];
    const books = [];

    // Process each row (skip header)
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row[0]) continue; // Skip empty rows

      const book = {
        isbn: row[0] || undefined,
        title: row[1] || undefined,
        author_name: row[2] || undefined,
        publisher_name: row[3] || undefined,
        category: row[4] || undefined,
        summary: row[5] || undefined,
        description: row[6] || undefined,
        cover_image: row[7] || undefined,
        publication_year: row[8] ? parseInt(row[8]) : undefined,
        pages: row[9] ? parseInt(row[9]) : undefined,
        rating: row[10] ? parseFloat(row[10]) : undefined,
        tags: row[11] ? row[11].split(',').map(t => t.trim()) : undefined,
        is_featured: row[12]?.toLowerCase() === 'true' || row[12] === '1',
        audio_available: row[13]?.toLowerCase() === 'true' || row[13] === '1',
      };

      // Only add if title exists
      if (book.title) {
        books.push(book);
      }
    }

    if (books.length === 0) {
      return Response.json({ error: 'No valid books found in spreadsheet' }, { status: 400 });
    }

    // Import books to database
    const importedBooks = await base44.asServiceRole.entities.Book.bulkCreate(books);

    return Response.json({ 
      success: true, 
      imported: importedBooks.length,
      message: `تم استيراد ${importedBooks.length} كتاب بنجاح`
    });

  } catch (error) {
    console.error('Import error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});