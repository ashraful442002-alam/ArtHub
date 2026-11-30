"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function LoadingState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <p className="font-medium text-slate-500">Loading payment status...</p>
    </main>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { token, isAuthenticated } = useAuth();

  const [purchaseCount, setPurchaseCount] = useState(0);
  const [checking, setChecking] = useState(true);
  const sessionId = searchParams.get("session_id");
  const shouldVerify = Boolean(token && isAuthenticated);

  useEffect(() => {
    if (!shouldVerify) return;

    let attempts = 0;

    const verifyPurchase = async () => {
      try {
        const response = await fetch(`${API_URL}/api/purchases/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) return;

        const data = await response.json();
        setPurchaseCount((data.purchases || []).length);
      } catch {
        return;
      }
    };

    verifyPurchase();

    const interval = window.setInterval(() => {
      attempts += 1;
      verifyPurchase();

      if (attempts >= 3) {
        window.clearInterval(interval);
        setChecking(false);
      }
    }, 2000);

    return () => window.clearInterval(interval);
  }, [token, isAuthenticated, shouldVerify]);

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
            ✓
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Payment Received
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Thank you for your purchase. We are confirming your payment and
            adding the artwork to your collection.
          </p>

          {checking && shouldVerify ? (
            <p className="mt-6 text-sm font-medium text-indigo-600">
              Confirming your purchase...
            </p>
          ) : (
            <p className="mt-6 text-sm font-medium text-slate-600">
              {purchaseCount > 0
                ? `${purchaseCount} artwork(s) confirmed in your collection.`
                : "Your purchase will appear in your collection shortly."}
            </p>
          )}

          {sessionId && (
            <p className="mt-4 break-all text-xs text-slate-400">
              Checkout session: {sessionId}
            </p>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/purchases"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              View My Purchases
            </Link>

            <Link
              href="/artworks"
              className="rounded-lg border border-slate-200 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
