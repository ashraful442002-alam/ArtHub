
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ArtworkDetailsPage() {
  const { id } = useParams();

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchArtwork = async () => {
      try {
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

        const response = await fetch(`${API_URL}/api/artworks/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load artwork");
        }

        setArtwork(data.artwork);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArtwork();
  }, [id]);

  if (loading) {
    return <p className="p-8 text-center">Loading artwork...</p>;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">{error}</p>
        <Link href="/artworks" className="mt-4 inline-block text-blue-600">
          Back to Artworks
        </Link>
      </div>
    );
  }

  if (!artwork) {
    return <p className="p-8 text-center">Artwork not found.</p>;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/artworks"
          className="mb-6 inline-block text-blue-600 hover:underline"
        >
          ← Back to Artworks
        </Link>

        <div className="grid grid-cols-1 gap-10 rounded-xl bg-white p-6 shadow-md md:grid-cols-2">
          <div>
            <img
              src={artwork.imageURL}
              alt={artwork.title}
              className="h-[400px] w-full rounded-lg object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-medium uppercase text-blue-600">
              {artwork.category}
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              {artwork.title}
            </h1>

            <p className="mt-4 leading-7 text-gray-600">
              {artwork.description}
            </p>

            <p className="mt-6 text-2xl font-bold text-blue-600">
              ${artwork.price}
            </p>

            <div className="mt-6 border-t pt-5">
              <p className="text-gray-700">
                Artist: <strong>{artwork.artistName}</strong>
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Published: {new Date(artwork.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
