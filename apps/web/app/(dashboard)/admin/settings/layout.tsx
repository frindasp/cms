"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Palette } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { cn } from "@workspace/ui/lib/utils";
import { useTranslation } from "@/components/language-provider";

export default function AdminSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const pathname = usePathname();

  const SETTINGS_TABS = [
    { href: "/admin/settings", label: t.settings.profileAvatar, icon: User },
    { href: "/admin/settings/theme", label: t.settings.theme, icon: Palette },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-8rem)] overflow-hidden">
      <Card className="w-full md:w-64 shrink-0 h-auto md:h-full">
        <CardContent className="p-2 flex flex-row md:flex-col gap-1 overflow-x-auto">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Button
                key={tab.href}
                asChild
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "justify-start w-auto md:w-full rounded-lg",
                  isActive && "font-semibold"
                )}
              >
                <Link href={tab.href}>
                  <Icon className="mr-2 h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              </Button>
            );
          })}
        </CardContent>
      </Card>
      <div className="flex-1 min-w-0 h-full overflow-y-auto">{children}</div>
    </div>
  );
}
