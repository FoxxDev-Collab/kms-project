import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Book, FileText } from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return <div>Not authenticated</div>;
  }

  const spacesCountResult = await prisma.page.groupBy({
    by: ['spaceId'],
    where: {
      authorId: user.id,
    },
  });
  const spacesCount = spacesCountResult.length;

  const pagesCount = await prisma.page.count({
    where: {
      authorId: user.id,
    },
  });

  const recentPages = await prisma.page.findMany({
    where: {
      authorId: user.id,
    },
    orderBy: {
      updatedAt: 'desc',
    },
    take: 5,
    include: {
      space: true,
    },
  });

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-bold mb-6">Welcome back, {user.name || 'User'}!</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spaces</CardTitle>
            <Book className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{spacesCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pages</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pagesCount}</div>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Recent Pages</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {recentPages.map((page) => (
                <div key={page.id} className="flex items-center justify-between">
                  <div>
                    <Link
                      href={`/spaces/${page.space.id}/${page.slug}`}
                      className="font-medium hover:underline"
                    >
                      {page.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      in {page.space.name}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {new Date(page.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {recentPages.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No recent pages.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
