"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Sparkles, Palette } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

const THEME_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Tampilan terang klasik",
    icon: Sun,
    iconColor: "text-amber-500",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Tampilan gelap nyaman di mata",
    icon: Moon,
    iconColor: "text-indigo-400",
  },
  {
    value: "system",
    label: "System",
    description: "Mengikuti tema sistem",
    icon: Monitor,
    iconColor: "text-emerald-400",
  },
  {
    value: "liquid-glass",
    label: "Liquid Glass",
    description: "Efek kaca transparan modern",
    icon: Sparkles,
    iconColor: "text-sky-400",
  },
];

export default function AdminThemeSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-8rem)] space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Palette className="h-7 w-7 text-primary" />
          Theme Settings
        </h2>
      </div>

      <Card className="w-full flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>Tema Tampilan</CardTitle>
          <CardDescription>
            Sesuaikan skema tema warna dan tampilan CMS.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = theme === opt.value;
              return (
                <Button
                  key={opt.value}
                  type="button"
                  variant="outline"
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    "h-auto flex flex-col items-center justify-center p-6 rounded-2xl border-2 gap-2 text-center transition-all",
                    isActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:bg-muted"
                  )}
                >
                  <Icon className={cn("h-7 w-7", opt.iconColor)} />
                  <span className="text-sm font-bold">{opt.label}</span>
                  <span className="text-xs text-muted-foreground font-normal">
                    {opt.description}
                  </span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
