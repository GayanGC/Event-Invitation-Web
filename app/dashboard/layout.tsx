import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        plan: (session.user as { plan?: string }).plan ?? "free",
        role: (session.user as { role?: string }).role ?? "USER",
      }}
    >
      {children}
    </DashboardShell>
  );
}
