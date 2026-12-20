"use client";

import * as React from "react";
import { Moon, Sun, Monitor, Sparkles, Blocks } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@workspace/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { useTranslation } from "@/components/language-provider";

const THEME_GROUPS = [
  {
    label: "Default",
    items: [
      { value: "light", label: "Light", icon: Sun },
      { value: "dark", label: "Dark", icon: Moon },
      { value: "system", label: "System", icon: Monitor },
    ],
  },
  {
    label: "Liquid Glass",
    items: [
      { value: "liquid-glass-light", label: "Glass Light", icon: Sparkles },
      { value: "liquid-glass-dark", label: "Glass Dark", icon: Sparkles },
      { value: "liquid-glass-system", label: "Glass System", icon: Monitor },
    ],
  },
  {
    label: "Neo-Brutalism",
    items: [
      { value: "neo-brutalism-light", label: "Brutalism Light", icon: Blocks },
      { value: "neo-brutalism-dark", label: "Brutalism Dark", icon: Blocks },
      { value: "neo-brutalism-system", label: "Brutalism System", icon: Monitor },
    ],
  },
];

export function ThemeToggle() {
  const { t } = useTranslation();
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 rounded-full border-2 bg-background/80 shadow-lg backdrop-blur-md transition-all hover:scale-110 active:scale-95"
          >
            <Sun className="h-[1.5rem] w-[1.5rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.5rem] w-[1.5rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">{t.settings.toggleTheme}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="mb-2 min-w-[12rem] rounded-xl border-2 bg-popover/95 backdrop-blur-md"
        >
          {THEME_GROUPS.map((group, groupIdx) => (
            <React.Fragment key={group.label}>
              {groupIdx > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </DropdownMenuLabel>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.value}
                    onClick={() => setTheme(item.value)}
                    className="flex items-center gap-2 cursor-pointer rounded-lg px-3 py-2 transition-colors hover:bg-muted"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {theme === item.value && (
                      <div className="ml-auto h-2 w-2 rounded-full bg-primary" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
