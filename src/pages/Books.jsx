import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, ArrowRight, SlidersHorizontal, Headphones } from 'lucide-react';
import AdvancedSearch from '@/components/books/AdvancedSearch';

export default function Books() {
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    tags: '',
    category: 'all',
    year: 'all',
    minRating: 'all',
    audioOnly: false,
    featuredOnly: false
  });

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-created_date', 200),
  });

  const currentYear = new Date().getFullYear();

  const clearFilters = () => {
    setSearchFilters({
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      tags: '',
      category: 'all',
      year: 'all',
      minRating: 'all',
      audioOnly: false,
      featuredOnly: false
    });
  };

  const filteredBooks = books.filter(book => {
    // Search filters
    const matchesTitle = !searchFilters.title || 
      book.title.toLowerCase().includes(searchFilters.title.toLowerCase());
    
    const matchesAuthor = !searchFilters.author || 
      (book.author_name && book.author_name.toLowerCase().includes(searchFilters.author.toLowerCase()));
    
    const matchesISBN = !searchFilters.isbn || 
      (book.isbn && book.isbn.toLowerCase().includes(searchFilters.isbn.toLowerCase()));
    
    const matchesPublisher = !searchFilters.publisher || 
      (book.publisher_name && book.publisher_name.toLowerCase().includes(searchFilters.publisher.toLowerCase()));
    
    const matchesTags = !searchFilters.tags || 
      (book.tags && book.tags.some(tag => tag.toLowerCase().includes(searchFilters.tags.toLowerCase())));
    
    // Category filter
    const matchesCategory = searchFilters.category === 'all' || book.category === searchFilters.category;
    
    // Year filter
    let matchesYear = true;
    if (searchFilters.year !== 'all' && book.publication_year) {
      if (searchFilters.year === 'recent') {
        matchesYear = book.publication_year >= currentYear - 5;
      } else if (searchFilters.year === '2020s') {
        matchesYear = book.publication_year >= 2020 && book.publication_year < 2030;
      } else if (searchFilters.year === '2010s') {
        matchesYear = book.publication_year >= 2010 && book.publication_year < 2020;
      } else if (searchFilters.year === '2000s') {
        matchesYear = book.publication_year >= 2000 && book.publication_year < 2010;
      } else if (searchFilters.year === 'classic') {
        matchesYear = book.publication_year < 2000;
      }
    }
    
    // Rating filter
    const matchesRating = searchFilters.minRating === 'all' || 
      (book.rating && book.rating >= parseFloat(searchFilters.minRating));
    
    // Audio filter
    const matchesAudio = !searchFilters.audioOnly || book.audio_available;
    
    // Featured filter
    const matchesFeatured = !searchFilters.featuredOnly || book.is_featured;
    
    return matchesTitle && matchesAuthor && matchesISBN && matchesPublisher && matchesTags && 
           matchesCategory && matchesYear && matchesRating && matchesAudio && matchesFeatured;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                أبجد
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-gray-600 font-semibold">البحث في الكتب</span>
              <Link to={createPageUrl('Home')}>
                <Button variant="ghost">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Advanced Search */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <Button
                variant={showAdvancedSearch ? "default" : "outline"}
                className={`w-full justify-start gap-2 ${showAdvancedSearch ? 'bg-gradient-to-l from-orange-600 to-amber-600' : ''}`}
                onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {showAdvancedSearch ? 'إخفاء البحث المتقدم' : 'البحث المتقدم'}
              </Button>

              {showAdvancedSearch && (
                <AdvancedSearch 
                  filters={searchFilters} 
                  onFiltersChange={setSearchFilters}
                  onClear={clearFilters}
                />
              )}
            </div>
          </div>

          {/* Books Grid */}
          <div className="lg:col-span-3">
            {/* Results Count and Active Filters */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {filteredBooks.length} كتاب
                </h2>
                {(searchFilters.title || searchFilters.author || searchFilters.isbn || searchFilters.publisher || 
                  searchFilters.tags || searchFilters.category !== 'all' || searchFilters.year !== 'all' || 
                  searchFilters.minRating !== 'all' || searchFilters.audioOnly || searchFilters.featuredOnly) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    مسح جميع الفلاتر
                  </Button>
                )}
              </div>

              {/* Active Filters Display */}
              <div className="flex flex-wrap gap-2">
                {searchFilters.title && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                    العنوان: {searchFilters.title}
                  </span>
                )}
                {searchFilters.author && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    المؤلف: {searchFilters.author}
                  </span>
                )}
                {searchFilters.isbn && (
                  <span className="text-xs bg-teal-100 text-teal-700 px-3 py-1 rounded-full">
                    ISBN: {searchFilters.isbn}
                  </span>
                )}
                {searchFilters.publisher && (
                  <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                    الناشر: {searchFilters.publisher}
                  </span>
                )}
                {searchFilters.tags && (
                  <span className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                    الوسوم: {searchFilters.tags}
                  </span>
                )}
                {searchFilters.category !== 'all' && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full">
                    {searchFilters.category}
                  </span>
                )}
                {searchFilters.minRating !== 'all' && (
                  <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                    {searchFilters.minRating}★ وأعلى
                  </span>
                )}
                {searchFilters.audioOnly && (
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                    🎧 صوتي
                  </span>
                )}
                {searchFilters.featuredOnly && (
                  <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                    ⭐ مميز
                  </span>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="w-full aspect-[2/3] bg-gray-200 rounded-lg mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : filteredBooks.length === 0 ? (
              <div className="text-center py-20">
                <Search className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-xl mb-2">لم يتم العثور على كتب</p>
                <p className="text-gray-400">جرب تغيير معايير البحث</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <Link key={book.id} to={createPageUrl(`BookDetail?id=${book.id}`)}>
                    <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full relative group">
                      <CardContent className="p-0">
                        {book.audio_available && (
                          <div className="absolute top-2 right-2 bg-orange-600 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1 z-10">
                            <Headphones className="w-3 h-3" />
                            صوتي
                          </div>
                        )}
                        {book.is_featured && (
                          <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold z-10">
                            ⭐
                          </div>
                        )}
                        <img
                          src={book.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e4ed41f92b5fbb1277c43/44911561c_IMG_7124.png'}
                          alt={book.title}
                          className="w-full aspect-[2/3] object-cover rounded-t-lg"
                        />
                        <div className="p-3">
                          <h3 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">
                            {book.title}
                          </h3>
                          <p className="text-xs text-gray-600 mb-2">{book.author}</p>
                          <div className="flex items-center justify-between">
                            {book.rating && (
                              <div className="flex items-center gap-1">
                                <span className="text-yellow-500 text-xs">★</span>
                                <span className="text-xs font-semibold">{book.rating}</span>
                              </div>
                            )}
                            {book.publication_year && (
                              <span className="text-xs text-gray-400">{book.publication_year}</span>
                            )}
                          </div>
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
    </div>
  );
}