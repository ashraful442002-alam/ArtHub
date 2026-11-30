"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ArtworkDetailsPage() {
  const router = useRouter();
  const { user, token } = useAuth();

  const [isPurchased, setIsPurchased] = useState(false);
  const [checkingPurchase, setCheckingPurchase] = useState(true);
  const [purchaseStatusError, setPurchaseStatusError] = useState("");
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState("");

  const { id } = useParams();
  const shouldCheckPurchase = Boolean(user && token && id);

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchArtwork = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/artworks/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load artwork");
        }

        setArtwork(data.artwork);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchArtwork();
  }, [id]);


  useEffect(() => {
    const controller = new AbortController();

    const checkPurchaseStatus = async () => {
      if (!shouldCheckPurchase) return;

      try {
        setPurchaseStatusError("");

        const response = await fetch(`${API_URL}/api/purchases/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to check purchase status");
        }

        const alreadyPurchased = (data.purchases || []).some(
          (purchase) => purchase.artwork?._id === id
        );

        setIsPurchased(alreadyPurchased);
      } catch (err) {
        if (err.name === "AbortError") return;

        setPurchaseStatusError(
          err.message || "Unable to check purchase status"
        );
      } finally {
        if (!controller.signal.aborted) {
          setCheckingPurchase(false);
        }
      }
    };

    checkPurchaseStatus();

    return () => controller.abort();
  }, [user, token, id, shouldCheckPurchase]);

  const handleBuyNow = async () => {
    if (!user || !token || !id) {
      router.push("/login");
      return;
    }

    setPurchaseError("");
    setPurchasing(true);

    try {
      const purchaseResponse = await fetch(`${API_URL}/api/purchases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ artworkId: id }),
      });

      const purchaseData = await purchaseResponse.json();

      if (!purchaseResponse.ok) {
        throw new Error(purchaseData.message || "Unable to start purchase");
      }

      const checkoutResponse = await fetch(
        `${API_URL}/api/stripe/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ artworkId: id }),
        }
      );

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok) {
        throw new Error(checkoutData.message || "Unable to start checkout");
      }

      if (!checkoutData.checkoutUrl) {
        throw new Error("Checkout URL was not returned");
      }

      window.location.assign(checkoutData.checkoutUrl);
    } catch (err) {
      setPurchaseError(err.message || "Something went wrong");
      setPurchasing(false);
    }
  };

  const isOwnArtwork =
    Boolean(user && artwork && user.id === artwork.artist);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Loading artwork...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error}</p>
        <Link
          href="/artworks"
          className="rounded-lg bg-black px-5 py-2 text-white"
        >
          Back to Gallery
        </Link>
      </main>
    );
  }

  if (!artwork) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Artwork Not Found</h2>
        <Link href="/artworks" className="text-blue-600 hover:underline">
          Back to Gallery
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <Link
          href="/artworks"
          className="mb-8 inline-flex items-center gap-2 text-gray-600 hover:text-black"
        >
          ← Back to Gallery
        </Link>

        {/* Artwork Details */}
        <div className="grid grid-cols-1 gap-10 rounded-2xl bg-white p-5 shadow-md md:grid-cols-2 md:p-8">

          {/* Artwork Image */}
          <div className="relative h-[350px] w-full overflow-hidden rounded-xl sm:h-[450px]">
            <Image
              src={artwork.imageURL}
              alt={artwork.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized
              className="object-cover"
            />
          </div>

          {/* Artwork Information */}
          <div className="flex flex-col justify-center">

            {/* Category */}
            <span className="mb-4 w-fit rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
              {artwork.category}
            </span>

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              {artwork.title}
            </h1>

            {/* Description */}
            <div className="mt-5">
              <h2 className="mb-2 text-lg font-semibold text-gray-800">
                About This Artwork
              </h2>

              <p className="leading-8 text-gray-600">
                {artwork.description}
              </p>
            </div>

            {/* Price */}
            <div className="mt-7">
              <p className="text-sm text-gray-500">Artwork Price</p>

              <p className="mt-1 text-3xl font-bold text-blue-600">
                ${Number(artwork.price).toFixed(2)}
              </p>
            </div>

            {/* Artist Information */}
            <div className="mt-7 border-t border-gray-200 pt-5">
              <h2 className="mb-3 text-lg font-semibold text-gray-800">
                Artist Information
              </h2>

              <p className="text-gray-700">
                Artist: <strong>{artwork.artistName}</strong>
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Published:{" "}
                {new Date(artwork.createdAt).toLocaleDateString()}
              </p>
            </div>

            {/* Purchase Button */}
            {purchaseStatusError && (
              <p className="mt-6 text-sm text-red-600">
                {purchaseStatusError}
              </p>
            )}

            {purchaseError && (
              <p
                className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
                role="alert"
              >
                {purchaseError}
              </p>
            )}

            {checkingPurchase && shouldCheckPurchase ? (
              <button
                type="button"
                disabled
                className="mt-8 w-full rounded-lg bg-gray-400 px-6 py-3 font-semibold text-white"
              >
                Checking Purchase Status...
              </button>
            ) : isPurchased ? (
              <button
                type="button"
                disabled
                className="mt-8 w-full cursor-not-allowed rounded-lg bg-green-600 px-6 py-3 font-semibold text-white"
              >
                Already Purchased
              </button>
            ) : isOwnArtwork ? (
              <button
                type="button"
                disabled
                className="mt-8 w-full cursor-not-allowed rounded-lg bg-gray-400 px-6 py-3 font-semibold text-white"
              >
                This is your artwork
              </button>
            ) : !user ? (
              <Link
                href="/login"
                className="mt-8 block w-full rounded-lg bg-blue-600 px-6 py-3 text-center font-semibold text-white hover:bg-blue-700"
              >
                Login to Purchase
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={purchasing}
                className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {purchasing ? "Redirecting to Checkout..." : "Buy Now"}
              </button>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}
