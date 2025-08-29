'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ForumPost, User } from '@prisma/client';

type PostWithAuthor = ForumPost & { author: User };

const formSchema = z.object({
  content: z.string().min(1, 'Post content cannot be empty'),
});

type PostFormValues = z.infer<typeof formSchema>;

interface PostFormProps {
  forumId: string;
  onPostCreated: (post: PostWithAuthor) => void;
}

export function PostForm({ forumId, onPostCreated }: PostFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: '',
    },
  });

  const onSubmit = async (values: PostFormValues) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/forums/${forumId}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        const newPost = await response.json();
        onPostCreated(newPost);
        form.reset();
      } else {
        console.error('Failed to create post');
      }
    } catch (error) {
      console.error('An error occurred:', error);
    }
    setLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea placeholder="What's on your mind?" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Posting...' : 'Post'}
        </Button>
      </form>
    </Form>
  );
}
