'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Page } from '@prisma/client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  tags: z.string().optional(),
  parentId: z.string().optional(),
});

type PageFormValues = z.infer<typeof formSchema>;

interface PageFormProps {
  spaceId: string;
  page?: Page & { tags: { tag: { name: string } }[] };
  pages: { id: string; title: string }[];
}

export function PageForm({ spaceId, page, pages }: PageFormProps) {
  const router = useRouter();
  const isEditing = !!page;

  const defaultValues = isEditing
    ? {
        title: page.title,
        content: page.content || '',
        tags: page.tags.map((t) => t.tag.name).join(', '),
        parentId: page.parentId || '',
      }
    : {
        title: '',
        content: '',
        tags: '',
        parentId: '',
      };

  const form = useForm<PageFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  async function onSubmit(values: PageFormValues) {
    const tagsArray = values.tags
      ? values.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const promise = () =>
      new Promise(async (resolve, reject) => {
        const endpoint = isEditing ? `/api/pages/${page.id}` : '/api/pages';
        const method = isEditing ? 'PUT' : 'POST';

        const res = await fetch(endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: values.title,
            content: values.content,
            spaceId,
            tags: tagsArray,
            parentId: values.parentId || null,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          // Redirect to the new/updated page, then refresh the route to update server components
          router.push(`/spaces/${spaceId}/${data.slug}`);
          router.refresh();
          resolve(data);
        } else {
          const error = await res.json();
          reject(error);
        }
      });

    toast.promise(promise, {
      loading: isEditing ? 'Updating page...' : 'Creating page...',
      success: isEditing ? 'Page updated successfully!' : 'Page created successfully!',
      error: (err) => err.error || (isEditing ? 'Failed to update page.' : 'Failed to create page.'),
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., How to Deploy the Application" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="parentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent Page</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a parent page (optional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="">
                    None (Top-level page)
                  </SelectItem>
                  {pages
                    .filter((p) => p.id !== page?.id) // prevent selecting self as parent
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Select a parent to create a sub-page.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea placeholder="Start writing your page content here." {...field} rows={15} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <Input placeholder="e.g., deployment, security, guide" {...field} />
              </FormControl>
              <FormDescription>Separate tags with commas.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">{isEditing ? 'Update Page' : 'Create Page'}</Button>
      </form>
    </Form>
  );
}
