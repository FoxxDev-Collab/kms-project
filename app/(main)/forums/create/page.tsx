import { ForumForm } from '@/components/forums/forum-form';

export default function CreateForumPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Create a New Forum</h1>
      <ForumForm />
    </div>
  );
}
