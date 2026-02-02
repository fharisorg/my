import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, BookOpen, User, Building2, Filter, Calendar } from 'lucide-react';

export default function MyFollowing() {
  const [activeTab, setActiveTab] = useState('books');
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: authorFollows = [] } = useQuery({
    queryKey: ['authorFollows', user?.email],
    queryFn: () => base44.entities.AuthorFollow.filter({ follower_email: user?.email }),
    enabled: !!user,
  });

  const { data: publisherFollows = [] } = useQuery({
    queryKey: ['publisherFollows', user?.email],
    queryFn: () => base44.entities.PublisherFollow.filter({ follower_email: user?.email }),
    enabled: !!user,
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-created_date', 200),
  });

  const { data: authors = [] } = useQuery({
    queryKey: ['authors'],
    queryFn: () => base44.entities.Author.list(),
  });

  const { data: publishers = [] } = useQuery({
    queryKey: ['publishers'],
    queryFn: () => base44.entities.Publisher.list(),
  });

  const followedAuthorIds = authorFollows.map(f => f.author_id);
  const followedPublisherIds = publisherFollows.map(f => f.publisher_id);

  const booksFromFollowedAuthors = books.filter(book => 
    book.author_id && followedAuthorIds.includes(book.author_id)
  );

  const booksFromFollowedPublishers = books.filter(book => 
    book.publisher_id && followedPublisherIds.includes(book.publisher_id)
  );

  let allFollowedBooks = [...new Set([...booksFromFollowedAuthors, ...booksFromFollowedPublishers])];

  // Apply filters
  if (selectedAuthor !== 'all') {
    allFollowedBooks = allFollowedBooks.filter(book => book.author_id === selectedAuthor);
  }

  if (selectedCategory !== 'all') {
    allFollowedBooks = allFollowedBooks.filter(book => book.category === selectedCategory);
  }

  // Apply sorting
  allFollowedBooks.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_date) - new Date(a.created_date);
      case 'oldest':
        return new Date(a.created_date) - new Date(b.created_date);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'title':
        return a.title.localeCompare(b.title, 'ar');
      default:
        return 0;
    }
  });

  const followedAuthors = authors.filter(a => followedAuthorIds.includes(a.id));
  const followedPublishers = publishers.filter(p => followedPublisherIds.includes(p.id));

  const categories = [...new Set(allFollowedBooks.map(b => b.category).filter(Boolean))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                فهارس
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">متابعاتي</h1>
          <p className="text-gray-600">اكتشف أحدث الإصدارات من المؤلفين والناشرين الذين تتابعهم</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="books" className="gap-2">
              <BookOpen className="w-4 h-4" />
              الكتب ({allFollowedBooks.length})
            </TabsTrigger>
            <TabsTrigger value="authors" className="gap-2">
              <User className="w-4 h-4" />
              المؤلفين ({followedAuthors.length})
            </TabsTrigger>
            <TabsTrigger value="publishers" className="gap-2">
              <Building2 className="w-4 h-4" />
              الناشرين ({followedPublishers.length})
            </TabsTrigger>
          </TabsList>

          {/* Books Tab */}
          <TabsContent value="books">
            {/* Filters and Sorting */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <h3 className="font-semibold text-gray-700">الفلاتر والترتيب</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">المؤلف</label>
                    <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
                      <SelectTrigger>
                        <SelectValue placeholder="جميع المؤلفين" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع المؤلفين</SelectItem>
                        {followedAuthors.map((author) => (
                          <SelectItem key={author.id} value={author.id}>
                            {author.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">التصنيف</label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="جميع التصنيفات" />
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
                  </div>

                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">الترتيب</label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">الأحدث أولاً</SelectItem>
                        <SelectItem value="oldest">الأقدم أولاً</SelectItem>
                        <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                        <SelectItem value="title">الترتيب أبجدياً</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(selectedAuthor !== 'all' || selectedCategory !== 'all') && (
                  <div className="mt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedAuthor('all');
                        setSelectedCategory('all');
                      }}
                      className="text-xs"
                    >
                      مسح الفلاتر
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {allFollowedBooks.length === 0 ? (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-xl mb-4">
                  {(selectedAuthor !== 'all' || selectedCategory !== 'all') 
                    ? 'لا توجد نتائج بهذه الفلاتر' 
                    : 'لا توجد كتب من متابعاتك'}
                </p>
                {(selectedAuthor === 'all' && selectedCategory === 'all') && (
                  <p className="text-gray-400">ابدأ بمتابعة مؤلفين وناشرين لترى إصداراتهم هنا</p>
                )}
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    {allFollowedBooks.length} كتاب
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>محدث باستمرار</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                {allFollowedBooks.map((book) => {
                  const bookAuthor = authors.find(a => a.id === book.author_id);
                  const isNewBook = new Date(book.created_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                  
                  return (
                    <Link key={book.id} to={createPageUrl(`BookDetail?id=${book.id}`)}>
                      <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full relative">
                        {isNewBook && (
                          <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full z-10">
                            جديد
                          </div>
                        )}
                        <CardContent className="p-0">
                          <img
                            src={book.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e4ed41f92b5fbb1277c43/44911561c_IMG_7124.png'}
                            alt={book.title}
                            className="w-full aspect-[2/3] object-cover rounded-t-lg"
                          />
                          <div className="p-3">
                            <h3 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">
                              {book.title}
                            </h3>
                            <p className="text-xs text-gray-600 mb-1">{book.author_name}</p>
                            {book.category && (
                              <p className="text-xs text-orange-600 mb-1">{book.category}</p>
                            )}
                            {book.publication_year && (
                              <p className="text-xs text-gray-500">{book.publication_year}</p>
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
                  );
                })}
                </div>
              </>
            )}
          </TabsContent>

          {/* Authors Tab */}
          <TabsContent value="authors">
            {followedAuthors.length === 0 ? (
              <div className="text-center py-20">
                <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-xl mb-4">لم تقم بمتابعة أي مؤلفين</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {followedAuthors.map((author) => {
                  const authorBooks = books.filter(b => b.author_id === author.id);
                  return (
                    <Link key={author.id} to={createPageUrl(`AuthorDetail?id=${author.id}`)}>
                      <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full">
                        <CardHeader>
                          <div className="flex items-center gap-4">
                            {author.photo ? (
                              <img src={author.photo} alt={author.name} className="w-16 h-16 rounded-full object-cover" />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-200 to-amber-200 flex items-center justify-center">
                                <User className="w-8 h-8 text-orange-600" />
                              </div>
                            )}
                            <div className="flex-1">
                              <CardTitle className="text-lg">{author.name}</CardTitle>
                              <p className="text-sm text-gray-600">{authorBooks.length} كتاب</p>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Publishers Tab */}
          <TabsContent value="publishers">
            {followedPublishers.length === 0 ? (
              <div className="text-center py-20">
                <Building2 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-xl mb-4">لم تقم بمتابعة أي ناشرين</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {followedPublishers.map((publisher) => {
                  const publisherBooks = books.filter(b => b.publisher_id === publisher.id);
                  return (
                    <Link key={publisher.id} to={createPageUrl(`PublisherDetail?id=${publisher.id}`)}>
                      <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full">
                        <CardHeader>
                          <div className="flex items-center gap-4">
                            {publisher.logo ? (
                              <img src={publisher.logo} alt={publisher.name} className="w-16 h-16 rounded-lg object-cover" />
                            ) : (
                              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-200 to-indigo-200 flex items-center justify-center">
                                <Building2 className="w-8 h-8 text-blue-600" />
                              </div>
                            )}
                            <div className="flex-1">
                              <CardTitle className="text-lg">{publisher.name}</CardTitle>
                              <p className="text-sm text-gray-600">{publisherBooks.length} كتاب</p>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}