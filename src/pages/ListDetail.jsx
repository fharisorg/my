import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Share2, Trash2, Globe, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function ListDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const listId = urlParams.get('id');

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

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => base44.entities.BookListItem.delete(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listItems'] });
      toast.success('تم إزالة الكتاب من القائمة');
    },
  });

  const list = lists.find(l => l.id === listId);
  const isOwner = user && list && list.owner_email === user.email;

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
              <Button
                variant="outline"
                onClick={handleShare}
                className="gap-2"
              >
                <Share2 className="w-4 h-4" />
                مشاركة
              </Button>
            </div>
          </CardContent>
        </Card>

        {booksInList.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-xl">القائمة فارغة</p>
            <p className="text-gray-400 mt-2">أضف كتبًا من صفحة تفاصيل الكتاب</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {booksInList.map((item) => (
              <div key={item.id} className="relative group">
                <Link to={createPageUrl(`BookDetail?id=${item.book.id}`)}>
                  <Card className="hover:shadow-xl transition-all hover:scale-105 cursor-pointer h-full">
                    <CardContent className="p-0">
                      {item.book.cover_image ? (
                        <img
                          src={item.book.cover_image}
                          alt={item.book.title}
                          className="w-full aspect-[2/3] object-cover rounded-t-lg"
                        />
                      ) : (
                        <div className="w-full aspect-[2/3] bg-gradient-to-br from-orange-200 to-amber-200 rounded-t-lg flex items-center justify-center">
                          <span className="text-4xl">📖</span>
                        </div>
                      )}
                      <div className="p-3">
                        <h3 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">
                          {item.book.title}
                        </h3>
                        <p className="text-xs text-gray-600">{item.book.author}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 left-2 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => {
                      if (confirm('هل تريد إزالة هذا الكتاب من القائمة؟')) {
                        deleteItemMutation.mutate(item.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}