import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Headphones, Star } from 'lucide-react';

export default function BookDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('id');

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const book = books.find(b => b.id === bookId);

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">الكتاب غير موجود</p>
          <Link to={createPageUrl('Books')}>
            <Button>العودة للكتب</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                أبجد
              </div>
            </Link>
            <Link to={createPageUrl('Books')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة للكتب
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <Card className="overflow-hidden shadow-xl">
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row gap-8 p-8">
              {/* Book Cover */}
              <div className="flex-shrink-0">
                {book.cover_image ? (
                  <img
                    src={book.cover_image}
                    alt={book.title}
                    className="w-64 h-96 object-cover rounded-lg shadow-2xl"
                  />
                ) : (
                  <div className="w-64 h-96 bg-gradient-to-br from-orange-200 to-amber-200 rounded-lg shadow-2xl flex items-center justify-center">
                    <span className="text-6xl">📚</span>
                  </div>
                )}
              </div>

              {/* Book Details */}
              <div className="flex-1">
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-4xl font-bold text-gray-900">{book.title}</h1>
                    {book.audio_available && (
                      <span className="flex items-center gap-1 text-orange-600 text-sm">
                        <Headphones className="w-5 h-5" />
                        🎧
                      </span>
                    )}
                  </div>
                  <p className="text-xl text-gray-600">{book.author}</p>
                </div>

                {/* Rating */}
                {book.rating && (
                  <div className="flex items-center gap-2 mb-6">
                    <div className="flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-full">
                      <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                      <span className="font-bold text-lg">{book.rating}</span>
                    </div>
                  </div>
                )}

                {/* Category */}
                <div className="mb-6">
                  <span className="inline-block bg-gradient-to-l from-orange-100 to-amber-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold">
                    {book.category}
                  </span>
                </div>

                {/* Description */}
                {book.description && (
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">عن الكتاب</h2>
                    <p className="text-gray-700 leading-relaxed bg-gray-50 p-6 rounded-lg border-r-4 border-orange-500">
                      {book.description}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                  <Button className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-lg px-8 py-6">
                    اقرأ الآن
                  </Button>
                  {book.audio_available && (
                    <Button variant="outline" className="text-lg px-8 py-6">
                      <Headphones className="w-5 h-5 ml-2" />
                      استمع
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}