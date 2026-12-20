import { prisma } from "@workspace/database";
import { notFound } from "next/navigation";
import { AboutDetail } from "./about-detail";

export default async function AboutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const about = await prisma.about.findUnique({ where: { id } });
  if (!about) notFound();

  return (
    <AboutDetail
      item={{ ...about, createdAt: about.createdAt.toISOString(), updatedAt: about.updatedAt.toISOString() }}
    />
  );
}
