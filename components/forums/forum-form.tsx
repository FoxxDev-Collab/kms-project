'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Forum } from '@prisma/client';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
});

type ForumFormValues = z.infer<typeof formSchema>;

interface ForumFormProps {
  forum?: Forum;
}

export function ForumForm({ forum }: ForumFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<ForumFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: forum?.name || '',
      description: forum?.description || '',
    },
  });

  const onSubmit = async (values: ForumFormValues) => {
    setLoading(true);
    try {
      const method = forum ? 'PUT' : 'POST';
      const url = forum ? `/api/forums/${forum.id}` : '/api/forums';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        const newForum = await response.json();
        router.push(`/forums/${newForum.id}`);
        router.refresh();
      } else {
        // Handle error
        console.error('Failed to save forum');
      }
    } catch (error) {
      console.error('An error occurred:', error);
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{forum ? 'Edit Forum' : 'Create Forum'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Forum Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A brief description of the forum" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
