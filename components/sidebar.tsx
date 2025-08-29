"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FolderKanban, LayoutGrid, Settings, MessageSquare } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageTree } from './page-tree';
import { Page, Space } from '@prisma/client';

export type PageWithChildren = Page & {
  children: PageWithChildren[];
};

type SpaceWithPages = Space & {
  pages: PageWithChildren[];
};

interface SidebarProps {
  spaces: SpaceWithPages[];
}

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/forums", label: "Forums", icon: MessageSquare },
  { href: "/admin", label: "Admin", icon: Settings },
];

export function Sidebar({ spaces }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="h-[calc(100vh-56px)] w-64 border-r bg-muted/20">
      <ScrollArea className="h-full">
        <div className="p-2">
          <div className="h-10 flex items-center px-2 font-medium">Navigation</div>
          <nav className="space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname?.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <Separator />
        <div className="p-2">
          <div className="h-10 flex items-center px-2 font-medium">Spaces</div>
          <Accordion type="multiple" className="w-full space-y-1">
            {spaces.map((space) => (
              <AccordionItem value={space.id} key={space.id} className="border-none">
                <AccordionTrigger className={cn("flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted hover:no-underline", {
                  'bg-primary/10 text-primary': pathname?.startsWith(`/spaces/${space.id}`)
                })}>
                  <div className="flex items-center gap-2">
                      <FolderKanban className="h-4 w-4" />
                      <span>{space.name}</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="pl-4 pt-1">
                  <PageTree pages={space.pages} spaceId={space.id} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ScrollArea>
    </aside>
  );
}
