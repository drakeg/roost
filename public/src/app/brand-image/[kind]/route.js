import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { kind } = await params;
  if (kind !== "logo" && kind !== "favicon") return new Response(null, { status: 404 });
  const row = await prisma.brandSettings.findUnique({
    where: { id: "installation" },
    select: { [kind]: true },
  });
  if (!row?.[kind]) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(row[kind], { headers: {
    "Content-Type": "image/png",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "no-store",
  } });
}
