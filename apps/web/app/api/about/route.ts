import { prisma } from "@workspace/database";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

interface AboutBody {
  id?: string;
  content?: string;
  contentIndonesian?: string | null;
  cvEnglish?: string | null;
  cvIndonesian?: string | null;
  email?: string;
  location?: string;
  isActive?: boolean;
}

/** The columns that may be empty. One left out of the body stays as it is. */
const optionalColumns = ({ contentIndonesian, cvEnglish, cvIndonesian }: AboutBody) => ({
  contentIndonesian: contentIndonesian === undefined ? undefined : contentIndonesian?.trim() || null,
  cvEnglish: cvEnglish === undefined ? undefined : cvEnglish || null,
  cvIndonesian: cvIndonesian === undefined ? undefined : cvIndonesian || null,
});

// The portfolio links to the CV, so no other kind of URL, such as javascript:, may get in.
const hasBadCv = ({ cvEnglish, cvIndonesian }: AboutBody) =>
  [cvEnglish, cvIndonesian].some((url) => url && !/^https:\/\/\S{1,480}$/.test(url));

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
            { contentIndonesian: { contains: search } },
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

  const body = (await req.json()) as AboutBody;
  const { content, email, location, isActive } = body;
  if (hasBadCv(body)) return NextResponse.json({ error: "Invalid CV URL" }, { status: 400 });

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
      ...optionalColumns(body),
      isActive: isActive ?? true,
    },
  });

  return NextResponse.json(created, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as AboutBody;
  const { id, content, email, location, isActive } = body;
  if (hasBadCv(body)) return NextResponse.json({ error: "Invalid CV URL" }, { status: 400 });

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  const updated = await prisma.about.update({
    where: { id },
    data: {
      ...(email !== undefined ? { email: email.trim() } : {}),
      ...(location !== undefined ? { location: location.trim() } : {}),
      ...(content !== undefined ? { content: content.trim() } : {}),
      ...optionalColumns(body),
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
