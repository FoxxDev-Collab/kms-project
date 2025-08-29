'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Forum, ForumPost, User } from '@prisma/client';
import { PostList } from '@/components/forums/post-list';
import { PostForm } from '@/components/forums/post-form';

type PostWithAuthor = ForumPost & { author: User; _count: { comments: number; reactions: number } };
type ForumWithPosts = Forum & { posts: PostWithAuthor[] };

export default function ForumPage() {
  const params = useParams();
  const { id } = params;
  const [forum, setForum] = useState<ForumWithPosts | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchForum() {
    if (!id) return;
    try {
      const response = await fetch(`/api/forums/${id}`);
      if (response.ok) {
        const data = await response.json();
        setForum(data);
      }
    } catch (error) {
      console.error('Failed to fetch forum', error);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchForum();
  }, [id]);

  const handlePostCreated = (newPost: PostWithAuthor) => {
    if (forum) {
      setForum({ ...forum, posts: [newPost, ...forum.posts] });
    }
  };

  if (loading) {
    return <div>Loading forum...</div>;
  }

  if (!forum) {
    return <div>Forum not found.</div>;
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-4xl font-bold mb-2">{forum.name}</h1>
      <p className="text-lg text-muted-foreground mb-8">{forum.description}</p>

      <div className="mb-10">
        <h2 className="text-2xl font-bold mb-4">Create a New Post</h2>
        <PostForm forumId={forum.id} onPostCreated={handlePostCreated} />
      </div>

      <PostList posts={forum.posts} />
    </div>
  );
}
