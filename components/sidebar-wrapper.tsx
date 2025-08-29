import { prisma } from '@/lib/db';
import { Sidebar, PageWithChildren } from './sidebar';
import { Page } from '@prisma/client';

const buildPageTree = (pages: Page[]): PageWithChildren[] => {
  const pageMap = new Map<string, PageWithChildren>();
  const rootPages: PageWithChildren[] = [];

  pages.forEach((page) => {
    pageMap.set(page.id, { ...page, children: [] });
  });

  pages.forEach((page) => {
    const pageNode = pageMap.get(page.id)!;
    if (page.parentId && pageMap.has(page.parentId)) {
      const parentNode = pageMap.get(page.parentId)!;
      parentNode.children.push(pageNode);
    } else {
      rootPages.push(pageNode);
    }
  });

  // Sort root pages and their children alphabetically by title
  const sort = (pageList: PageWithChildren[]) => {
    pageList.sort((a, b) => a.title.localeCompare(b.title));
    pageList.forEach((page) => sort(page.children));
  };

  sort(rootPages);

  return rootPages;
};

export async function SidebarWrapper() {
  const spaces = await prisma.space.findMany({
    include: {
      pages: true, // Fetch all pages, sorting is handled in buildPageTree
    },
    orderBy: {
      name: 'asc',
    },
  });

  const spacesWithPageTree = spaces.map((space) => ({
    ...space,
    pages: buildPageTree(space.pages),
  }));

  return <Sidebar spaces={spacesWithPageTree} />;
}
