"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search, filter and sorting states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalArtworks, setTotalArtworks] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchArtworks = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(currentPage),
          limit: "12",
          search: searchTerm.trim(),
          category: selectedCategory,
          sort: sortOrder,
        });

        const response = await fetch(
          `${API_URL}/api/artworks?${params.toString()}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load artworks");
        }

        setArtworks(data.artworks || []);
        setTotalPages(data.totalPages || 1);
        setTotalArtworks(data.totalArtworks || 0);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Something went wrong");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchArtworks();

    return () => controller.abort();
  }, [
    currentPage,
    searchTerm,
    selectedCategory,
    sortOrder,
    retryCount,
  ]);

  // Reset pagination when filters change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium text-gray-600">
          Loading artworks...
        </p>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => setRetryCount((prev) => prev + 1)}
          className="rounded-lg bg-black px-5 py-2 text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Artworks
          </h1>

          <p className="mt-2 text-gray-600">
            Discover beautiful artworks created by talented artists.
          </p>
        </div>

        {/* Search, Filter and Sorting */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white text-gray-600 p-5 shadow-sm md:grid-cols-3">

          {/* Search */}
          <input
            type="text"
            placeholder="Search artwork by title..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
          />

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
          >
            <option value="All">All Categories</option>
            <option value="Nature">Nature</option>
            <option value="Portrait">Portrait</option>
            <option value="Abstract">Abstract</option>
            <option value="Photography">Photography</option>
            <option value="Digital Art">Digital Art</option>
            <option value="Traditional Art">Traditional Art</option>
            <option value="Other">Other</option>
          </select>

          {/* Price Sorting */}
          <select
            value={sortOrder}
            onChange={handleSortChange}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
          >
            <option value="default">Default Sorting</option>
            <option value="low-to-high">Price: Low to High</option>
            <option value="high-to-low">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>

        {/* Artwork Count */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-gray-600">
            Showing {artworks.length} artworks on this page
          </p>

          <p className="text-sm text-gray-500">
            Total artworks: {totalArtworks}
          </p>
        </div>

        {/* Artwork Grid */}
        {artworks.length === 0 ? (
          <div className="rounded-xl bg-white py-16 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No artworks found
            </h2>

            <p className="mt-2 text-gray-500">
              Try changing your search or category filter.
            </p>

            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setSortOrder("default");
                setCurrentPage(1);
              }}
              className="mt-5 rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {artworks.map((artwork) => (
              <div
                key={artwork._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-56 w-full">
                  <Image
                    src={artwork.imageURL}
                    alt={artwork.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    unoptimized
                    className="object-cover"
                  />
                </div>

                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {artwork.title}
                    </h2>

                    <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      {artwork.category}
                    </span>
                  </div>

                  <p className="mb-3 line-clamp-2 text-sm text-gray-600">
                    {artwork.description}
                  </p>

                  <p className="mb-3 text-sm text-gray-500">
                    Artist: {artwork.artistName}
                  </p>

                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-gray-900">
                      ${Number(artwork.price).toFixed(2)}
                    </p>

                    <Link
                      href={`/artworks/${artwork._id}`}
                      className="rounded-lg bg-black px-4 py-2 text-sm text-white transition hover:bg-gray-800"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.max(prev - 1, 1))
              }
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-300 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="font-medium text-gray-700">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="rounded-lg border border-gray-300 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>

          </div>
        )}

      </div>
    </main>
  );
}
