import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import slugify from 'slugify';

const createPageSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  spaceId: z.string().min(1, 'Space ID is required'),
  tags: z.array(z.string()).optional(),
  parentId: z.string().nullable().optional(),
});

// POST /api/pages - Create a new page
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createPageSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { title, content, spaceId, tags, parentId } = parsed.data;
  const slug = slugify(title, { lower: true, strict: true });

  try {
    // Re-assert session to satisfy TS compiler within the transaction scope
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const authorId = session.user.id;

    const page = await prisma.$transaction(async (tx) => {
      // Check if a page with the same slug already exists in this space
      const existingPage = await tx.page.findUnique({
        where: { spaceId_slug: { spaceId, slug } },
      });

      if (existingPage) {
        // By throwing an error in a transaction, it will be rolled back.
        throw new Error('A page with this title already exists in the space.');
      }

      const newPage = await tx.page.create({
        data: {
          title,
          slug,
          content: content || '',
          spaceId,
          authorId: authorId,
          parentId: parentId,
        },
      });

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

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error('Failed to create page:', error);
    return NextResponse.json({ error: 'Failed to create page' }, { status: 500 });
  }
}
