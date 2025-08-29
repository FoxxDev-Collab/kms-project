import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const createCommentSchema = z.object({
  content: z.string().min(1, 'Content is required'),
  parentId: z.string().optional(),
});

export async function POST(req: Request, { params }: { params: { postId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const postExists = await prisma.forumPost.findUnique({
    where: { id: params.postId },
  });

  if (!postExists) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  const body = await req.json();
  const result = createCommentSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const comment = await prisma.forumComment.create({
      data: {
        content: result.data.content,
        authorId: session.user.id,
        postId: params.postId,
        parentId: result.data.parentId,
      },
      include: {
        author: true,
      },
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}
