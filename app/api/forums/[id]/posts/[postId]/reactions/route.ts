import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const reactionSchema = z.object({
  type: z.string(),
});

export async function POST(req: Request, { params }: { params: { postId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const result = reactionSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { type } = result.data;
  const { postId } = params;
  const userId = session.user.id;

  try {
    const existingReaction = await prisma.forumReaction.findUnique({
      where: {
        postId_authorId_type: {
          postId,
          authorId: userId,
          type,
        },
      },
    });

    if (existingReaction) {
      await prisma.forumReaction.delete({ where: { id: existingReaction.id } });
      return NextResponse.json({ message: 'Reaction removed' });
    } else {
      const reaction = await prisma.forumReaction.create({
        data: {
          type,
          authorId: userId,
          postId,
        },
      });
      return NextResponse.json(reaction, { status: 201 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process reaction' }, { status: 500 });
  }
}
