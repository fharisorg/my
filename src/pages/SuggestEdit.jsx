import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { ArrowRight, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function SuggestEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const entityType = urlParams.get('type');
  const entityId = urlParams.get('id');

  const [changes, setChanges] = useState({});
  const [reason, setReason] = useState('');

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: entity, isLoading } = useQuery({
    queryKey: ['entity', entityType, entityId],
    queryFn: async () => {
      if (!entityType || !entityId) return null;
      return await base44.entities[entityType].filter({ id: entityId }).then(res => res[0]);
    },
    enabled: !!entityType && !!entityId,
  });

  const suggestMutation = useMutation({
    mutationFn: (data) => base44.entities.EditSuggestion.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
      toast.success('تم إرسال الاقتراح بنجاح');
      setChanges({});
      setReason('');
    },
  });

  const handleFieldChange = (field, value) => {
    setChanges(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (Object.keys(changes).length === 0) {
      toast.error('الرجاء إدخال تغييرات');
      return;
    }
    if (!reason) {
      toast.error('الرجاء إدخال سبب التعديل');
      return;
    }

    suggestMutation.mutate({
      entity_type: entityType,
      entity_id: entityId,
      entity_name: entity?.name || entity?.title || '',
      suggested_changes: changes,
      reason: reason,
      status: 'pending',
    });
  };

  if (!entityType || !entityId) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">معلومات غير كافية</p>
          <Link to={createPageUrl('Books')}>
            <Button>العودة للكتب</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <p>جاري التحميل...</p>
      </div>
    );
  }

  if (!entity) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 mb-4">العنصر غير موجود</p>
          <Link to={createPageUrl('Books')}>
            <Button>العودة للكتب</Button>
          </Link>
        </div>
      </div>
    );
  }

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
            <Link to={createPageUrl('Books')}>
              <Button variant="ghost">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">اقتراح تعديل</CardTitle>
            <p className="text-gray-600">
              {entityType === 'Book' && 'تعديل بيانات الكتاب'}
              {entityType === 'Author' && 'تعديل بيانات المؤلف'}
              {entityType === 'Publisher' && 'تعديل بيانات الناشر'}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {entityType === 'Book' && (
              <>
                <div>
                  <Label>العنوان الحالي</Label>
                  <p className="text-gray-600">{entity.title}</p>
                  <Input
                    placeholder="العنوان الجديد (اختياري)"
                    value={changes.title || ''}
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>المؤلف الحالي</Label>
                  <p className="text-gray-600">{entity.author_name || entity.author}</p>
                  <Input
                    placeholder="المؤلف الجديد (اختياري)"
                    value={changes.author_name || ''}
                    onChange={(e) => handleFieldChange('author_name', e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>الوصف</Label>
                  <Textarea
                    placeholder="الوصف الجديد (اختياري)"
                    value={changes.description || ''}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    className="mt-2"
                  />
                </div>
              </>
            )}

            {entityType === 'Author' && (
              <>
                <div>
                  <Label>الاسم الحالي</Label>
                  <p className="text-gray-600">{entity.name}</p>
                  <Input
                    placeholder="الاسم الجديد (اختياري)"
                    value={changes.name || ''}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>النبذة</Label>
                  <Textarea
                    placeholder="النبذة الجديدة (اختياري)"
                    value={changes.bio || ''}
                    onChange={(e) => handleFieldChange('bio', e.target.value)}
                    className="mt-2"
                  />
                </div>
              </>
            )}

            {entityType === 'Publisher' && (
              <>
                <div>
                  <Label>الاسم الحالي</Label>
                  <p className="text-gray-600">{entity.name}</p>
                  <Input
                    placeholder="الاسم الجديد (اختياري)"
                    value={changes.name || ''}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>الوصف</Label>
                  <Textarea
                    placeholder="الوصف الجديد (اختياري)"
                    value={changes.description || ''}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    className="mt-2"
                  />
                </div>
              </>
            )}

            <div>
              <Label>سبب التعديل *</Label>
              <Textarea
                placeholder="لماذا تريد تعديل هذه البيانات؟"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-2"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Link to={createPageUrl('Books')}>
                <Button variant="outline">إلغاء</Button>
              </Link>
              <Button
                onClick={handleSubmit}
                disabled={suggestMutation.isPending}
                className="bg-gradient-to-l from-orange-600 to-amber-600"
              >
                <Save className="w-4 h-4 ml-2" />
                إرسال الاقتراح
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}