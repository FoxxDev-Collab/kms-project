'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface DeletePageButtonProps {
  spaceId: string;
  pageId: string;
}

export function DeletePageButton({ spaceId, pageId }: DeletePageButtonProps) {
  const router = useRouter();

  async function handleDelete() {
    const promise = () =>
      new Promise(async (resolve, reject) => {
        const res = await fetch(`/api/pages/${pageId}`, {
          method: 'DELETE',
        });

        if (res.ok) {
          // Redirect to the space's main page after deletion
          router.push(`/spaces/${spaceId}`);
          router.refresh();
          resolve({ success: true });
        } else {
          const error = await res.json();
          reject(error);
        }
      });

    toast.promise(promise, {
      loading: 'Deleting page...',
      success: 'Page deleted successfully!',
      error: (err) => err.error || 'Failed to delete page.',
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete Page</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the page and all of its content.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
