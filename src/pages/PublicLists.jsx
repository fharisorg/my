import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Search, Globe, UserPlus, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function PublicLists() {
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: lists = [] } = useQuery({
    queryKey: ['publicLists'],
    queryFn: () => base44.entities.BookList.filter({ is_public: true }),
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['follows', user?.email],
    queryFn: () => base44.entities.ListFollow.filter({ follower_email: user?.email }),
    enabled: !!user,
  });

  const followMutation = useMutation({
    mutationFn: (listId) => base44.entities.ListFollow.create({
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

  const filteredLists = lists.filter(list =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    list.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isFollowing = (listId) => {
    return follows.some(f => f.list_id === listId);
  };

  const getFollowId = (listId) => {
    return follows.find(f => f.list_id === listId)?.id;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                فهارس
              </div>
            </Link>
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="ابحث عن القوائم العامة..."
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

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">القوائم العامة</h1>
          <p className="text-gray-600">استكشف وتابع قوائم القراءة من المستخدمين الآخرين</p>
        </div>

        {filteredLists.length === 0 ? (
          <div className="text-center py-20">
            <Globe className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-xl">لا توجد قوائم عامة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLists.map((list) => {
              const following = isFollowing(list.id);
              const isOwner = user && list.owner_email === user.email;

              return (
                <Card key={list.id} className="hover:shadow-xl transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-xl">{list.name}</CardTitle>
                      <Globe className="w-5 h-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {list.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {list.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mb-4">
                      بواسطة: {list.owner_email}
                    </p>
                    <div className="flex gap-2">
                      <Link to={createPageUrl(`ListDetail?id=${list.id}`)} className="flex-1">
                        <Button variant="outline" className="w-full">
                          عرض القائمة
                        </Button>
                      </Link>
                      {!isOwner && (
                        following ? (
                          <Button
                            variant="outline"
                            onClick={() => unfollowMutation.mutate(getFollowId(list.id))}
                            className="gap-2"
                          >
                            <UserCheck className="w-4 h-4" />
                            متابع
                          </Button>
                        ) : (
                          <Button
                            onClick={() => followMutation.mutate(list.id)}
                            className="bg-gradient-to-l from-orange-600 to-amber-600 gap-2"
                          >
                            <UserPlus className="w-4 h-4" />
                            متابعة
                          </Button>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}