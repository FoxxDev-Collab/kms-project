import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

// GET /api/spaces - List all spaces
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const spaces = await prisma.space.findMany();
    return NextResponse.json(spaces);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch spaces' }, { status: 500 });
  }
}

// POST /api/spaces - Create a new space
const createSpaceSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  key: z.string().min(1, 'Key is required').max(10, 'Key must be 10 characters or less'),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSpaceSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { name, key, description } = parsed.data;

  try {
    // Check if space key is unique
    const existingSpace = await prisma.space.findUnique({
      where: { key },
    });

    if (existingSpace) {
      return NextResponse.json({ error: 'Space key must be unique' }, { status: 409 });
    }

    const space = await prisma.space.create({
      data: {
        name,
        key,
        description,
      },
    });

    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create space' }, { status: 500 });
  }
}
