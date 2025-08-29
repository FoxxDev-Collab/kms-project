import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

// GET /api/spaces/[id] - Get a single space
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const space = await prisma.space.findUnique({
      where: { id: params.id },
      include: { pages: true }, // Include pages for the space
    });

    if (!space) {
      return NextResponse.json({ error: 'Space not found' }, { status: 404 });
    }

    return NextResponse.json(space);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch space' }, { status: 500 });
  }
}

// PUT /api/spaces/[id] - Update a space
const updateSpaceSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  description: z.string().optional(),
});

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateSpaceSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  try {
    const updatedSpace = await prisma.space.update({
      where: { id: params.id },
      data: parsed.data,
    });
    return NextResponse.json(updatedSpace);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update space' }, { status: 500 });
  }
}

// DELETE /api/spaces/[id] - Delete a space
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Note: You might want to handle cascading deletes for pages within the space.
    // Prisma's default behavior depends on your schema's relation settings.
    await prisma.space.delete({
      where: { id: params.id },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete space' }, { status: 500 });
  }
}
