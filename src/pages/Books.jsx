import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ArrowRight, SlidersHorizontal, Headphones } from 'lucide-react';
import AdvancedFilters from '@/components/books/AdvancedFilters';

export default function Books() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    minRating: 'all',
    audioOnly: false,
    publicationYear: 'all',
    featuredOnly: false
  });

  const urlParams = new URLSearchParams(window.location.search);
  const categoryFromUrl = urlParams.get('category');

  useEffect(() => {
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
    }
  }, [categoryFromUrl]);

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-created_date', 100),
  });

  const categories = [
    'روايات وقصص',
    'كتب الأدب',
    'كتب تاريخية',
    'كتب دينية',
    'كتب سياسية',
    'كتب علمية',
    'مال وأعمال',
    'علم النفس وتطوير الذات',
    'السيرة الذاتية والمذكرات'
  ];

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory;
    
    // Advanced filters
    const matchesRating = advancedFilters.minRating === 'all' || 
      (book.rating && book.rating >= parseFloat(advancedFilters.minRating));
    
    const matchesAudio = !advancedFilters.audioOnly || book.audio_available;
    
    const matchesYear = advancedFilters.publicationYear === 'all' ||
      (advancedFilters.publicationYear === 'recent' && book.publication_year >= new Date().getFullYear() - 5) ||
      (advancedFilters.publicationYear === 'classic' && book.publication_year < 2000) ||
      (book.publication_year && book.publication_year.toString() === advancedFilters.publicationYear);
    
    const matchesFeatured = !advancedFilters.featuredOnly || book.is_featured;
    
    return matchesSearch && matchesCategory && matchesRating && matchesAudio && matchesYear && matchesFeatured;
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
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="ابحث عن كتاب أو مؤلف..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 text-right"
                />
              </div>
            </div>
            <Link to={createPageUrl('Home')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Category Filter */}
              <Card className="bg-white shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">التصنيفات</h3>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر التصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع التصنيفات</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Advanced Filters Toggle */}
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {showAdvancedFilters ? 'إخفاء الفلاتر المتقدمة' : 'إظهار الفلاتر المتقدمة'}
              </Button>

              {/* Advanced Filters */}
              {showAdvancedFilters && (
                <AdvancedFilters 
                  filters={advancedFilters} 
                  onFiltersChange={setAdvancedFilters} 
                />
              )}
            </div>
          </div>

          {/* Books Grid */}
          <div className="lg:col-span-3">
            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {filteredBooks.length} كتاب
              </h2>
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