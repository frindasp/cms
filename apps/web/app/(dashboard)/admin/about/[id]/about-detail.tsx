"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Separator } from "@workspace/ui/components/separator";
import { DateHover } from "@/components/date-hover";
import { useTranslation } from "@/components/language-provider";
import { splitLanguages } from "@/lib/bilingual";
import { AboutDialog, type AboutItem } from "../about-dialog";

export function AboutDetail({ item }: { item: AboutItem }) {
  const { lang, t } = useTranslation();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const content = splitLanguages(item.content);
  const date = (value: string) => (
    <DateHover date={value}>
      {/* The server runs in UTC, so without a fixed zone it would render another time than the browser. */}
      <span suppressHydrationWarning>
        {new Date(value).toLocaleString(lang === "id" ? "id-ID" : "en-US", { timeZone: "Asia/Jakarta" })}
      </span>
    </DateHover>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/about" aria-label={t.about.title}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold tracking-tight">{item.email}</h1>
          <p className="text-sm text-muted-foreground">{item.location}</p>
        </div>
        <Badge variant={item.isActive ? "default" : "secondary"}>
          {item.isActive ? t.about.active : t.about.inactive}
        </Badge>
        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
          <Pencil className="mr-1.5 h-3.5 w-3.5" />
          {t.common.edit}
        </Button>
      </div>

      <Separator />

      <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
        <div>
          <dt className="text-muted-foreground">{t.about.createdAt}</dt>
          <dd className="mt-0.5">{date(item.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t.about.updatedAt}</dt>
          <dd className="mt-0.5">{date(item.updatedAt)}</dd>
        </div>
      </dl>

      <div className="grid gap-4 lg:grid-cols-2">
        {([["id", t.about.contentId], ["en", t.about.contentEn]] as const).map(([key, title]) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              {content[key] ? (
                <div
                  lang={key}
                  className="space-y-3 text-sm leading-relaxed [&_a]:underline [&_ol]:ml-4 [&_ol]:list-decimal [&_ul]:ml-4 [&_ul]:list-disc"
                  dangerouslySetInnerHTML={{ __html: content[key] }}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{t.about.contentIdEmpty}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {isEditing && (
        <AboutDialog item={item} onClose={() => setIsEditing(false)} onSaved={() => router.refresh()} />
      )}
    </div>
  );
}
