"use client";

import {
  LayoutDashboard,
  Contact,
  Mail,
  User,
  LogOut,
  Settings,
  ChevronRight,
  Send,
  MessageSquare,
  Shield,
  FileText,
  Briefcase,
  Zap,
  FolderOpen,
  Database,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@workspace/ui/components/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";

import { APP_ROUTES } from "@/lib/constants";
import { useTranslation } from "@/components/language-provider";

export function AppSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { t } = useTranslation();

  const items = [
    { title: t.sidebar.dashboard, key: "dashboard", url: APP_ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
    { title: t.sidebar.chat, key: "chat", url: APP_ROUTES.ADMIN.CHAT, icon: MessageSquare },
    { title: t.sidebar.resend, key: "resend", url: APP_ROUTES.ADMIN.RESEND.EMAILS, icon: Mail },
    { title: t.sidebar.users, key: "users", url: APP_ROUTES.ADMIN.USERS, icon: User },
    { title: t.sidebar.roles, key: "roles", url: APP_ROUTES.ADMIN.ROLES, icon: Shield },
    { title: t.sidebar.verificationTokens, key: "tokens", url: APP_ROUTES.ADMIN.VERIFICATION_TOKENS, icon: Shield },
    { title: t.sidebar.userActivity, key: "activity", url: APP_ROUTES.ADMIN.ACTIVITY, icon: LayoutDashboard },
  ];

  const portfolioItems = [
    { title: t.sidebar.about, url: APP_ROUTES.ADMIN.ABOUT, icon: FileText },
    { title: t.sidebar.experiences, url: APP_ROUTES.ADMIN.EXPERIENCES, icon: Briefcase },
    { title: t.sidebar.portfolio, url: APP_ROUTES.ADMIN.PORTFOLIOS, icon: FolderOpen },
  ];

  const contentGroups = [
    { label: t.sidebar.portfolioContent, items: portfolioItems },
    { label: t.sidebar.supportingData, items: [{ title: t.sidebar.skills, url: APP_ROUTES.ADMIN.SKILLS, icon: Zap }] },
  ];

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="border-b px-6 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Link href="/admin" aria-label="taufaniafrinda" className="flex items-center gap-2 font-bold text-xl">
          <img src="/icon.svg" alt="" className="h-8 w-8 shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">taufaniafrinda</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t.sidebar.menu}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      item.key === "resend"
                        ? pathname.startsWith("/admin/resend")
                        : pathname === item.url
                    }
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {contentGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname.startsWith(item.url)}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup>
          <SidebarGroupLabel>{t.sidebar.databaseManagement}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <Collapsible asChild className="group/collapsible" defaultOpen={pathname.startsWith("/admin/backup")}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={t.sidebar.backupData}>
                      <Database className="h-4 w-4" />
                      <span>{t.sidebar.backupData}</span>
                      <ChevronDown className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton asChild isActive={pathname === APP_ROUTES.ADMIN.BACKUP.INDEX}>
                          <Link href={APP_ROUTES.ADMIN.BACKUP.INDEX}>
                            <span>{t.sidebar.backupList}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton asChild isActive={pathname === APP_ROUTES.ADMIN.BACKUP.CREATE}>
                          <Link href={APP_ROUTES.ADMIN.BACKUP.CREATE}>
                            <span>{t.sidebar.backupCreate}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium overflow-hidden">
                {session?.user?.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "Avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  session?.user?.name?.[0] || "U"
                )}
              </div>
              <div className="flex flex-col items-start text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="font-semibold truncate w-32">
                  {session?.user?.name}
                </span>
                <span className="text-xs text-muted-foreground truncate w-32">
                  {session?.user?.email}
                </span>
              </div>
              <ChevronRight className="ml-auto h-4 w-4 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64" align="end" forceMount>
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-3 px-2 py-2 text-left text-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium overflow-hidden">
                  {session?.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Avatar"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    session?.user?.name?.[0] || "U"
                  )}
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold">
                      {session?.user?.name || "User"}
                    </span>
                    {(session?.user as { role?: string } | undefined)?.role && (
                      <span className="inline-flex items-center rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                        {(session?.user as { role?: string }).role}
                      </span>
                    )}
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {session?.user?.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin/settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              onSelect={() =>
                signOut({
                  callbackUrl: `/login?callbackUrl=${encodeURIComponent(pathname || "/admin")}`,
                })
              }
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t.sidebar.logout}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
