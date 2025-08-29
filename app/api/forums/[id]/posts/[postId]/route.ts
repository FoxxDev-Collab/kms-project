import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

export async function GET(req: Request, { params }: { params: { postId: string } }) {
  try {
    const post = await prisma.forumPost.findUnique({
      where: { id: params.postId },
      include: {
        author: true,
        reactions: true,
        comments: {
          include: {
            author: true,
            children: {
              include: { author: true },
              orderBy: { createdAt: 'asc' },
            },
          },
          where: { parentId: null }, // Only fetch top-level comments
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

const updatePostSchema = z.object({
  content: z.string().min(1, 'Content is required'),
});

export async function PUT(req: Request, { params }: { params: { postId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const post = await prisma.forumPost.findUnique({
    where: { id: params.postId },
  });

  if (!post || post.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const result = updatePostSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const updatedPost = await prisma.forumPost.update({
      where: { id: params.postId },
      data: { content: result.data.content },
    });
    return NextResponse.json(updatedPost);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { postId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const post = await prisma.forumPost.findUnique({
    where: { id: params.postId },
  });

  if (!post || post.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await prisma.forumPost.delete({ where: { id: params.postId } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}
