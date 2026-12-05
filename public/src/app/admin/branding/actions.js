"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeBrand } from "@/lib/branding-rules";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveBrand(formData) {
  await requireAdmin();
  let settings;
  try {
    settings = normalizeBrand(Object.fromEntries(formData));
  } catch {
    redirect("/admin/branding?error=invalid");
  }
  await prisma.brandSettings.upsert({
    where: { id: "installation" },
    create: { id: "installation", ...settings },
    update: settings,
  });
  revalidatePath("/", "layout");
  redirect("/admin/branding?saved=1");
}
