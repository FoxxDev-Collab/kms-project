import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const createPostSchema = z.object({
  content: z.string().min(1, 'Content is required'),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const forumExists = await prisma.forum.findUnique({
    where: { id: params.id },
  });

  if (!forumExists) {
    return NextResponse.json({ error: 'Forum not found' }, { status: 404 });
  }

  const body = await req.json();
  const result = createPostSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const post = await prisma.forumPost.create({
      data: {
        content: result.data.content,
        authorId: session.user.id,
        forumId: params.id,
      },
      include: {
        author: true,
      },
    });
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}
