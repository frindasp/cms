"use client"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"

interface CompanyLogoProps {
  image: { url: string; isLogo?: boolean }
  alt: string
  /** Gives the height. */
  className: string
}

/** Always square: a logo fits inside whole, on white in every theme, and shows its own ratio on hover; a photo is cropped. */
export function CompanyLogo({ image, alt, className }: CompanyLogoProps) {
  const square = (
    <img
      src={image.url}
      alt={alt}
      className={cn("aspect-square rounded-md border border-border", image.isLogo ? "bg-white object-contain p-1" : "object-cover", className)}
    />
  )
  if (!image.isLogo) return square

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip disableHoverableContent>
        <TooltipTrigger asChild>{square}</TooltipTrigger>
        <TooltipContent
          aria-label={alt}
          side="right"
          sideOffset={8}
          collisionPadding={12}
          className="max-w-none rounded-2xl border bg-white p-4 shadow-2xl [&>span:has(svg)]:hidden"
        >
          <img src={image.url} alt="" className="max-h-24 max-w-[min(20rem,70vw)] object-contain" />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
