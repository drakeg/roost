"use server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeSmtp, smtpKey, encryptSmtpPassword } from "@/lib/smtp-settings";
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

export async function saveSmtpTransport(formData) {
  await requireAdmin();
  let values;
  try {
    values = normalizeSmtp(Object.fromEntries(formData));
    const existing = await prisma.smtpTransport.findUnique({ where: { id: "installation" } });
    const password = String(formData.get("password") ?? "");
    if (password.length > 1024) throw new Error("Password too long.");
    const passwordCipher = !values.username ? null : password
      ? encryptSmtpPassword(password, smtpKey())
      : existing?.username === values.username && existing?.host === values.host && existing?.port === values.port && existing?.mode === values.mode ? existing.passwordCipher : null;
    if (values.username && !passwordCipher) throw new Error("Enter the SMTP password.");
    if (passwordCipher) smtpKey();
    values.passwordCipher = passwordCipher;
  } catch { redirect("/admin/email?error=smtp"); }
  await prisma.smtpTransport.upsert({ where: { id: "installation" }, create: { id: "installation", ...values }, update: values });
  revalidatePath("/admin/email");
  redirect("/admin/email?transportSaved=1");
}

export async function restoreDeploymentTransport() {
  await requireAdmin();
  await prisma.smtpTransport.deleteMany({ where: { id: "installation" } });
  revalidatePath("/admin/email");
  redirect("/admin/email?transportSaved=1");
}
