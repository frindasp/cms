"use client"

import type { ReactNode } from "react"
import {
  differenceInCalendarMonths,
  endOfMonth,
  format,
  formatDistanceToNow,
  isSameMonth,
  isValid,
  parseISO,
} from "date-fns"
import { enUS, id as idLocale } from "date-fns/locale"
import { ArrowRight } from "lucide-react"
import { Calendar } from "@workspace/ui/components/calendar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useTranslation } from "@/components/language-provider"

const tint =
  "bg-transparent p-0 [&_button]:!border-0 [&_button]:!shadow-none [&_[data-range-middle=true]]:bg-glow/15 [&_[data-selected-single=true]]:bg-glow [&_[data-selected-single=true]]:text-glow-foreground [&_[data-range-start=true]]:bg-glow [&_[data-range-start=true]]:text-glow-foreground [&_[data-range-end=true]]:bg-glow [&_[data-range-end=true]]:text-glow-foreground [&_td]:after:hidden [&_td[data-selected=true]]:bg-transparent"

interface CalendarTooltipProps {
  from: Date
  /** Makes it a range. */
  to?: Date
  title: string
  detail: string
  children: ReactNode
}

function CalendarTooltip({ from, to, title, detail, children }: CalendarTooltipProps) {
  const { lang } = useTranslation()
  const shared = {
    locale: lang === "id" ? idLocale : enUS,
    hideNavigation: true,
    showOutsideDays: false,
    className: tint,
  }

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip disableHoverableContent>
        <TooltipTrigger asChild>
          <span className="cursor-help decoration-dotted underline-offset-4 hover:underline">{children}</span>
        </TooltipTrigger>
        {/* Beside the text, where it can shift up or down to stay on a short screen.
            Radix repeats the content for screen readers; the label replaces that copy of the calendar. */}
        <TooltipContent
          aria-label={`${title}, ${detail}`}
          side="right"
          sideOffset={8}
          collisionPadding={12}
          className="z-[10000] block max-w-none overflow-hidden rounded-2xl border bg-popover p-0 text-popover-foreground shadow-2xl [&>span:has(svg)]:hidden"
        >
          <div className="border-b bg-[radial-gradient(90%_100%_at_50%_0,color-mix(in_oklab,var(--glow)_22%,transparent),transparent)] px-4 py-3 text-center">
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
          </div>
          <div inert className="flex items-center gap-3 p-4">
            {!to ? (
              <Calendar {...shared} mode="single" selected={from} month={from} />
            ) : isSameMonth(from, to) ? (
              <Calendar {...shared} mode="range" selected={{ from, to }} month={from} />
            ) : (
              <>
                <Calendar {...shared} mode="range" selected={{ from, to }} month={from} className={`${tint} self-start`} />
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground max-sm:hidden" />
                <Calendar {...shared} mode="range" selected={{ from, to }} month={to} className={`${tint} self-start max-sm:hidden`} />
              </>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/** Shows the calendar of a date on hover. */
export function DateHover({ date, children }: { date?: Date | string | number | null; children: ReactNode }) {
  const { lang } = useTranslation()
  const locale = lang === "id" ? idLocale : enUS
  const value = date == null ? null : new Date(date)
  if (!value || !isValid(value)) return children

  return (
    <CalendarTooltip
      from={value}
      title={format(value, "EEEE, d MMMM yyyy", { locale })}
      detail={`${format(value, "HH:mm")} · ${formatDistanceToNow(value, { addSuffix: true, locale })}`}
    >
      {children}
    </CalendarTooltip>
  )
}

/** Shows a "YYYY-MM" period as a range on hover. Without an end date it runs until today. */
export function PeriodHover({
  startDate,
  endDate,
  children,
}: {
  startDate?: string
  endDate?: string | null
  children: ReactNode
}) {
  const { lang } = useTranslation()
  const isId = lang === "id"
  const locale = isId ? idLocale : enUS
  const from = parseISO(startDate ?? "")
  const to = endDate ? endOfMonth(parseISO(endDate)) : new Date()
  if (!isValid(from) || !isValid(to) || to < from) return children

  const months = differenceInCalendarMonths(to, from)
  const length = isId ? `${months} bulan` : `${months} month${months === 1 ? "" : "s"}`
  const ongoing = isId ? "masih berlangsung" : "ongoing"

  return (
    <CalendarTooltip
      from={from}
      to={to}
      title={`${format(from, "MMMM yyyy", { locale })} – ${format(to, "MMMM yyyy", { locale })}`}
      detail={endDate ? length : `${length} · ${ongoing}`}
    >
      {children}
    </CalendarTooltip>
  )
}
