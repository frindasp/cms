"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Sparkles, Palette, Blocks } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { useTranslation } from "@/components/language-provider";

const DEFAULT_THEMES = [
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
];

const LIQUID_GLASS_THEMES = [
  {
    value: "liquid-glass-light",
    label: "Glass Light",
    description: "Kaca transparan terang",
    icon: Sun,
    iconColor: "text-amber-500",
  },
  {
    value: "liquid-glass-dark",
    label: "Glass Dark",
    description: "Kaca transparan gelap",
    icon: Moon,
    iconColor: "text-indigo-400",
  },
  {
    value: "liquid-glass-system",
    label: "Glass System",
    description: "Kaca transparan otomatis",
    icon: Monitor,
    iconColor: "text-emerald-400",
  },
];

const NEO_BRUTALISM_THEMES = [
  {
    value: "neo-brutalism-light",
    label: "Brutalism Light",
    description: "Garis tegas & kontras tinggi",
    icon: Sun,
    iconColor: "text-amber-500",
  },
  {
    value: "neo-brutalism-dark",
    label: "Brutalism Dark",
    description: "Mode gelap tegas & tajam",
    icon: Moon,
    iconColor: "text-indigo-400",
  },
  {
    value: "neo-brutalism-system",
    label: "Brutalism System",
    description: "Brutalisme mengikuti sistem",
    icon: Monitor,
    iconColor: "text-emerald-400",
  },
];

export default function AdminThemeSettingsPage() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Palette className="h-7 w-7 text-primary" />
          {t.settings.themeTitle}
        </h2>
      </div>

      <Card className="w-full flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>{t.settings.themeTitle}</CardTitle>
          <CardDescription>
            {t.settings.themeSubtitle}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t.settings.defaultGroup}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DEFAULT_THEMES.map((opt) => {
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
          </div>

          <div className="space-y-3 pt-4 border-t">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              Liquid Glass
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {LIQUID_GLASS_THEMES.map((opt) => {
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
          </div>

          <div className="space-y-3 pt-4 border-t">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Blocks className="h-3.5 w-3.5 text-amber-500" />
              Neo-Brutalism
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {NEO_BRUTALISM_THEMES.map((opt) => {
                const Icon = opt.icon;
                const isActive = theme === opt.value;
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    variant="outline"
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      "h-auto flex flex-col items-center justify-center p-6 rounded-xl border-2 gap-2 text-center transition-all",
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
