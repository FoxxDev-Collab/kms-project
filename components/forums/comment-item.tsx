import { useState } from 'react';
import { Comment, User } from '@prisma/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CommentForm } from './comment-form';

type CommentWithAuthorAndChildren = Comment & { author: User; children: (Comment & { author: User })[] };

interface CommentItemProps {
  comment: CommentWithAuthorAndChildren;
  onCommentAdded: (comment: any) => void;
}

export function CommentItem({ comment, onCommentAdded }: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);

  return (
    <div className="flex gap-4">
      <Avatar>
        <AvatarImage src={comment.author.image || ''} />
        <AvatarFallback>{comment.author.name?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="bg-muted rounded-lg p-3">
          <p className="font-semibold">{comment.author.name}</p>
          <p className="text-sm">{comment.content}</p>
        </div>
        <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
          <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
          <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => setShowReplyForm(!showReplyForm)}>
            Reply
          </Button>
        </div>

        {showReplyForm && (
          <div className="mt-2">
            <CommentForm
              postId={comment.postId}
              parentId={comment.id}
              onCommentAdded={(newComment) => {
                onCommentAdded(newComment);
                setShowReplyForm(false);
              }}
              autoFocus
            />
          </div>
        )}

        {comment.children && comment.children.length > 0 && (
          <div className="mt-4 space-y-4 pl-8 border-l-2">
            {comment.children.map((child) => (
              <CommentItem key={child.id} comment={child as any} onCommentAdded={onCommentAdded} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
