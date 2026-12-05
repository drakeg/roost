import { prisma } from "@/lib/prisma";
import { DEFAULT_BRAND } from "./branding-rules.js";

export async function getBrand() {
  const settings = await prisma.brandSettings.findUnique({ where: { id: "installation" }, select: { name: true, tagline: true, primary: true, logoVersion: true, faviconVersion: true } });
  return settings ?? DEFAULT_BRAND;
}
