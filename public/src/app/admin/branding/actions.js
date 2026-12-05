"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readBrandImage } from "@/lib/brand-images";
import { normalizeBrand } from "@/lib/branding-rules";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveBrand(formData) {
  await requireAdmin();
  let settings;
  try {
    settings = normalizeBrand(Object.fromEntries(formData));
    for (const kind of ["logo", "favicon"]) {
      const image = await readBrandImage(formData.get(kind), kind);
      if (image) {
        settings[kind] = image.bytes;
        settings[kind + "Version"] = image.version;
      } else if (formData.get("remove-" + kind) === "on") {
        settings[kind] = null;
        settings[kind + "Version"] = null;
      }
    }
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
