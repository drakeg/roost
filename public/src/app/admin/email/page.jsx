import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveMailIdentity } from "./actions";

export const dynamic = "force-dynamic";
export default async function EmailPage({ searchParams }) {
  await requireAdmin();
  const [identity, params] = await Promise.all([
    prisma.mailIdentity.findUnique({ where: { id: "installation" } }), searchParams,
  ]);
  const transportConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT);
  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/admin" className="text-sm font-semibold">Back to administration</Link>
      <h1 className="mt-5 text-3xl font-bold">Email identity</h1>
      <p className="mt-2 text-slate-600">Set the sender and reply-to for customer notifications. Use an address authorized by your mail provider.</p>
      <p className="mt-3 text-sm">SMTP transport: {transportConfigured ? "Configured (delivery not verified)" : "Not configured"}. Transport credentials remain in deployment configuration.</p>
      {params?.saved === "1" && <p role="status" className="mt-4">Email identity saved.</p>}
      {params?.error === "invalid" && <p role="alert" className="mt-4 text-red-700">Check the sender name and addresses.</p>}
      <form action={saveMailIdentity} className="mt-6 space-y-5 rounded-2xl border bg-white p-6">
        <label className="block">Sender name<input name="senderName" maxLength={80} defaultValue={identity?.senderName ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Sender address<input type="email" name="senderAddress" maxLength={254} defaultValue={identity?.senderAddress ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <p className="text-sm text-slate-600">Leave sender address blank to retain the deployment's existing From setting. When an address is set, a blank sender name uses the business name.</p>
        <label className="block">Reply-to address<input type="email" name="replyTo" maxLength={254} defaultValue={identity?.replyTo ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <button className="brand-button rounded-xl px-5 py-3 font-semibold">Save email identity</button>
      </form>
    </section>
  );
}
