import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const updateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required'),
});

export async function PUT(req: Request, { params }: { params: { commentId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const comment = await prisma.forumComment.findUnique({
    where: { id: params.commentId },
  });

  if (!comment || comment.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const result = updateCommentSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const updatedComment = await prisma.forumComment.update({
      where: { id: params.commentId },
      data: { content: result.data.content },
    });
    return NextResponse.json(updatedComment);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { commentId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const comment = await prisma.forumComment.findUnique({
    where: { id: params.commentId },
  });

  if (!comment || comment.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await prisma.forumComment.delete({ where: { id: params.commentId } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
}
