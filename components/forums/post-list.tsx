import { ForumPost, User } from '@prisma/client';
import { PostItem } from './post-item';

type PostWithAuthor = ForumPost & { author: User; _count: { comments: number; reactions: number } };

interface PostListProps {
  posts: PostWithAuthor[];
}

export function PostList({ posts }: PostListProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Posts</h2>
      {posts.length === 0 ? (
        <p>No posts yet. Be the first to create one!</p>
      ) : (
        posts.map((post) => <PostItem key={post.id} post={post} />)
      )}
    </div>
  );
}
