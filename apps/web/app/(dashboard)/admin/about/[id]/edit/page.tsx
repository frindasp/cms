import { prisma } from "@workspace/database";
import { notFound } from "next/navigation";
import { AboutForm } from "../../about-form";

export default async function EditAboutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const about = await prisma.about.findUnique({ where: { id } });
  if (!about) notFound();

  return (
    <AboutForm
      item={{ ...about, createdAt: about.createdAt.toISOString(), updatedAt: about.updatedAt.toISOString() }}
    />
  );
}
