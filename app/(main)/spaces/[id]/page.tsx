import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface SpacePageProps {
  params: {
    id: string;
  };
}

async function getSpace(id: string) {
  const space = await prisma.space.findUnique({
    where: { id },
    include: {
      pages: {
        where: { parentId: null }, // Only fetch top-level pages
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  return space;
}

export default async function SpaceHomePage({ params }: SpacePageProps) {
  const space = await getSpace(params.id);

  if (!space) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{space.name}</h1>
          <p className="text-muted-foreground">{space.description}</p>
        </div>
        <Button asChild>
          <Link href={`/spaces/${space.id}/new-page`}>New Page</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pages</CardTitle>
          <CardDescription>Top-level pages in the {space.name} space.</CardDescription>
        </CardHeader>
        <CardContent>
          {space.pages.length > 0 ? (
            <ul className="space-y-2">
              {space.pages.map((page) => (
                <li key={page.id}>
                  <Link href={`/spaces/${space.id}/${page.slug}`} className="hover:underline">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No pages in this space yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

