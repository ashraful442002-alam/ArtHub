
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Image as ImageIcon,
  FileText,
  DollarSign,
  Tag,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Palette,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export default function CreateArtworkPage() {
  const router = useRouter();
  const { user, token, loading, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imageURL: "",
    price: "",
    category: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Please login again.");
      return;
    }

    if (
      formData.price.trim() === "" ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      setError("Please enter a valid price.");
      return;
    }

    try {
      setSubmitting(true);

      const API_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      const response = await fetch(`${API_URL}/api/artworks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create artwork");
      }

      setSuccess("Artwork created successfully!");

      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
        <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-bold text-zinc-900">
            Login Required
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Please login to create your artwork.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Login Now
          </Link>
        </div>
      </main>
    );
  }

  if (user.role !== "artist") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
        <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h2 className="mt-4 text-xl font-bold text-zinc-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Only artists can create artworks.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block text-blue-600 hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 hover:border-zinc-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-zinc-700";

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-3xl">

          {/* Back Navigation */}
          <Link
            href="/dashboard"
            className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          {/* Main Card */}
          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">

            {/* Header */}
            <div className="border-b border-zinc-100 bg-gradient-to-r from-blue-50/80 to-white px-6 py-8 sm:px-9">
              <div className="flex items-start gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Palette size={25} />
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                      Create New Artwork
                    </h1>
                    <Sparkles className="hidden h-5 w-5 text-blue-500 sm:block" />
                  </div>

                  <p className="text-sm leading-6 text-zinc-500">
                    Share your creativity with the ArtHub community.
                    Showcase your artwork and connect with art lovers.
                  </p>
                </div>

              </div>
            </div>

            {/* Form */}
            <div className="px-6 py-8 sm:px-9">

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Artwork Title */}
                <div>
                  <label className={labelClass}>
                    Artwork Title <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Give your artwork a beautiful name"
                    required
                    minLength={2}
                    maxLength={150}
                    className={inputClass}
                  />

                  <p className="mt-1.5 text-xs text-zinc-400">
                    Maximum 150 characters.
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className={labelClass}>
                    Description <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Tell the story behind your artwork..."
                      required
                      maxLength={2000}
                      rows={5}
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <p className="mt-1.5 text-right text-xs text-zinc-400">
                    {formData.description.length}/2000 characters
                  </p>
                </div>

                {/* Image URL */}
                <div>
                  <label className={labelClass}>
                    Artwork Image URL <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <ImageIcon
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <input
                      type="url"
                      name="imageURL"
                      value={formData.imageURL}
                      onChange={handleChange}
                      placeholder="https://example.com/image.jpg"
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>

                  {/* Image Preview */}
                  {formData.imageURL && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <p className="mb-2 text-xs font-semibold text-zinc-500">
                        IMAGE PREVIEW
                      </p>

                      <img
                        src={formData.imageURL}
                        alt="Artwork preview"
                        className="max-h-64 w-full rounded-lg object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        onLoad={(e) => {
                          e.currentTarget.style.display = "block";
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Price and Category */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* Price */}
                  <div>
                    <label className={labelClass}>
                      Price ($) <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <DollarSign
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                      />

                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        required
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label className={labelClass}>
                      Category <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <Tag
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                      />

                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        className={`${inputClass} cursor-pointer appearance-none pl-11`}
                      >
                        <option value="">Select category</option>
                        <option value="Nature">Nature</option>
                        <option value="Portrait">Portrait</option>
                        <option value="Abstract">Abstract</option>
                        <option value="Digital Art">Digital Art</option>
                        <option value="Photography">Photography</option>
                        <option value="Traditional Art">Traditional Art</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                </div>

                {/* Error Message */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {/* Success Message */}
                {success && (
                  <div
                    role="status"
                    className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
                  >
                    <CheckCircle2 size={19} />
                    {success}
                  </div>
                )}

                {/* Submit Button */}
                <div className="border-t border-zinc-100 pt-6">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Creating Artwork...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Create Artwork
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-xs text-zinc-400">
                    By creating artwork, you share your creativity
                    with the ArtHub community.
                  </p>
                </div>

              </form>
            </div>
          </div>

        </div>
      </main>
    </>
  );
}
