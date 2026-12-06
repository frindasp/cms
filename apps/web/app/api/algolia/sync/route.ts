import { NextResponse } from "next/server";
import { algoliasearch } from "algoliasearch";
import { auth } from "@/auth";
import { prisma } from "@workspace/database";

const INDEX_NAME = "portfolio_search";

export async function POST() {
  try {
    const session = await auth();
    const isAdmin = (session?.user as { role?: string } | undefined)?.role?.toUpperCase() === "ADMIN";
    if (!session?.user || !isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const appId = process.env.ALGOLIA_APP_ID || "";
    const apiKey = process.env.ALGOLIA_ADMIN_API_KEY || "";
    if (!appId || !apiKey) {
      return NextResponse.json(
        { message: "ALGOLIA_APP_ID atau ALGOLIA_ADMIN_API_KEY belum dikonfigurasi di .env CMS" },
        { status: 500 }
      );
    }

    const algoliaClient = algoliasearch(appId, apiKey);

    const portfolios = await prisma.portfolio.findMany({
      include: {
        tags: true,
        experience: true,
        images: {
          where: { isLogo: true },
          take: 1,
        },
      },
    });

    const experiences = await prisma.experience.findMany({
      include: {
        skills: true,
      },
    });

    const records: Record<string, unknown>[] = [];

    portfolios.forEach((p) => {
      records.push({
        objectID: `portfolio-${p.id}`,
        id: p.id,
        type: "portfolio",
        title: p.title,
        description: p.description,
        tags: p.tags.map((t) => t.name),
        company: p.experience?.company || "",
        role: p.experience?.role || "",
        image: p.images[0]?.url || "",
        url: `/portfolio/${p.id}`,
        isProtected: false,
      });
    });

    experiences.forEach((e) => {
      records.push({
        objectID: `experience-${e.id}`,
        id: e.id,
        type: "experience",
        title: `${e.role} at ${e.company}`,
        description: Array.isArray(e.description) ? e.description.join(" ") : "",
        tags: e.skills.map((s) => s.name),
        company: e.company,
        role: e.role,
        url: `/experience/${e.id}`,
        isProtected: false,
      });
    });

    const appRoutes = [
      { id: "home", title: "Home", description: "Halaman utama portfolio", url: "/", isProtected: false },
      { id: "about", title: "About", description: "Tentang saya dan pengalaman kerja", url: "/about", isProtected: false },
      { id: "experience", title: "Experience", description: "Daftar pengalaman kerja", url: "/experience", isProtected: false },
      { id: "portfolio", title: "Portfolio", description: "Daftar proyek dan karya", url: "/portfolio", isProtected: false },
      { id: "contact", title: "Contact", description: "Hubungi saya", url: "/contact", isProtected: false },
      { id: "login", title: "Login", description: "Masuk ke akun Anda", url: "/login", isProtected: false },
      { id: "dashboard", title: "Dashboard", description: "Dashboard pengguna", url: "/dashboard", isProtected: true },
      { id: "dashboard-settings-password", title: "Password Settings", description: "Ubah atau buat password akun", url: "/dashboard/settings/password", isProtected: true },
      { id: "dashboard-settings-avatar", title: "Avatar Settings", description: "Ubah foto profil akun", url: "/dashboard/settings/avatar", isProtected: true },
      { id: "dashboard-messages", title: "Messages", description: "Pesan dan percakapan", url: "/dashboard/messages", isProtected: true },
    ];

    appRoutes.forEach((r) => {
      records.push({
        objectID: `route-${r.id}`,
        id: r.id,
        type: "route",
        title: r.title,
        description: r.description,
        url: r.url,
        isProtected: r.isProtected,
      });
    });

    await algoliaClient.setSettings({
      indexName: INDEX_NAME,
      indexSettings: {
        attributesForFaceting: ["filterOnly(isProtected)"],
      },
    });

    await algoliaClient.saveObjects({
      indexName: INDEX_NAME,
      objects: records,
    });

    return NextResponse.json({ success: true, count: records.length });
  } catch (error) {
    console.error("CMS Algolia sync error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Algolia sync failed" },
      { status: 500 }
    );
  }
}
