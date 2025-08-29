import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const createForumSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const result = createForumSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  try {
    const forum = await prisma.forum.create({
      data: {
        name: result.data.name,
        description: result.data.description,
        authorId: session.user.id,
      },
    });
    return NextResponse.json(forum, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create forum' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const forums = await prisma.forum.findMany({
      orderBy: {
        name: 'asc',
      },
    });
    return NextResponse.json(forums);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch forums' }, { status: 500 });
  }
}
