import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { ChevronLeft, ThumbsUp, MessageSquare } from 'lucide-react';
import { ForumPostSchema, type ForumPostInput } from '@destiny/shared';
import { useForum } from '../../hooks/useApi';
import api from '../../utils/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, TextArea } from '../../components/ui/Input';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';
import { useQueryClient } from '@tanstack/react-query';

export default function ForumPage() {
  const { data, isLoading, refetch } = useForum();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ForumPostInput>({
    resolver: zodResolver(ForumPostSchema),
  });

  async function onSubmit(input: ForumPostInput) {
    try {
      await api.post('/content/forum', input);
      toast.success('Question posted!');
      reset(); setShowForm(false); refetch();
    } catch {
      toast.error('Failed to post. Please log in first.');
    }
  }

  return (
    <div className="p-4">
      <Link to="/app/community" className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</Link>
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-heading text-2xl font-bold text-dark">Q&A forum</h1>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Ask'}</Button>
      </div>

      {showForm && (
        <Card className="mb-3">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input label="Topic" placeholder="e.g. Visa" {...register('topic')} error={errors.topic?.message} />
            <TextArea label="Your question" rows={4} {...register('question')} error={errors.question?.message} />
            <Button type="submit" fullWidth loading={isSubmitting}>Post question</Button>
          </form>
        </Card>
      )}

      {isLoading ? <LoadingSpinner /> : !data?.length ? (
        <EmptyState title="No questions yet" description="Be the first to ask!" />
      ) : (
        <ul className="space-y-2">
          {data.map((p) => (
            <Card key={p.id} className="!mb-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="gray">{p.topic}</Badge>
                <span className="text-xs text-text-light">{p.authorName}</span>
              </div>
              <h3 className="font-semibold text-dark text-sm">{p.question}</h3>
              {p.answer && (
                <div className="mt-2 bg-primary-light p-2 rounded-lg">
                  <p className="text-xs text-text-secondary"><span className="font-bold text-primary">{p.isOfficialAnswer ? '✓ Official: ' : ''}{p.answeredBy}: </span>{p.answer}</p>
                </div>
              )}
              <div className="flex items-center gap-3 text-xs text-text-light mt-2">
                <span className="flex items-center gap-1"><ThumbsUp size={11} /> {p.upvotes}</span>
              </div>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
