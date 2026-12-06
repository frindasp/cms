"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Palette } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

const SETTINGS_TABS = [
  {
    href: "/admin/settings",
    label: "Profile & Avatar",
    icon: User,
  },
  {
    href: "/admin/settings/theme",
    label: "Theme",
    icon: Palette,
  },
];

export default function AdminSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center gap-2 border-b pb-3 overflow-x-auto">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Button
              key={tab.href}
              asChild
              variant={isActive ? "default" : "ghost"}
              size="sm"
              className={cn("rounded-lg", isActive && "font-semibold")}
            >
              <Link href={tab.href}>
                <Icon className="mr-2 h-4 w-4" />
                {tab.label}
              </Link>
            </Button>
          );
        })}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
