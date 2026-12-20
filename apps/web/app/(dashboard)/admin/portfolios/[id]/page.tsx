import { prisma } from "@workspace/database"
import { notFound } from "next/navigation"
import { PortfolioDetailClient } from "./portfolio-detail-client"

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const portfolio = await prisma.portfolio.findUnique({
    where: { id },
    include: {
      experience: {
        select: {
          id: true,
          company: true,
          role: true,
        },
      },
      images: { orderBy: { order: "asc" } },
      tags: true,
    },
  })

  if (!portfolio) notFound()

  return <PortfolioDetailClient portfolio={portfolio} />
}
