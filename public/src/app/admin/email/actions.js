"use server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeMailIdentity } from "@/lib/mail-identity";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function saveMailIdentity(formData) {
  await requireAdmin();
  let values;
  try { values = normalizeMailIdentity(Object.fromEntries(formData)); }
  catch { redirect("/admin/email?error=invalid"); }
  await prisma.mailIdentity.upsert({
    where: { id: "installation" },
    create: { id: "installation", ...values },
    update: values,
  });
  revalidatePath("/admin/email");
  redirect("/admin/email?saved=1");
}
