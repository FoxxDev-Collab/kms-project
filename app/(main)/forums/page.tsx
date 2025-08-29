import { ForumList } from '@/components/forums/forum-list';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ForumsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Forums</h1>
        <Button asChild>
          <Link href="/forums/create">Create Forum</Link>
        </Button>
      </div>
      <ForumList />
    </div>
  );
}
