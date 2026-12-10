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
      {params?.error === "invalid" && <p role="alert" className="mt-4 text-red-700">Check the name, tagline, color and PNG image requirements.</p>}
      <form action={saveBrand} className="mt-6 space-y-5 rounded-2xl border bg-white p-6">
        <label className="block">Business name<input required name="name" maxLength={80} defaultValue={brand.name} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Tagline<input name="tagline" maxLength={160} defaultValue={brand.tagline} className="mt-1 block w-full rounded-lg border p-3" /></label>
        <label className="block">Primary color<input type="color" name="primary" defaultValue={brand.primary} className="ml-3 h-10 w-20" /></label>
        {["logo", "favicon"].map(kind => (
          <fieldset key={kind} className="rounded-lg border p-4">
            <legend className="font-semibold capitalize">{kind}</legend>
            {brand[kind + "Version"] && <img src={`/brand-image/${kind}?v=${brand[kind + "Version"]}`} alt={`Current ${kind}`} className="mb-3 h-12 max-w-full object-contain" />}
            <label className="block">Upload PNG<input type="file" name={kind} accept="image/png" className="mt-2 block w-full" /></label>
            <p className="mt-2 text-sm text-slate-600">Up to 256 KB. {kind === "favicon" ? "Square, up to 512 × 512 pixels." : "Up to 2048 × 2048 pixels."}</p>
            {brand[kind + "Version"] && <label className="mt-3 block"><input type="checkbox" name={`remove-${kind}`} /> Remove current image (unless replacing)</label>}
          </fieldset>
        ))}
        <button className="brand-button rounded-xl px-5 py-3 font-semibold">Save branding</button>
      </form>
    </section>
  );
}
