import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function UserMenu() {
  const session = await auth();
  const user = session?.user;

  async function doSignOut() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  if (!user) {
    return null;
  }

  return (
    <form action={doSignOut}>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground truncate max-w-[14rem]" title={user.email || user.name || "User"}>
          {user.name || user.email || "User"}
        </span>
        <Button variant="outline" size="sm" type="submit">
          Sign out
        </Button>
      </div>
    </form>
  );
}
