
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

        const response = await fetch(`${API_URL}/api/artworks`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load artworks");
        }

        setArtworks(data.artworks || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArtworks();
  }, []);

  if (loading) {
    return <p className="p-8 text-center">Loading artworks...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-red-500">{error}</p>;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Explore Artworks
        </h1>

        <p className="mb-8 text-gray-600">
          Discover beautiful artworks from talented artists.
        </p>

        {artworks.length === 0 ? (
          <p className="text-gray-600">No artworks found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {artworks.map((artwork) => (
              <article
                key={artwork._id}
                className="overflow-hidden rounded-xl bg-white shadow-md"
              >
                <img
                  src={artwork.imageURL}
                  alt={artwork.title}
                  className="h-64 w-full object-cover"
                />

                <div className="p-5">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {artwork.title}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    By {artwork.artistName}
                  </p>

                  <p className="mt-3 font-bold text-blue-600">
                    ${artwork.price}
                  </p>

                  <Link
                    href={`/artworks/${artwork._id}`}
                    className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
