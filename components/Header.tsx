import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { logout } from "@/lib/auth-actions";
import Link from "next/link";
import NavLinks from "./NavLinks";

export const WARD_NAME = "Lagos Ikeja Ward";

export default async function Header() {
  // The current date changes per request, so wait for a real request first.
  await connection();
  const session = await auth();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="no-print bg-brand text-brand-contrast">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-xl font-semibold">{WARD_NAME}</p>
          <p className="text-sm text-blue-100">{today}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <NavLinks />
          {session ? (
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md border border-white px-3 py-2 text-sm font-semibold text-white hover:bg-white/15"
              >
                Sign out
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="rounded-md border border-white px-3 py-2 text-sm font-semibold text-white hover:bg-white/15"
            >
              Leader login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}