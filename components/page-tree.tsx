'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { File } from 'lucide-react';
import { PageWithChildren } from './sidebar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface PageTreeProps {
  pages: PageWithChildren[];
  spaceId: string;
  level?: number;
}

export function PageTree({ pages, spaceId, level = 0 }: PageTreeProps) {
  const pathname = usePathname();

  if (!pages || pages.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1" style={{ paddingLeft: level > 0 ? '1rem' : '0' }}>
      {pages.map((page) => {
        const pagePath = `/spaces/${spaceId}/${page.slug}`;
        const active = pathname === pagePath;

        if (page.children && page.children.length > 0) {
          return (
            <Accordion type="single" collapsible key={page.id} className="w-full">
              <AccordionItem value={page.id} className="border-none">
                <AccordionTrigger
                  className={cn(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted hover:no-underline',
                    {
                      'bg-primary/10 text-primary': pathname?.startsWith(pagePath),
                    }
                  )}
                >
                  <Link href={pagePath} className="flex items-center gap-2">
                    <File className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{page.title}</span>
                  </Link>
                </AccordionTrigger>
                <AccordionContent className="pt-1">
                  <PageTree pages={page.children} spaceId={spaceId} level={level + 1} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          );
        }

        return (
          <Link
            key={page.id}
            href={pagePath}
            className={cn(
              'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
              active ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
            )}
          >
            <File className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{page.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
