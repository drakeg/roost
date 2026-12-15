import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveMailIdentity, saveSmtpTransport, restoreDeploymentTransport } from "./actions";

export const dynamic = "force-dynamic";
export default async function EmailPage({ searchParams }) {
  await requireAdmin();
  const [identity, transport, params] = await Promise.all([
    prisma.mailIdentity.findUnique({ where: { id: "installation" } }),
    prisma.smtpTransport.findUnique({ where: { id: "installation" }, select: { host: true, port: true, mode: true, username: true } }), searchParams,
  ]);
  const transportConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT);
  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/admin" className="text-sm font-semibold">Back to administration</Link>
      <h1 className="mt-5 text-3xl font-bold">Email identity</h1>
      <p className="mt-2 text-slate-600">Set the sender and reply-to for customer notifications. Use an address authorized by your mail provider.</p>
      <p className="mt-3 text-sm">SMTP transport: {transport ? "Database override (delivery not verified)" : transportConfigured ? "Configured (delivery not verified)" : "Not configured"}. Database transport overrides deployment configuration when saved.</p>
      {params?.saved === "1" && <p role="status" className="mt-4">Email identity saved.</p>}
      {params?.error === "invalid" && <p role="alert" className="mt-4 text-red-700">Check the sender name and addresses.</p>}
      <form action={saveMailIdentity} className="mt-6 space-y-5 rounded-2xl border bg-white p-6">
        <label className="block">Sender name<input name="senderName" maxLength={80} defaultValue={identity?.senderName ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Sender address<input type="email" name="senderAddress" maxLength={254} defaultValue={identity?.senderAddress ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <p className="text-sm text-slate-600">Leave sender address blank to retain the deployment's existing From setting. When an address is set, a blank sender name uses the business name.</p>
        <label className="block">Reply-to address<input type="email" name="replyTo" maxLength={254} defaultValue={identity?.replyTo ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <button className="brand-button rounded-xl px-5 py-3 font-semibold">Save email identity</button>
      </form>
      <h2 className="mt-10 text-2xl font-bold">SMTP transport</h2>
      <p className="mt-2 text-sm text-slate-600">Use a trusted SMTP server. TLS certificates are verified. Authenticated SMTP requires the deployment encryption key. Leaving the password blank retains it only when the server and username are unchanged.</p>
      {params?.transportSaved === "1" && <p role="status">Transport settings saved.</p>}
      {params?.error === "smtp" && <p role="alert" className="text-red-700">Check SMTP settings, password and encryption key.</p>}
      <form action={saveSmtpTransport} className="mt-4 space-y-4 rounded-2xl border bg-white p-6">
        <label className="block">SMTP hostname<input name="host" required defaultValue={transport?.host ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Port<input name="port" type="number" min={1} max={65535} required defaultValue={transport?.port ?? 587} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Encryption<select name="mode" defaultValue={transport?.mode ?? "starttls"} className="mt-1 block w-full rounded-lg border p-3"><option value="starttls">Required STARTTLS</option><option value="tls">Implicit TLS</option></select></label>
        <label className="block">Username<input name="username" autoComplete="off" defaultValue={transport?.username ?? ""} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Password<input name="password" type="password" autoComplete="new-password" className="mt-1 block w-full rounded-lg border p-3" /></label>
        <button className="brand-button rounded-xl px-5 py-3 font-semibold">Save SMTP settings</button>
      </form>
      {transport && <form action={restoreDeploymentTransport} className="mt-4"><button className="rounded-xl border px-4 py-2">Remove override and restore deployment SMTP</button></form>}
    </section>
  );
}
