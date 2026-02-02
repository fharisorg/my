import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, UserCheck, Globe } from 'lucide-react';

export default function FollowedLists() {
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['follows', user?.email],
    queryFn: () => base44.entities.ListFollow.filter({ follower_email: user?.email }),
    enabled: !!user,
  });

  const { data: allLists = [] } = useQuery({
    queryKey: ['lists'],
    queryFn: () => base44.entities.BookList.list(),
  });

  const unfollowMutation = useMutation({
    mutationFn: (followId) => base44.entities.ListFollow.delete(followId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follows'] });
    },
  });

  const followedLists = follows
    .map(follow => ({
      ...follow,
      list: allLists.find(l => l.id === follow.list_id)
    }))
    .filter(item => item.list);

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

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">القوائم المتابعة</h1>
          <p className="text-gray-600 mt-2">القوائم العامة التي تتابعها</p>
        </div>

        {followedLists.length === 0 ? (
          <div className="text-center py-20">
            <UserCheck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-xl mb-4">لم تقم بمتابعة أي قوائم بعد</p>
            <p className="text-gray-400 mb-6">استكشف القوائم العامة وتابع ما يهمك</p>
            <Link to={createPageUrl('PublicLists')}>
              <Button className="bg-gradient-to-l from-orange-600 to-amber-600">
                استكشف القوائم العامة
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {followedLists.map((item) => (
              <Card key={item.id} className="hover:shadow-xl transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl">{item.list.name}</CardTitle>
                    <Globe className="w-5 h-5 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  {item.list.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {item.list.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mb-4">
                    بواسطة: {item.list.owner_email}
                  </p>
                  <div className="flex gap-2">
                    <Link to={createPageUrl(`ListDetail?id=${item.list.id}`)} className="flex-1">
                      <Button variant="outline" className="w-full">
                        عرض القائمة
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm('هل تريد إلغاء متابعة هذه القائمة؟')) {
                          unfollowMutation.mutate(item.id);
                        }
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      إلغاء المتابعة
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}