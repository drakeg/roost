import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getBrand } from "@/lib/branding";
import { saveBrand } from "./actions";

export const dynamic = "force-dynamic";

export default async function BrandingPage({ searchParams }) {
  await requireAdmin();
  const [brand, params] = await Promise.all([getBrand(), searchParams]);
  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/admin" className="text-sm font-semibold">← Back to admin</Link>
      <h1 className="mt-5 text-3xl font-bold">Branding &amp; appearance</h1>
      <p className="mt-2 text-slate-600">Set the identity of this installation. Changes apply to all visitors.</p>
      {params?.saved === "1" && <p role="status" className="mt-4">Branding saved.</p>}
      {params?.error === "invalid" && <p role="alert" className="mt-4 text-red-700">Check the name, tagline and color.</p>}
      <form action={saveBrand} className="mt-6 space-y-5 rounded-2xl border bg-white p-6">
        <label className="block">Business name<input required name="name" maxLength={80} defaultValue={brand.name} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Tagline<input name="tagline" maxLength={160} defaultValue={brand.tagline} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Primary color<input type="color" name="primary" defaultValue={brand.primary} className="ml-3 h-10 w-20" /></label>
        <button className="brand-button rounded-xl px-5 py-3 font-semibold">Save branding</button>
      </form>
    </section>
  );
}
