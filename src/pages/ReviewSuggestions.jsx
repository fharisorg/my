import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Check, X, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function ReviewSuggestions() {
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewAction, setReviewAction] = useState(null);

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: suggestions = [] } = useQuery({
    queryKey: ['suggestions'],
    queryFn: () => base44.entities.EditSuggestion.list('-created_date'),
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const updates = {
        status,
        reviewer_email: user?.email,
        review_notes: reviewNotes,
        reviewed_date: new Date().toISOString(),
      };
      
      await base44.entities.EditSuggestion.update(id, updates);
      
      // إذا تم قبول الاقتراح، نطبق التغييرات
      if (status === 'approved' && selectedSuggestion) {
        const { entity_type, entity_id, suggested_changes } = selectedSuggestion;
        await base44.entities[entity_type].update(entity_id, suggested_changes);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
      toast.success('تمت المراجعة بنجاح');
      setShowReviewDialog(false);
      setSelectedSuggestion(null);
      setReviewNotes('');
    },
  });

  const handleReview = (suggestion, action) => {
    setSelectedSuggestion(suggestion);
    setReviewAction(action);
    setShowReviewDialog(true);
  };

  const confirmReview = () => {
    reviewMutation.mutate({
      id: selectedSuggestion.id,
      status: reviewAction,
    });
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">يجب أن تكون مشرفًا للوصول لهذه الصفحة</p>
          <Link to={createPageUrl('Home')}>
            <Button>العودة للرئيسية</Button>
          </Link>
        </div>
      </div>
    );
  }

  const pendingSuggestions = suggestions.filter(s => s.status === 'pending');
  const approvedSuggestions = suggestions.filter(s => s.status === 'approved');
  const rejectedSuggestions = suggestions.filter(s => s.status === 'rejected');

  const SuggestionCard = ({ suggestion, showActions = false }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {suggestion.entity_name || suggestion.entity_id}
          </CardTitle>
          <Badge
            variant={
              suggestion.status === 'pending'
                ? 'default'
                : suggestion.status === 'approved'
                ? 'success'
                : 'destructive'
            }
          >
            {suggestion.status === 'pending' && 'قيد المراجعة'}
            {suggestion.status === 'approved' && 'مقبول'}
            {suggestion.status === 'rejected' && 'مرفوض'}
          </Badge>
        </div>
        <p className="text-sm text-gray-600">
          نوع الكيان: {suggestion.entity_type}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-semibold mb-2">التغييرات المقترحة:</p>
          <div className="bg-gray-50 p-3 rounded-lg space-y-2">
            {Object.entries(suggestion.suggested_changes || {}).map(([key, value]) => (
              <div key={key}>
                <span className="font-medium text-gray-700">{key}:</span>
                <p className="text-gray-600">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {suggestion.reason && (
          <div>
            <p className="font-semibold mb-2">السبب:</p>
            <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{suggestion.reason}</p>
          </div>
        )}

        <div className="text-sm text-gray-500">
          <p>المقترح: {suggestion.created_by}</p>
          <p>التاريخ: {new Date(suggestion.created_date).toLocaleDateString('ar-SA')}</p>
        </div>

        {suggestion.review_notes && (
          <div>
            <p className="font-semibold mb-2">ملاحظات المراجع:</p>
            <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{suggestion.review_notes}</p>
            <p className="text-sm text-gray-500 mt-2">
              المراجع: {suggestion.reviewer_email}
            </p>
          </div>
        )}

        {showActions && (
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => handleReview(suggestion, 'rejected')}
              className="text-red-600 hover:bg-red-50"
            >
              <X className="w-4 h-4 ml-2" />
              رفض
            </Button>
            <Button
              onClick={() => handleReview(suggestion, 'approved')}
              className="bg-green-600 hover:bg-green-700"
            >
              <Check className="w-4 h-4 ml-2" />
              قبول
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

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
            <Link to={createPageUrl('Admin')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                لوحة التحكم
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">مراجعة اقتراحات التعديل</h1>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">
              <Clock className="w-4 h-4 ml-2" />
              قيد المراجعة ({pendingSuggestions.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              <Check className="w-4 h-4 ml-2" />
              المقبولة ({approvedSuggestions.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              <X className="w-4 h-4 ml-2" />
              المرفوضة ({rejectedSuggestions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6">
            {pendingSuggestions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  لا توجد اقتراحات قيد المراجعة
                </CardContent>
              </Card>
            ) : (
              pendingSuggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  showActions={true}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="approved" className="mt-6">
            {approvedSuggestions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  لا توجد اقتراحات مقبولة
                </CardContent>
              </Card>
            ) : (
              approvedSuggestions.map((suggestion) => (
                <SuggestionCard key={suggestion.id} suggestion={suggestion} />
              ))
            )}
          </TabsContent>

          <TabsContent value="rejected" className="mt-6">
            {rejectedSuggestions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  لا توجد اقتراحات مرفوضة
                </CardContent>
              </Card>
            ) : (
              rejectedSuggestions.map((suggestion) => (
                <SuggestionCard key={suggestion.id} suggestion={suggestion} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {reviewAction === 'approved' ? 'قبول الاقتراح' : 'رفض الاقتراح'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              {reviewAction === 'approved'
                ? 'هل أنت متأكد من قبول هذا الاقتراح؟ سيتم تطبيق التغييرات على الفور.'
                : 'هل أنت متأكد من رفض هذا الاقتراح؟'}
            </p>
            <div>
              <label className="text-sm font-medium">ملاحظات (اختياري)</label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="أضف ملاحظات للمقترح..."
                className="mt-2"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
                إلغاء
              </Button>
              <Button
                onClick={confirmReview}
                disabled={reviewMutation.isPending}
                className={
                  reviewAction === 'approved'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }
              >
                تأكيد
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}