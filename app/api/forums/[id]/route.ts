import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const forum = await prisma.forum.findUnique({
      where: { id: params.id },
      include: {
        posts: {
          include: {
            author: true,
            _count: { select: { comments: true, reactions: true } },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!forum) {
      return NextResponse.json({ error: 'Forum not found' }, { status: 404 });
    }

    return NextResponse.json(forum);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch forum' }, { status: 500 });
  }
}

const updateForumSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100).optional(),
  description: z.string().max(500).optional(),
});

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const forum = await prisma.forum.findUnique({
    where: { id: params.id },
  });

  if (!forum || forum.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const result = updateForumSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const updatedForum = await prisma.forum.update({
      where: { id: params.id },
      data: result.data,
    });
    return NextResponse.json(updatedForum);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update forum' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const forum = await prisma.forum.findUnique({
    where: { id: params.id },
  });

  if (!forum || forum.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await prisma.forum.delete({ where: { id: params.id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete forum' }, { status: 500 });
  }
}
