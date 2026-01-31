import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Share2, Trash2, Globe, Lock, Star, MessageSquare, UserPlus, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import BookReviewDialog from '@/components/books/BookReviewDialog';

export default function ListDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const listId = urlParams.get('id');
  const [reviewingItem, setReviewingItem] = useState(null);

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: lists = [] } = useQuery({
    queryKey: ['lists'],
    queryFn: () => base44.entities.BookList.list(),
  });

  const { data: listItems = [] } = useQuery({
    queryKey: ['listItems', listId],
    queryFn: () => base44.entities.BookListItem.filter({ list_id: listId }),
    enabled: !!listId,
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['follows', user?.email],
    queryFn: () => base44.entities.ListFollow.filter({ follower_email: user?.email }),
    enabled: !!user,
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => base44.entities.BookListItem.delete(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listItems'] });
      toast.success('تم إزالة الكتاب من القائمة');
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, data }) => base44.entities.BookListItem.update(itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listItems'] });
      toast.success('تم حفظ التقييم والمراجعة');
    },
  });

  const followMutation = useMutation({
    mutationFn: () => base44.entities.ListFollow.create({
      list_id: listId,
      follower_email: user.email
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follows'] });
      toast.success('تمت متابعة القائمة');
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: (followId) => base44.entities.ListFollow.delete(followId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follows'] });
      toast.success('تم إلغاء المتابعة');
    },
  });

  const list = lists.find(l => l.id === listId);
  const isOwner = user && list && list.owner_email === user.email;
  const isFollowing = follows.some(f => f.list_id === listId);
  const followId = follows.find(f => f.list_id === listId)?.id;

  const handleSaveReview = (data) => {
    updateItemMutation.mutate({
      itemId: reviewingItem.id,
      data
    });
    setReviewingItem(null);
  };

  if (!list) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">القائمة غير موجودة</p>
          <Link to={createPageUrl('MyLists')}>
            <Button>العودة للقوائم</Button>
          </Link>
        </div>
      </div>
    );
  }

  const booksInList = listItems.map(item => {
    const book = books.find(b => b.id === item.book_id);
    return { ...item, book };
  }).filter(item => item.book);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('تم نسخ رابط القائمة');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                أبجد
              </div>
            </Link>
            <Link to={createPageUrl('MyLists')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة للقوائم
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Card className="mb-8 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{list.name}</h1>
                  {list.is_public ? (
                    <Globe className="w-6 h-6 text-green-600" />
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                {list.description && (
                  <p className="text-gray-600">{list.description}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  {booksInList.length} كتاب • {list.is_public ? 'قائمة عامة' : 'قائمة خاصة'}
                </p>
              </div>
              <div className="flex gap-2">
                {list.is_public && !isOwner && user && (
                  isFollowing ? (
                    <Button
                      variant="outline"
                      onClick={() => unfollowMutation.mutate(followId)}
                      className="gap-2"
                    >
                      <UserCheck className="w-4 h-4" />
                      متابع
                    </Button>
                  ) : (
                    <Button
                      onClick={() => followMutation.mutate()}
                      className="bg-gradient-to-l from-orange-600 to-amber-600 gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      متابعة
                    </Button>
                  )
                )}
                <Button
                  variant="outline"
                  onClick={handleShare}
                  className="gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  مشاركة
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {booksInList.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-xl">القائمة فارغة</p>
            <p className="text-gray-400 mt-2">أضف كتبًا من صفحة تفاصيل الكتاب</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {booksInList.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Link to={createPageUrl(`BookDetail?id=${item.book.id}`)} className="flex-shrink-0">
                      {item.book.cover_image ? (
                        <img
                          src={item.book.cover_image}
                          alt={item.book.title}
                          className="w-24 h-36 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-24 h-36 bg-gradient-to-br from-orange-200 to-amber-200 rounded-lg flex items-center justify-center">
                          <span className="text-3xl">📖</span>
                        </div>
                      )}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={createPageUrl(`BookDetail?id=${item.book.id}`)}>
                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-orange-600">
                          {item.book.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-600 mb-3">{item.book.author}</p>
                      
                      {item.personal_rating > 0 && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          <span className="text-sm font-semibold">{item.personal_rating}</span>
                          <span className="text-xs text-gray-500">(تقييمك)</span>
                        </div>
                      )}
                      
                      {item.review && (
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2 bg-gray-50 p-2 rounded">
                          {item.review}
                        </p>
                      )}
                      
                      {isOwner && (
                        <div className="flex gap-2 mt-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReviewingItem(item)}
                            className="gap-1 text-xs"
                          >
                            <MessageSquare className="w-3 h-3" />
                            {item.personal_rating || item.review ? 'تعديل' : 'تقييم'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm('هل تريد إزالة هذا الكتاب من القائمة؟')) {
                                deleteItemMutation.mutate(item.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {reviewingItem && (
          <BookReviewDialog
            open={!!reviewingItem}
            onOpenChange={(open) => !open && setReviewingItem(null)}
            item={reviewingItem}
            onSave={handleSaveReview}
          />
        )}
        )}
      </div>
    </div>
  );
}