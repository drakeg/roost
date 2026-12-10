import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/auth/actions";
import { getBrand } from "@/lib/branding";
import { brandForeground } from "@/lib/branding-rules";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const brand = await getBrand();
  return { title: brand.name, description: brand.tagline, ...(brand.faviconVersion ? { icons: { icon: `/brand-image/favicon?v=${brand.faviconVersion}` } } : {}) };
}

export default async function RootLayout({ children }) {
  const [user, brand] = await Promise.all([getCurrentUser(), getBrand()]);

  return (
    <html lang="en">
      <body style={{ "--brand-primary": brand.primary, "--brand-foreground": brandForeground(brand.primary) }} className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
            <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tight">
              {brand.logoVersion && <img src={`/brand-image/logo?v=${brand.logoVersion}`} alt="" className="h-10 max-w-32 object-contain" />}
              {brand.name}
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
              <Link href="/search" className="hover:text-slate-950">
                Explore
              </Link>
              {user ? (
                <>
                  <Link href="/wishlist" className="hover:text-slate-950">
                    Wishlist
                  </Link>
                  <Link href="/trips" className="hover:text-slate-950">
                    Trips
                  </Link>
                  <Link href="/my-listings" className="hover:text-slate-950">
                    My listings
                  </Link>
                  <Link href="/host/reservations" className="hover:text-slate-950">
                    Reservations
                  </Link>
                  <Link
                    href="/new-listing"
                    className="rounded-full brand-button px-4 py-2"
                  >
                    Host a stay
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link href="/admin" className="hover:text-slate-950">
                      Admin
                    </Link>
                  ) : null}
                  <Link href="/account" className="hover:text-slate-950">
                    Account
                  </Link>
                  <span className="text-slate-400">@{user.username}</span>
                  <form action={logout}>
                    <button className="hover:text-slate-950">Sign out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="hover:text-slate-950">
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full brand-button px-4 py-2"
                  >
                    Create account
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-slate-500">
            {brand.name}{brand.tagline ? ` · ${brand.tagline}` : ""}
          </div>
        </footer>
      </body>
    </html>
  );
}
