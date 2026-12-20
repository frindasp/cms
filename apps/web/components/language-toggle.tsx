"use client";

import { Globe } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { useTranslation } from "@/components/language-provider";

export function LanguageToggle() {
  const { lang, setLang } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 h-8 px-2.5 text-xs font-semibold uppercase">
          <Globe className="h-3.5 w-3.5" />
          <span>{lang}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[8rem]">
        <DropdownMenuItem onClick={() => setLang("id")} className="cursor-pointer justify-between">
          <span>Bahasa Indonesia</span>
          {lang === "id" && <span className="h-2 w-2 rounded-full bg-primary" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLang("en")} className="cursor-pointer justify-between">
          <span>English (US)</span>
          {lang === "en" && <span className="h-2 w-2 rounded-full bg-primary" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminPanelTitle() {
  const { t } = useTranslation();
  return <>{t.header.adminPanel}</>;
}
