'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ForumComment, ForumPost, ForumReaction, User } from '@prisma/client';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CommentList } from '@/components/forums/comment-list';
import { CommentForm } from '@/components/forums/comment-form';
import { ReactionButtons } from '@/components/forums/reaction-buttons';
import Link from 'next/link';

type CommentWithAuthorAndChildren = ForumComment & { author: User; children: (ForumComment & { author: User })[] };
type PostWithDetails = ForumPost & { author: User; reactions: ForumReaction[]; comments: CommentWithAuthorAndChildren[] };

export default function PostPage() {
  const params = useParams();
  const { id, postId } = params;
  const [post, setPost] = useState<PostWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchPost() {
    if (!postId) return;
    try {
      const response = await fetch(`/api/forums/${id}/posts/${postId}`);
      if (response.ok) {
        const data = await response.json();
        setPost(data);
      }
    } catch (error) {
      console.error('Failed to fetch post', error);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const handleCommentAdded = (newComment: CommentWithAuthorAndChildren) => {
    if (post) {
      if (newComment.parentId) {
        // Add reply to the correct parent comment
        const updatedComments = post.comments.map(c => 
          c.id === newComment.parentId ? { ...c, children: [...c.children, newComment] } : c
        );
        setPost({ ...post, comments: updatedComments });
      } else {
        // Add top-level comment
        setPost({ ...post, comments: [...post.comments, newComment] });
      }
    }
  };

  if (loading) {
    return <div>Loading post...</div>;
  }

  if (!post) {
    return <div>Post not found.</div>;
  }

  return (
    <div className="container mx-auto py-10">
      <Link href={`/forums/${id}`} className="text-sm text-blue-500 hover:underline mb-4 inline-block">
        &larr; Back to Forum
      </Link>
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar>
            <AvatarImage src={post.author.image || ''} />
            <AvatarFallback>{post.author.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{post.author.name}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap">{post.content}</p>
        </CardContent>
        <CardFooter>
          <ReactionButtons postId={post.id} initialReactions={post.reactions} />
        </CardFooter>
      </Card>

      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">Comments</h2>
        <CommentForm postId={post.id} onCommentAdded={handleCommentAdded} />
        <CommentList comments={post.comments} onCommentAdded={handleCommentAdded} />
      </div>
    </div>
  );
}
