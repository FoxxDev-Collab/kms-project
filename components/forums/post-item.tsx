import { ForumPost, User } from '@prisma/client';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, ThumbsUp } from 'lucide-react';
import Link from 'next/link';

type PostWithAuthor = ForumPost & { author: User; _count: { comments: number; reactions: number } };

interface PostItemProps {
  post: PostWithAuthor;
}

export function PostItem({ post }: PostItemProps) {
  return (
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
        <p>{post.content}</p>
      </CardContent>
      <CardFooter className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <ThumbsUp className="h-4 w-4" />
          <span>{post._count.reactions}</span>
        </div>
        <div className="flex items-center gap-1">
          <MessageSquare className="h-4 w-4" />
          <span>{post._count.comments}</span>
        </div>
        <Link href={`/forums/${post.forumId}/posts/${post.id}`} className="ml-auto hover:underline">
          View Post &rarr;
        </Link>
      </CardFooter>
    </Card>
  );
}
