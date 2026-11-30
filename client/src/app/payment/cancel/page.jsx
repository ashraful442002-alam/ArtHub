"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl font-bold text-amber-700">
            !
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Checkout Cancelled
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            No payment was taken. You can go back to the artwork and try again
            whenever you are ready.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/artworks"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              Browse Artworks
            </Link>

            <Link
              href="/dashboard/purchases"
              className="rounded-lg border border-slate-200 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              My Purchases
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
