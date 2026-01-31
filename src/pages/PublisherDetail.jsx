import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, MapPin, Calendar, BookOpen, Globe } from 'lucide-react';

export default function PublisherDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const publisherId = urlParams.get('id');

  const { data: publishers = [] } = useQuery({
    queryKey: ['publishers'],
    queryFn: () => base44.entities.Publisher.list(),
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const publisher = publishers.find(p => p.id === publisherId);
  const publisherBooks = books.filter(b => b.publisher_id === publisherId);

  if (!publisher) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">دار النشر غير موجودة</p>
          <Link to={createPageUrl('Home')}>
            <Button>العودة للرئيسية</Button>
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
            <Link to={createPageUrl('Home')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Publisher Info */}
        <Card className="mb-12 shadow-xl">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Publisher Logo */}
              <div className="flex-shrink-0">
                {publisher.logo ? (
                  <img
                    src={publisher.logo}
                    alt={publisher.name}
                    className="w-48 h-48 object-contain bg-white rounded-lg shadow-lg p-4"
                  />
                ) : (
                  <div className="w-48 h-48 bg-gradient-to-br from-orange-200 to-amber-200 rounded-lg shadow-lg flex items-center justify-center">
                    <span className="text-6xl">🏢</span>
                  </div>
                )}
              </div>

              {/* Publisher Details */}
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">{publisher.name}</h1>
                
                <div className="flex flex-wrap gap-4 mb-6">
                  {publisher.country && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-5 h-5 text-orange-600" />
                      <span>{publisher.country}</span>
                    </div>
                  )}
                  {publisher.founded_year && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span>تأسست عام {publisher.founded_year}</span>
                    </div>
                  )}
                  {publisher.website && (
                    <a 
                      href={publisher.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
                    >
                      <Globe className="w-5 h-5 text-green-600" />
                      <span>الموقع الإلكتروني</span>
                    </a>
                  )}
                  <div className="flex items-center gap-2 text-gray-600">
                    <BookOpen className="w-5 h-5 text-purple-600" />
                    <span>{publisherBooks.length} كتاب</span>
                  </div>
                </div>

                {publisher.description && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">نبذة عن دار النشر</h2>
                    <p className="text-gray-700 leading-relaxed bg-gray-50 p-6 rounded-lg border-r-4 border-orange-500">
                      {publisher.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Publisher Books */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            إصدارات {publisher.name}
          </h2>
          
          {publisherBooks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500">لا توجد كتب لهذه الدار حالياً</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {publisherBooks.map((book) => (
                <Link key={book.id} to={createPageUrl(`BookDetail?id=${book.id}`)}>
                  <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full">
                    <CardContent className="p-0">
                      {book.cover_image ? (
                        <img
                          src={book.cover_image}
                          alt={book.title}
                          className="w-full aspect-[2/3] object-cover rounded-t-lg"
                        />
                      ) : (
                        <div className="w-full aspect-[2/3] bg-gradient-to-br from-orange-200 to-amber-200 rounded-t-lg flex items-center justify-center">
                          <span className="text-4xl">📖</span>
                        </div>
                      )}
                      <div className="p-3">
                        <h3 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-xs text-gray-600">{book.author_name}</p>
                        {book.publication_year && (
                          <p className="text-xs text-gray-500 mt-1">{book.publication_year}</p>
                        )}
                        {book.rating && (
                          <div className="flex items-center gap-1 mt-2">
                            <span className="text-yellow-500 text-xs">★</span>
                            <span className="text-xs font-semibold">{book.rating}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}