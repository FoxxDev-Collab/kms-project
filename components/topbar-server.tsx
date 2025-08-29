import Link from "next/link";
import { Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import UserMenu from "@/components/user-menu";
import { auth } from "@/lib/auth";

export default async function TopbarServer() {
  const session = await auth();
  const hasUser = !!session?.user;
  return (
    <header className="flex items-center justify-between h-14 border-b px-4 bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-3">
        <Shield className="h-5 w-5" />
        <Link href="/spaces" className="font-semibold tracking-tight">
          KMS Secure Docs
        </Link>
      </div>

      <div className="flex-1 max-w-xl px-4">
        <div className="relative">
          <Input placeholder="Search (Ctrl+/)" className="pl-3 pr-3" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        {hasUser ? (
          <UserMenu />
        ) : (
          <Button variant="outline" size="sm" asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
