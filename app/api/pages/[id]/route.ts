import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import slugify from 'slugify';

// GET /api/pages/[id] - Get a single page
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const page = await prisma.page.findUnique({
      where: { id: params.id },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch page' }, { status: 500 });
  }
}

// PUT /api/pages/[id] - Update a page
const updatePageSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  tags: z.array(z.string()).optional(),
  parentId: z.string().nullable().optional(),
});

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const page = await prisma.page.findUnique({
    where: { id: params.id },
  });

  if (!page || page.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const result = updatePageSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { title, content, tags, parentId } = result.data;

  const updatedSlug = slugify(title, { lower: true, strict: true });

  try {
    const updatedPage = await prisma.$transaction(async (tx) => {
      const newPage = await tx.page.update({
        where: { id: params.id },
        data: {
          title,
          slug: updatedSlug,
          content: content || '',
          parentId: parentId,
        },
      });

      // First, remove all existing tags for this page
      await tx.pageTags.deleteMany({ where: { pageId: params.id } });

      if (tags && tags.length > 0) {
        const tagOperations = tags.map((tagName) =>
          tx.tag.upsert({
            where: { name: tagName },
            update: {},
            create: { name: tagName },
          })
        );
        const createdOrFoundTags = await Promise.all(tagOperations);

        await tx.pageTags.createMany({
          data: createdOrFoundTags.map((tag) => ({
            pageId: newPage.id,
            tagId: tag.id,
          })),
        });
      }
      return newPage;
    });

    return NextResponse.json(updatedPage);
  } catch (error) {
    console.error('Failed to update page:', error);
    return NextResponse.json({ error: 'Failed to update page' }, { status: 500 });
  }
}

// DELETE /api/pages/[id] - Delete a page
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await prisma.page.delete({
      where: { id: params.id },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete page' }, { status: 500 });
  }
}
