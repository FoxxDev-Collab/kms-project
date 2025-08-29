import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DeletePageButton } from '@/components/spaces/delete-page-button';
import Link from 'next/link';

interface PageProps {
  params: {
    id: string; // spaceId
    slug: string;
  };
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
      space: true,
      author: true,
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });
  return page;
}

export default async function PageDisplay({ params }: PageProps) {
  const [page, session] = await Promise.all([
    getPage(params.id, params.slug),
    auth(),
  ]);

  if (!page) {
    notFound();
  }

  const canEdit = session?.user?.id === page.authorId;

  return (
        <article className="prose dark:prose-invert max-w-none">
      <div className="not-prose flex items-center justify-between mb-4">
        <div>
          {/* Breadcrumbs or other nav can go here */}
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <Button asChild variant="outline">
              <Link href={`/spaces/${page.spaceId}/${page.slug}/edit`}>Edit Page</Link>
            </Button>
            <DeletePageButton spaceId={page.spaceId} pageId={page.id} />
          </div>
        )}
      </div>
      <h1>{page.title}</h1>
      <div className="mb-6 text-sm text-muted-foreground">
        <span>Posted by {page.author.name}</span>
        <span className="mx-2">•</span>
        <span>{new Date(page.createdAt).toLocaleDateString()}</span>
      </div>
      <div className="flex gap-2 mb-6">
        {page.tags.map(({ tag }) => (
          <Badge key={tag.id} variant="secondary">
            {tag.name}
          </Badge>
        ))}
      </div>
            <div className="mt-8" dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}
