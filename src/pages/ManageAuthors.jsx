import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Users, Plus, Pencil, Trash2, BookOpen, Search } from 'lucide-react';
import ModernHeader from '@/components/layout/ModernHeader';
import { toast } from 'sonner';

export default function ManageAuthors() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    photo: '',
    birth_year: '',
    nationality: ''
  });

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: authors = [], isLoading } = useQuery({
    queryKey: ['authors'],
    queryFn: () => base44.entities.Author.list('-created_date'),
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Author.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      resetForm();
      toast.success('تم إضافة المؤلف بنجاح');
    },
    onError: () => toast.error('حدث خطأ أثناء إضافة المؤلف'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Author.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      resetForm();
      toast.success('تم تحديث المؤلف بنجاح');
    },
    onError: () => toast.error('حدث خطأ أثناء تحديث المؤلف'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Author.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      toast.success('تم حذف المؤلف بنجاح');
    },
    onError: () => toast.error('حدث خطأ أثناء حذف المؤلف'),
  });

  const resetForm = () => {
    setFormData({
      name: '',
      bio: '',
      photo: '',
      birth_year: '',
      nationality: ''
    });
    setEditingAuthor(null);
    setShowDialog(false);
  };

  const handleEdit = (author) => {
    setEditingAuthor(author);
    setFormData({
      name: author.name || '',
      bio: author.bio || '',
      photo: author.photo || '',
      birth_year: author.birth_year || '',
      nationality: author.nationality || ''
    });
    setShowDialog(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('اسم المؤلف مطلوب');
      return;
    }

    const dataToSubmit = {
      ...formData,
      birth_year: formData.birth_year ? Number(formData.birth_year) : null
    };

    if (editingAuthor) {
      updateMutation.mutate({ id: editingAuthor.id, data: dataToSubmit });
    } else {
      createMutation.mutate(dataToSubmit);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المؤلف؟')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredAuthors = authors.filter(author =>
    author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    author.nationality?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getAuthorBookCount = (authorId) => {
    return books.filter(book => book.author_id === authorId).length;
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-600">عذراً، هذه الصفحة متاحة للمشرفين فقط</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{background: 'linear-gradient(to bottom right, #e9e5cd, #ffffff)'}} dir="rtl">
      <ModernHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المؤلفين</h1>
            <p className="text-gray-600">إضافة وتعديل وحذف المؤلفين</p>
          </div>
          <Button
            onClick={() => setShowDialog(true)}
            className="text-white"
            style={{background: 'linear-gradient(to left, #75420e, #553b08)'}}
          >
            <Plus className="w-5 h-5 ml-2" />
            إضافة مؤلف
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Card style={{background: 'linear-gradient(to left, #e9e5cd, #f5f3e8)'}}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-white shadow-sm flex items-center justify-center">
                  <Users className="w-6 h-6" style={{color: '#75420e'}} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">إجمالي المؤلفين</p>
                  <p className="text-2xl font-bold text-gray-900">{authors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-l from-blue-50 to-indigo-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-white shadow-sm flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">إجمالي الكتب</p>
                  <p className="text-2xl font-bold text-gray-900">{books.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="ابحث عن مؤلف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Authors Table */}
        {isLoading ? (
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center gap-4 p-4 border rounded-lg">
                    <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : filteredAuthors.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد مؤلفين</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredAuthors.map((author) => (
              <Card key={author.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    {author.photo ? (
                      <img
                        src={author.photo}
                        alt={author.name}
                        className="w-20 h-20 object-cover rounded-full shadow-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{background: 'linear-gradient(to left, #e9e5cd, #f5f3e8)'}}>
                        <Users className="w-10 h-10" style={{color: '#75420e'}} />
                      </div>
                    )}
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{author.name}</h3>
                      {author.nationality && (
                        <p className="text-sm text-gray-600 mb-2">🌍 {author.nationality}</p>
                      )}
                      {author.birth_year && (
                        <p className="text-sm text-gray-500 mb-2">📅 مواليد {author.birth_year}</p>
                      )}
                      {author.bio && (
                        <p className="text-sm text-gray-700 line-clamp-2 mb-3">{author.bio}</p>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold">{getAuthorBookCount(author.id)}</span>
                        <span className="text-gray-600">كتاب</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEdit(author)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(author.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
          <DialogContent className="max-w-2xl" dir="rtl">
            <DialogHeader>
              <DialogTitle>
                {editingAuthor ? 'تعديل مؤلف' : 'إضافة مؤلف جديد'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    الاسم <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="اسم المؤلف"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">السيرة الذاتية</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="نبذة عن المؤلف..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">الجنسية</label>
                    <Input
                      value={formData.nationality}
                      onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                      placeholder="مثال: مصري"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">سنة الميلاد</label>
                    <Input
                      type="number"
                      value={formData.birth_year}
                      onChange={(e) => setFormData({ ...formData, birth_year: e.target.value })}
                      placeholder="مثال: 1980"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">رابط الصورة</label>
                  <Input
                    value={formData.photo}
                    onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                    placeholder="https://example.com/photo.jpg"
                  />
                  {formData.photo && (
                    <div className="mt-2">
                      <img
                        src={formData.photo}
                        alt="معاينة"
                        className="w-24 h-24 object-cover rounded-lg"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={resetForm}>
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  className="text-white"
                  style={{background: 'linear-gradient(to left, #75420e, #553b08)'}}
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingAuthor ? 'تحديث' : 'إضافة'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}