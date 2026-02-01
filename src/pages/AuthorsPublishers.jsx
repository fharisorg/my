import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, ArrowRight, User, Building2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AuthorsPublishers() {
  const [activeTab, setActiveTab] = useState('authors');
  
  // Author States
  const [showAuthorForm, setShowAuthorForm] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [authorFormData, setAuthorFormData] = useState({
    name: '',
    bio: '',
    photo: '',
    birth_year: '',
    nationality: ''
  });

  // Publisher States
  const [showPublisherForm, setShowPublisherForm] = useState(false);
  const [editingPublisher, setEditingPublisher] = useState(null);
  const [publisherFormData, setPublisherFormData] = useState({
    name: '',
    country: '',
    website: '',
    logo: '',
    founded_year: '',
    description: ''
  });

  const queryClient = useQueryClient();

  // Fetch Authors
  const { data: authors = [], isLoading: loadingAuthors } = useQuery({
    queryKey: ['authors'],
    queryFn: () => base44.entities.Author.list('-created_date', 100),
  });

  // Fetch Publishers
  const { data: publishers = [], isLoading: loadingPublishers } = useQuery({
    queryKey: ['publishers'],
    queryFn: () => base44.entities.Publisher.list('-created_date', 100),
  });

  // Author Mutations
  const createAuthorMutation = useMutation({
    mutationFn: (data) => base44.entities.Author.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      resetAuthorForm();
      toast.success('تم إضافة المؤلف بنجاح');
    },
  });

  const updateAuthorMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Author.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      resetAuthorForm();
      toast.success('تم تحديث المؤلف بنجاح');
    },
  });

  const deleteAuthorMutation = useMutation({
    mutationFn: (id) => base44.entities.Author.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      toast.success('تم حذف المؤلف بنجاح');
    },
  });

  // Publisher Mutations
  const createPublisherMutation = useMutation({
    mutationFn: (data) => base44.entities.Publisher.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      resetPublisherForm();
      toast.success('تم إضافة الناشر بنجاح');
    },
  });

  const updatePublisherMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Publisher.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      resetPublisherForm();
      toast.success('تم تحديث الناشر بنجاح');
    },
  });

  const deletePublisherMutation = useMutation({
    mutationFn: (id) => base44.entities.Publisher.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      toast.success('تم حذف الناشر بنجاح');
    },
  });

  // Author Handlers
  const handleAuthorSubmit = (e) => {
    e.preventDefault();
    const data = {
      name: authorFormData.name,
      bio: authorFormData.bio || undefined,
      photo: authorFormData.photo || undefined,
      birth_year: authorFormData.birth_year ? parseInt(authorFormData.birth_year) : undefined,
      nationality: authorFormData.nationality || undefined,
    };

    if (editingAuthor) {
      updateAuthorMutation.mutate({ id: editingAuthor.id, data });
    } else {
      createAuthorMutation.mutate(data);
    }
  };

  const handleEditAuthor = (author) => {
    setEditingAuthor(author);
    setAuthorFormData({
      name: author.name || '',
      bio: author.bio || '',
      photo: author.photo || '',
      birth_year: author.birth_year || '',
      nationality: author.nationality || ''
    });
    setShowAuthorForm(true);
  };

  const handleDeleteAuthor = (id) => {
    if (confirm('هل أنت متأكد من حذف هذا المؤلف؟')) {
      deleteAuthorMutation.mutate(id);
    }
  };

  const resetAuthorForm = () => {
    setAuthorFormData({
      name: '',
      bio: '',
      photo: '',
      birth_year: '',
      nationality: ''
    });
    setEditingAuthor(null);
    setShowAuthorForm(false);
  };

  // Publisher Handlers
  const handlePublisherSubmit = (e) => {
    e.preventDefault();
    const data = {
      name: publisherFormData.name,
      country: publisherFormData.country || undefined,
      website: publisherFormData.website || undefined,
      logo: publisherFormData.logo || undefined,
      founded_year: publisherFormData.founded_year ? parseInt(publisherFormData.founded_year) : undefined,
      description: publisherFormData.description || undefined,
    };

    if (editingPublisher) {
      updatePublisherMutation.mutate({ id: editingPublisher.id, data });
    } else {
      createPublisherMutation.mutate(data);
    }
  };

  const handleEditPublisher = (publisher) => {
    setEditingPublisher(publisher);
    setPublisherFormData({
      name: publisher.name || '',
      country: publisher.country || '',
      website: publisher.website || '',
      logo: publisher.logo || '',
      founded_year: publisher.founded_year || '',
      description: publisher.description || ''
    });
    setShowPublisherForm(true);
  };

  const handleDeletePublisher = (id) => {
    if (confirm('هل أنت متأكد من حذف هذا الناشر؟')) {
      deletePublisherMutation.mutate(id);
    }
  };

  const resetPublisherForm = () => {
    setPublisherFormData({
      name: '',
      country: '',
      website: '',
      logo: '',
      founded_year: '',
      description: ''
    });
    setEditingPublisher(null);
    setShowPublisherForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-l from-orange-600 to-amber-600 bg-clip-text text-transparent">
                إدارة المؤلفين والناشرين
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">إضافة وتحرير المؤلفين ودور النشر</p>
            </div>
            <Link to={createPageUrl('Admin')}>
              <Button variant="ghost" size="sm">
                <ArrowRight className="w-4 h-4 ml-1 sm:ml-2" />
                <span className="hidden sm:inline">العودة لإدارة الكتب</span>
                <span className="sm:hidden">العودة</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 sm:mb-8">
            <TabsTrigger value="authors" className="gap-2">
              <User className="w-4 h-4" />
              المؤلفين ({authors.length})
            </TabsTrigger>
            <TabsTrigger value="publishers" className="gap-2">
              <Building2 className="w-4 h-4" />
              الناشرين ({publishers.length})
            </TabsTrigger>
          </TabsList>

          {/* Authors Tab */}
          <TabsContent value="authors">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">قائمة المؤلفين</h2>
              <Button
                onClick={() => setShowAuthorForm(true)}
                size="sm"
                className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-xs sm:text-sm"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 ml-1 sm:ml-2" />
                إضافة مؤلف جديد
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {loadingAuthors ? (
                <div className="col-span-full text-center py-12">جاري التحميل...</div>
              ) : authors.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">لا يوجد مؤلفين حالياً</p>
                </div>
              ) : (
                authors.map((author) => (
                  <Card key={author.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        {author.photo ? (
                          <img src={author.photo} alt={author.name} className="w-16 h-16 rounded-full object-cover shadow" />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-200 to-amber-200 flex items-center justify-center">
                            <User className="w-8 h-8 text-orange-600" />
                          </div>
                        )}
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{author.name}</CardTitle>
                          {author.nationality && (
                            <p className="text-sm text-gray-600">{author.nationality}</p>
                          )}
                          {author.birth_year && (
                            <p className="text-xs text-gray-500">مواليد {author.birth_year}</p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {author.bio && (
                        <p className="text-sm text-gray-700 mb-4 line-clamp-3">{author.bio}</p>
                      )}
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditAuthor(author)} className="flex-1">
                          <Pencil className="w-4 h-4 ml-1" />
                          تعديل
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteAuthor(author.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Publishers Tab */}
          <TabsContent value="publishers">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">قائمة الناشرين</h2>
              <Button
                onClick={() => setShowPublisherForm(true)}
                size="sm"
                className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-xs sm:text-sm"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 ml-1 sm:ml-2" />
                إضافة ناشر جديد
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {loadingPublishers ? (
                <div className="col-span-full text-center py-12">جاري التحميل...</div>
              ) : publishers.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">لا يوجد ناشرين حالياً</p>
                </div>
              ) : (
                publishers.map((publisher) => (
                  <Card key={publisher.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        {publisher.logo ? (
                          <img src={publisher.logo} alt={publisher.name} className="w-16 h-16 rounded-lg object-cover shadow" />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-200 to-indigo-200 flex items-center justify-center">
                            <Building2 className="w-8 h-8 text-blue-600" />
                          </div>
                        )}
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{publisher.name}</CardTitle>
                          {publisher.country && (
                            <p className="text-sm text-gray-600">{publisher.country}</p>
                          )}
                          {publisher.founded_year && (
                            <p className="text-xs text-gray-500">تأسست {publisher.founded_year}</p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {publisher.description && (
                        <p className="text-sm text-gray-700 mb-3 line-clamp-3">{publisher.description}</p>
                      )}
                      {publisher.website && (
                        <a href={publisher.website} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mb-3 block">
                          {publisher.website}
                        </a>
                      )}
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditPublisher(publisher)} className="flex-1">
                          <Pencil className="w-4 h-4 ml-1" />
                          تعديل
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeletePublisher(publisher.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Author Form Dialog */}
      <Dialog open={showAuthorForm} onOpenChange={(open) => !open && resetAuthorForm()}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-2xl">{editingAuthor ? 'تعديل المؤلف' : 'إضافة مؤلف جديد'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAuthorSubmit} className="space-y-4">
            <div>
              <Label>اسم المؤلف *</Label>
              <Input
                required
                value={authorFormData.name}
                onChange={(e) => setAuthorFormData({ ...authorFormData, name: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>الجنسية</Label>
                <Input
                  value={authorFormData.nationality}
                  onChange={(e) => setAuthorFormData({ ...authorFormData, nationality: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>سنة الميلاد</Label>
                <Input
                  type="number"
                  value={authorFormData.birth_year}
                  onChange={(e) => setAuthorFormData({ ...authorFormData, birth_year: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>نبذة عن المؤلف</Label>
              <Textarea
                rows={4}
                value={authorFormData.bio}
                onChange={(e) => setAuthorFormData({ ...authorFormData, bio: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>رابط الصورة</Label>
              <Input
                value={authorFormData.photo}
                onChange={(e) => setAuthorFormData({ ...authorFormData, photo: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="button" variant="outline" onClick={resetAuthorForm}>
                إلغاء
              </Button>
              <Button type="submit" className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
                {editingAuthor ? 'تحديث المؤلف' : 'إضافة المؤلف'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Publisher Form Dialog */}
      <Dialog open={showPublisherForm} onOpenChange={(open) => !open && resetPublisherForm()}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-2xl">{editingPublisher ? 'تعديل الناشر' : 'إضافة ناشر جديد'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePublisherSubmit} className="space-y-4">
            <div>
              <Label>اسم الناشر *</Label>
              <Input
                required
                value={publisherFormData.name}
                onChange={(e) => setPublisherFormData({ ...publisherFormData, name: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>الدولة</Label>
                <Input
                  value={publisherFormData.country}
                  onChange={(e) => setPublisherFormData({ ...publisherFormData, country: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>سنة التأسيس</Label>
                <Input
                  type="number"
                  value={publisherFormData.founded_year}
                  onChange={(e) => setPublisherFormData({ ...publisherFormData, founded_year: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>الموقع الإلكتروني</Label>
              <Input
                value={publisherFormData.website}
                onChange={(e) => setPublisherFormData({ ...publisherFormData, website: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>

            <div>
              <Label>نبذة عن الناشر</Label>
              <Textarea
                rows={4}
                value={publisherFormData.description}
                onChange={(e) => setPublisherFormData({ ...publisherFormData, description: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>رابط الشعار</Label>
              <Input
                value={publisherFormData.logo}
                onChange={(e) => setPublisherFormData({ ...publisherFormData, logo: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button type="button" variant="outline" onClick={resetPublisherForm}>
                إلغاء
              </Button>
              <Button type="submit" className="bg-gradient-to-l from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
                {editingPublisher ? 'تحديث الناشر' : 'إضافة الناشر'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}