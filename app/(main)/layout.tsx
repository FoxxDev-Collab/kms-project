import TopbarServer from "@/components/topbar-server";
import { SidebarWrapper } from '@/components/sidebar-wrapper';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {/* Server-rendered topbar that reflects session state */}
      <TopbarServer />
      <div className="flex">
        <SidebarWrapper />
        <main className="flex-1 p-6">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
