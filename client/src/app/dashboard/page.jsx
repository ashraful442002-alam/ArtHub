
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated, token } = useAuth();

  const [artworks, setArtworks] = useState([]);
  const [artworksLoading, setArtworksLoading] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (!user || user.role !== "artist" || !token) return;

    const fetchMyArtworks = async () => {
      try {
        setArtworksLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/artworks/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load artworks");
        }

        setArtworks(data.artworks || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setArtworksLoading(false);
      }
    };

    fetchMyArtworks();
  }, [user, token]);

  const handleDeleteArtwork = async (artworkId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this artwork?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(artworkId);

      const response = await fetch(
        `${API_URL}/api/artworks/${artworkId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete artwork");
      }

      setArtworks((prev) =>
        prev.filter((artwork) => artwork._id !== artworkId)
      );

    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading || !isAuthenticated || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">Loading Dashboard...</p>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-zinc-50 px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold text-zinc-900">
            Welcome, {user.name}!
          </h1>

          <p className="mt-2 text-zinc-500">
            Your ArtHub Dashboard
          </p>

          {user.role === "user" && (
            <section className="mt-8 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-semibold">
                User Dashboard
              </h2>
              <p className="mt-2 text-zinc-600">
                Explore artworks and manage your purchases.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/artworks"
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Explore Artworks
                </Link>

                <Link
                  href="/dashboard/purchases"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  My Purchases
                </Link>
              </div>
            </section>
          )}

          {user.role === "artist" && (
            <section className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    Artist Dashboard
                  </h2>
                  <p className="mt-2 text-zinc-600">
                    Upload and manage your artworks.
                  </p>
                </div>

                <Link
                  href="/dashboard/artworks/create"
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                >
                  + Add Artwork
                </Link>
              </div>

              <div className="mt-8">
                <h2 className="mb-5 text-2xl font-bold text-zinc-900">
                  My Artworks
                </h2>

                {artworksLoading ? (
                  <p className="text-zinc-500">
                    Loading your artworks...
                  </p>
                ) : error ? (
                  <p className="text-red-500">{error}</p>
                ) : artworks.length === 0 ? (
                  <div className="rounded-xl border bg-white p-8 text-center">
                    <p className="text-zinc-600">
                      You haven&apos;t uploaded any artworks yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {artworks.map((artwork) => (
                      <article
                        key={artwork._id}
                        className="overflow-hidden rounded-xl border bg-white shadow-sm"
                      >
                        <div className="relative h-56 w-full">
                          <Image
                            src={artwork.imageURL}
                            alt={artwork.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            unoptimized
                            className="object-cover"
                          />
                        </div>

                        <div className="p-5">
                          <h3 className="text-lg font-semibold text-zinc-900">
                            {artwork.title}
                          </h3>

                          <p className="mt-2 text-sm text-zinc-500">
                            {artwork.category}
                          </p>

                          <p className="mt-3 font-bold text-blue-600">
                            ${Number(artwork.price).toFixed(2)}
                          </p>

                          <div className="mt-4 flex items-center justify-between gap-2">
                            <Link
                              href={`/artworks/${artwork._id}`}
                              className="mt-4 inline-block text-blue-600 hover:underline"
                            >
                              View Artwork →
                            </Link>
                            <Link
                              href={`/dashboard/artworks/${artwork._id}/edit`}
                              className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                            >
                              Edit Artwork
                            </Link>
                            <button
                              onClick={() => handleDeleteArtwork(artwork._id)}
                              disabled={deletingId === artwork._id}
                              className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              {deletingId === artwork._id ? "Deleting..." : "Delete"}
                            </button>

                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {user.role === "admin" && (
            <section className="mt-8 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-semibold">
                Admin Dashboard
              </h2>
              <p className="mt-2 text-zinc-600">
                Manage users, artworks and transactions.
              </p>
            </section>
          )}

          {!["user", "artist", "admin"].includes(user.role) && (
            <p className="mt-8 text-red-600">
              Unknown account role.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
