import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { PageForm } from '@/components/spaces/page-form';
import { auth } from '@/lib/auth';

interface PageEditProps {
  params: {
    id: string; // spaceId
    slug: string;
  };
}

async function getPages(spaceId: string) {
  return prisma.page.findMany({
    where: { spaceId },
    select: { id: true, title: true },
  });
}

async function getPage(spaceId: string, slug: string) {
  const page = await prisma.page.findUnique({
    where: {
      spaceId_slug: {
        spaceId,
        slug,
      },
    },
    include: {
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });
  return page;
}

export default async function PageEdit({ params }: PageEditProps) {
  const [page, pages, session] = await Promise.all([
    getPage(params.id, params.slug),
    getPages(params.id),
    auth(),
  ]);

  if (!page) {
    notFound();
  }

  if (page.authorId !== session?.user?.id) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">Unauthorized</h1>
        <p>You do not have permission to edit this page.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Edit Page</h1>
      <PageForm spaceId={params.id} page={page} pages={pages} />
    </div>
  );
}
