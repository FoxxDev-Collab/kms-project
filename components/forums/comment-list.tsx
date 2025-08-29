import { Comment, User } from '@prisma/client';
import { CommentItem } from './comment-item';

type CommentWithAuthorAndChildren = Comment & { author: User; children: (Comment & { author: User })[] };

interface CommentListProps {
  comments: CommentWithAuthorAndChildren[];
  onCommentAdded: (comment: any) => void;
}

export function CommentList({ comments, onCommentAdded }: CommentListProps) {
  return (
    <div className="space-y-6 mt-6">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} onCommentAdded={onCommentAdded} />
      ))}
    </div>
  );
}
