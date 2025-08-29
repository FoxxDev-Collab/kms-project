import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  callbackUrl: z.string().optional(),
});

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const session = await auth();
  const sp = await searchParams;
  if (session?.user) {
    redirect(sp.callbackUrl || "/spaces");
  }

  async function loginAction(formData: FormData) {
    "use server";
    const data = schema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
      callbackUrl: formData.get("callbackUrl") || undefined,
    });
    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirectTo: (data.callbackUrl as string) || "/spaces",
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form action={loginAction} className="w-full max-w-sm space-y-5 border rounded-lg p-6 bg-card">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <input type="hidden" name="callbackUrl" defaultValue={sp.callbackUrl || ""} />
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required autoComplete="current-password" />
        </div>
        <Button type="submit" className="w-full">Sign in</Button>
        <p className="text-xs text-muted-foreground">Use admin@example.com / admin123 (or your SEED_ADMIN_PASSWORD).</p>
      </form>
    </div>
  );
}

