"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MyPurchasesPage() {
  const router = useRouter();
  const { user, token, loading: authLoading, isAuthenticated } = useAuth();

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPurchases = async () => {
      if (!token || !isAuthenticated) return;

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/purchases/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch purchases");
        }

        setPurchases(data.purchases || []);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Failed to fetch purchases");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPurchases();

    return () => controller.abort();
  }, [token, isAuthenticated, retryCount]);

  if (authLoading || !isAuthenticated || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="font-medium text-gray-600">Loading...</p>
      </main>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-screen flex-col items-center justify-center bg-white">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="font-medium text-gray-600">
            Loading your purchases...
          </p>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-screen items-center justify-center bg-white p-6">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <p className="text-lg font-semibold text-red-600">
              Something went wrong!
            </p>

            <p className="mt-2 text-sm text-red-500">Error: {error}</p>

            <button
              onClick={() => setRetryCount((prev) => prev + 1)}
              className="mt-5 rounded-lg bg-black px-5 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white px-4 py-12 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gray-400">
              Your Collection
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              My Purchases
            </h1>

            <p className="mt-3 text-base text-gray-500">
              Explore and manage all the artworks you&apos;ve purchased.
            </p>
          </div>

          <div className="mb-10 rounded-2xl border border-gray-200 bg-gray-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Purchases
                </p>

                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {purchases.length}
                </h2>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-gray-200 bg-white">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7 text-gray-800"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.7}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7h8M8 11h8M8 15h5"
                  />
                </svg>
              </div>
            </div>
          </div>

          {purchases.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"
                  />
                </svg>
              </div>

              <h2 className="text-xl font-semibold text-gray-900">
                No purchases yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-gray-500">
                You haven&apos;t purchased any artwork yet. Your purchased
                artworks will appear here.
              </p>

              <Link
                href="/artworks"
                className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
              >
                Browse Artworks
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => (
                <div
                  key={purchase._id}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:border-gray-300 hover:shadow-xl"
                >
                  <div className="relative h-64 w-full overflow-hidden bg-gray-100">
                    {purchase.artwork?.imageURL ? (
                      <Image
                        src={purchase.artwork.imageURL}
                        alt={purchase.artwork.title || "Purchased artwork"}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        Artwork no longer available
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <h2 className="line-clamp-1 text-xl font-bold text-gray-900">
                      {purchase.artwork?.title || "Deleted artwork"}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Artist:{" "}
                      <span className="font-medium text-gray-800">
                        {purchase.artist?.name || "Unknown"}
                      </span>
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Purchase Price
                        </p>

                        <p className="mt-1 text-2xl font-bold text-gray-900">
                          ${Number(purchase.amount || 0).toFixed(2)}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                        {purchase.paymentStatus}
                      </span>
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                        Purchased On
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-600">
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {purchase.artwork?._id && (
                      <Link
                        href={`/artworks/${purchase.artwork._id}`}
                        className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                      >
                        View Artwork →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
