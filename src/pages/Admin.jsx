import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ArrowRight, Plus, Trash2, Edit2 } from 'lucide-react';

export default function Admin() {
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    cover_image: '',
    category: 'روايات وقصص',
    rating: 0,
    is_featured: false,
    audio_available: false
  });

  const queryClient = useQueryClient();

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Book.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Book.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Book.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      description: '',
      cover_image: '',
      category: 'روايات وقصص',
      rating: 0,
      is_featured: false,
      audio_available: false
    });
    setEditingBook(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingBook) {
      updateMutation.mutate({ id: editingBook.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      description: book.description || '',
      cover_image: book.cover_image || '',
      category: book.category,
      rating: book.rating || 0,
      is_featured: book.is_featured || false,
      audio_available: book.audio_available || false
    });
    setShowForm(true);
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')}>
              <div className="text-3xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer">
                أبجد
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
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">إدارة الكتب</h1>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
          >
            <Plus className="w-5 h-5 ml-2" />
            إضافة كتاب جديد
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle>{editingBook ? 'تعديل الكتاب' : 'إضافة كتاب جديد'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">عنوان الكتاب *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      className="text-right"
                    />
                  </div>
                  <div>
                    <Label htmlFor="author">اسم المؤلف *</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      required
                      className="text-right"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">وصف الكتاب</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="text-right"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cover_image">رابط صورة الغلاف</Label>
                    <Input
                      id="cover_image"
                      value={formData.cover_image}
                      onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                      placeholder="https://..."
                      className="text-right"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">التصنيف *</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="rating">التقييم (0-5)</Label>
                    <Input
                      id="rating"
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 0 })}
                      className="text-right"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-8">
                    <Switch
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                    />
                    <Label>كتاب مميز</Label>
                  </div>
                  <div className="flex items-center gap-2 pt-8">
                    <Switch
                      checked={formData.audio_available}
                      onCheckedChange={(checked) => setFormData({ ...formData, audio_available: checked })}
                    />
                    <Label>متوفر صوتي</Label>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    إلغاء
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
                  >
                    {editingBook ? 'تحديث' : 'إضافة'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Books List */}
        <div className="grid gap-4">
          {isLoading ? (
            <p className="text-center text-gray-500">جاري التحميل...</p>
          ) : books.length === 0 ? (
            <p className="text-center text-gray-500">لا توجد كتب بعد</p>
          ) : (
            books.map((book) => (
              <Card key={book.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      {book.cover_image ? (
                        <img src={book.cover_image} alt={book.title} className="w-20 h-28 object-cover rounded" />
                      ) : (
                        <div className="w-20 h-28 bg-gradient-to-br from-orange-200 to-amber-200 rounded flex items-center justify-center">
                          <span className="text-2xl">📚</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{book.title}</h3>
                      <p className="text-gray-600 mb-2">{book.author}</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                          {book.category}
                        </span>
                        {book.is_featured && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            مميز
                          </span>
                        )}
                        {book.audio_available && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            صوتي
                          </span>
                        )}
                      </div>
                      {book.rating > 0 && (
                        <p className="text-sm text-gray-600">★ {book.rating}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(book)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => deleteMutation.mutate(book.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}