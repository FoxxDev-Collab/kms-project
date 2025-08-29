import { PageForm } from '@/components/spaces/page-form';
import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';
import { notFound } from 'next/navigation';

interface NewPageProps {
  params: {
    id: string;
  };
}

async function getPages(spaceId: string) {
  return prisma.page.findMany({
    where: { spaceId },
    select: { id: true, title: true },
  });
}

export default async function NewPage({ params }: NewPageProps) {
  const session = await auth();
  if (!session?.user) {
    // Or redirect to login page
    notFound();
  }

  const spaceId = params.id;
  const pages = await getPages(spaceId);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Create a new page</h1>
      <PageForm spaceId={spaceId} pages={pages} />
    </div>
  );
}
