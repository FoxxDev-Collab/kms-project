'use client';

import { useState } from 'react';
import { ForumReaction } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { ThumbsUp, Heart, Laugh } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface ReactionButtonsProps {
  postId: string;
  initialReactions: ForumReaction[];
}

const reactionTypes = [
  { type: 'like', icon: ThumbsUp },
  { type: 'heart', icon: Heart },
  { type: 'laugh', icon: Laugh },
];

export function ReactionButtons({ postId, initialReactions }: ReactionButtonsProps) {
  const { data: session } = useSession();
  const [reactions, setReactions] = useState(initialReactions);

  const handleReaction = async (type: string) => {
    if (!session?.user?.id) return; // Or prompt to log in

    const response = await fetch(`/api/forums/any/posts/${postId}/reactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    });

    if (response.ok) {
      const result = await response.json();
      if (result.message === 'Reaction removed') {
        setReactions(reactions.filter(r => !(r.authorId === session.user?.id && r.type === type)));
      } else {
        setReactions([...reactions, result]);
      }
    }
  };

  return (
    <div className="flex gap-2">
      {reactionTypes.map(({ type, icon: Icon }) => {
        const count = reactions.filter(r => r.type === type).length;
        const userHasReacted = reactions.some(r => r.authorId === session?.user?.id && r.type === type);

        return (
          <Button
            key={type}
            variant={userHasReacted ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => handleReaction(type)}
            disabled={!session}
          >
            <Icon className={`h-4 w-4 mr-2 ${userHasReacted ? 'text-blue-500' : ''}`} />
            {count}
          </Button>
        );
      })}
    </div>
  );
}
