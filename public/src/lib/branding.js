import { prisma } from "@/lib/prisma";
import { DEFAULT_BRAND } from "./branding-rules.js";
import { cache } from "react";

export const getBrand = cache(async () => {
  const settings = await prisma.brandSettings.findUnique({ where: { id: "installation" } });
  return settings ?? DEFAULT_BRAND;
});
