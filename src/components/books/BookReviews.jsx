import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Star, MessageSquarePlus } from 'lucide-react';
import { toast } from 'sonner';

export default function BookReviews({ bookId }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [showForm, setShowForm] = useState(false);

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', bookId],
    queryFn: () => base44.entities.BookReview.filter({ book_id: bookId }, '-created_date'),
  });

  const createReviewMutation = useMutation({
    mutationFn: (data) => base44.entities.BookReview.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', bookId] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setRating(0);
      setReviewText('');
      setShowForm(false);
      toast.success('تم إضافة تقييمك بنجاح');
    },
  });

  const handleSubmit = () => {
    if (!user) {
      toast.error('يجب تسجيل الدخول أولاً');
      return;
    }
    if (rating === 0) {
      toast.error('الرجاء اختيار تقييم');
      return;
    }

    createReviewMutation.mutate({
      book_id: bookId,
      user_email: user.email,
      rating: rating,
      review_text: reviewText,
    });
  };

  const userReview = reviews.find(r => r.user_email === user?.email);
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-8">
            <div className="text-center">
              <div className="text-5xl font-bold text-gray-900">{averageRating}</div>
              <div className="flex items-center justify-center gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= averageRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-1">{reviews.length} تقييم</p>
            </div>

            {!userReview && (
              <div className="flex-1">
                {!showForm ? (
                  <Button
                    onClick={() => setShowForm(true)}
                    className="bg-gradient-to-l from-orange-600 to-amber-600"
                  >
                    أضف تقييمك
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(0)}
                          onClick={() => setRating(star)}
                        >
                          <Star
                            className={`w-8 h-8 cursor-pointer transition-all ${
                              star <= (hoveredRating || rating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <Textarea
                      placeholder="شاركنا رأيك في الكتاب..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSubmit}
                        disabled={createReviewMutation.isPending}
                        className="bg-gradient-to-l from-orange-600 to-amber-600"
                      >
                        إرسال التقييم
                      </Button>
                      <Button variant="outline" onClick={() => setShowForm(false)}>
                        إلغاء
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">آراء القراء</h3>
        {reviews.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              لا توجد تقييمات حتى الآن. كن أول من يقيم هذا الكتاب!
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-gray-900">{review.user_email}</div>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(review.created_date).toLocaleDateString('ar-SA')}
                  </span>
                </div>
                {review.review_text && (
                  <p className="text-gray-700 leading-relaxed">{review.review_text}</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}