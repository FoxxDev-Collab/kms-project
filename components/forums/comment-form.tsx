'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty'),
});

type CommentFormValues = z.infer<typeof formSchema>;

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onCommentAdded: (comment: any) => void;
  autoFocus?: boolean;
}

export function CommentForm({ postId, parentId, onCommentAdded, autoFocus }: CommentFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<CommentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { content: '' },
  });

  const onSubmit = async (values: CommentFormValues) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/forums/any/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, parentId }),
      });

      if (response.ok) {
        const newComment = await response.json();
        onCommentAdded(newComment);
        form.reset();
      } else {
        console.error('Failed to add comment');
      }
    } catch (error) {
      console.error('An error occurred:', error);
    }
    setLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea placeholder="Write a comment..." {...field} autoFocus={autoFocus} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? 'Posting...' : 'Post Comment'}
        </Button>
      </form>
    </Form>
  );
}
