'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  key: z.string().min(1, 'Key is required').max(10, 'Key must be 10 characters or less'),
  description: z.string().optional(),
});

type SpaceFormValues = z.infer<typeof formSchema>;

interface SpaceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (space: any) => void;
  space?: any;
}

export function SpaceForm({ isOpen, onClose, onSave, space }: SpaceFormProps) {
  const form = useForm<SpaceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: space || {
      name: '',
      key: '',
      description: '',
    },
  });

  async function onSubmit(values: SpaceFormValues) {
    const promise = () => new Promise(async (resolve, reject) => {
      const url = space ? `/api/spaces/${space.id}` : '/api/spaces';
      const method = space ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (res.ok) {
        const data = await res.json();
        onSave(data);
        resolve(data);
      } else {
        const error = await res.json();
        reject(error);
      }
    });

    toast.promise(promise, {
      loading: 'Saving space...',
      success: 'Space saved successfully!',
      error: (err) => err.error || 'Failed to save space.',
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{space ? 'Edit Space' : 'Create Space'}</DialogTitle>
          <DialogDescription>
            {space ? 'Update the space details.' : 'Create a new space.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Standard Operating Procedures" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="key"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Key</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., SOP" {...field} disabled={!!space} />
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
                    <Textarea placeholder="A brief description of the space." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
