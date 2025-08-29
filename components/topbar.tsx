"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Shield } from "lucide-react";

export function Topbar() {
  const { theme, setTheme } = useTheme();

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
          <Input
            placeholder="Search (Ctrl+/)"
            className="pl-3 pr-3"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="#">User</Link>
        </Button>
      </div>
    </header>
  );
}
