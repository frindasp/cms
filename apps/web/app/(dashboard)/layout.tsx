import { AppSidebar } from "@/components/app-sidebar";
import { DashboardShell } from "@/components/dashboard-shell";
import { AdminPanelTitle, LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@workspace/ui/components/sidebar";
import { Separator } from "@workspace/ui/components/separator";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const isAdmin = (session?.user as any)?.role?.toUpperCase?.() === "ADMIN";

  if (!session || !isAdmin) {
    redirect("/login");
  }

  return (
    <SidebarProvider className="h-dvh max-h-dvh overflow-hidden">
      <AppSidebar />
      <SidebarInset className="page-glow h-dvh max-h-dvh flex flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex items-center gap-2 font-medium">
              <AdminPanelTitle />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </header>
        <main className="flex-1 min-h-0 overflow-hidden p-2 sm:p-4 md:p-6 flex flex-col">
          <DashboardShell>{children}</DashboardShell>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
