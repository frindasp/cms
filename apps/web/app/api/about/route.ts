import { prisma } from "@workspace/database";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const sortBy = searchParams.get("sortBy") === "createdAt" ? "createdAt" : "updatedAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

  const items = await prisma.about.findMany({
    where: search
      ? {
          OR: [
            { email: { contains: search } },
            { location: { contains: search } },
            { content: { contains: search } },
          ],
        }
      : undefined,
    orderBy: { [sortBy]: sortOrder },
  });

  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { content, email, location, isActive } = body as {
    content?: string;
    email?: string;
    location?: string;
    isActive?: boolean;
  };

  if (!email?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Email and content are required" },
      { status: 400 }
    );
  }

  const created = await prisma.about.create({
    data: {
      email: email.trim(),
      location: location?.trim() || "Jakarta, Indonesia",
      content: content.trim(),
      isActive: isActive ?? true,
    },
  });

  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { id, content, email, location, isActive } = body as {
    id?: string;
    content?: string;
    email?: string;
    location?: string;
    isActive?: boolean;
  };

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  const updated = await prisma.about.update({
    where: { id },
    data: {
      ...(email !== undefined ? { email: email.trim() } : {}),
      ...(location !== undefined ? { location: location.trim() } : {}),
      ...(content !== undefined ? { content: content.trim() } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  await prisma.about.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
