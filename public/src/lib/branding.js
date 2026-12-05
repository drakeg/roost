import { prisma } from "@/lib/prisma";
import { DEFAULT_BRAND } from "./branding-rules.js";

export async function getBrand() {
  const settings = await prisma.brandSettings.findUnique({ where: { id: "installation" } });
  return settings ?? DEFAULT_BRAND;
}
