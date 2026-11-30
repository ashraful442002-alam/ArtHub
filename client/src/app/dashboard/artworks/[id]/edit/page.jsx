"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function EditArtworkPage() {
  const { id } = useParams();
  const router = useRouter();

  const { user, token, loading, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imageURL: "",
    price: "",
    category: "",
  });

  // Store original artwork data
  const [originalData, setOriginalData] = useState(null);

  const [fetching, setFetching] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canEdit = Boolean(id && token && user);

  // Input styles
  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm text-gray-800 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  // Fetch existing artwork
  useEffect(() => {
    if (loading || !canEdit) return;

    const fetchArtwork = async () => {
      try {
        setFetching(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/artworks/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load artwork"
          );
        }

        const artwork = data.artwork;

        const initialData = {
          title: artwork.title || "",
          description: artwork.description || "",
          imageURL: artwork.imageURL || "",
          price: String(artwork.price ?? ""),
          category: artwork.category || "",
        };

        setFormData(initialData);
        setOriginalData(initialData);

      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };

    fetchArtwork();
  }, [id, token, user, loading, canEdit]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear previous messages when editing
    setError("");
    setSuccess("");
  };

  // Find changed fields
  const getChangedFields = () => {
    if (!originalData) return {};

    const updatedData = {};

    Object.keys(formData).forEach((key) => {
      if (formData[key] !== originalData[key]) {
        updatedData[key] = formData[key];
      }
    });

    return updatedData;
  };

  // Update artwork - Partial Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Please login again.");
      return;
    }

    if (!originalData) {
      setError("Original artwork data not found.");
      return;
    }

    // Get only modified fields
    const updatedData = getChangedFields();

    // Check if anything changed
    if (Object.keys(updatedData).length === 0) {
      setError(
        "No changes detected. Please edit at least one field."
      );
      return;
    }

    // Validate only changed fields

    if (
      updatedData.title !== undefined &&
      updatedData.title.trim().length < 2
    ) {
      setError("Title must be at least 2 characters.");
      return;
    }

    if (
      updatedData.description !== undefined &&
      !updatedData.description.trim()
    ) {
      setError("Description cannot be empty.");
      return;
    }

    if (
      updatedData.imageURL !== undefined &&
      !updatedData.imageURL.trim()
    ) {
      setError("Image URL cannot be empty.");
      return;
    }

    if (
      updatedData.imageURL !== undefined
    ) {
      try {
        const imageUrl = new URL(updatedData.imageURL);

        if (
          !["http:", "https:"].includes(imageUrl.protocol)
        ) {
          setError("Please provide a valid image URL.");
          return;
        }
      } catch {
        setError("Please provide a valid image URL.");
        return;
      }
    }

    if (updatedData.price !== undefined) {
      if (
        updatedData.price.trim() === "" ||
        !Number.isFinite(Number(updatedData.price)) ||
        Number(updatedData.price) < 0
      ) {
        setError("Please provide a valid price.");
        return;
      }

      updatedData.price = Number(updatedData.price);
    }

    if (
      updatedData.category !== undefined &&
      !updatedData.category.trim()
    ) {
      setError("Please select a valid category.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/api/artworks/${id}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          // Send only changed fields
          body: JSON.stringify(updatedData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update artwork"
        );
      }

      // Update original data after successful request
      const newOriginalData = {
        ...originalData,
        ...Object.fromEntries(
          Object.entries(updatedData).map(([key, value]) => [
            key,
            String(value),
          ])
        ),
      };

      setOriginalData(newOriginalData);
      setFormData(newOriginalData);

      setSuccess("Artwork updated successfully!");

      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading || (fetching && canEdit)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="text-sm font-medium text-gray-600">
            Loading artwork...
          </p>
        </div>
      </div>
    );
  }

  // Authentication check
  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <p className="rounded-xl bg-white p-6 text-center text-gray-600 shadow-sm">
          Please login first.
        </p>
      </div>
    );
  }

  // Artist role check
  if (user.role !== "artist") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <p className="rounded-xl bg-white p-6 text-center text-gray-600 shadow-sm">
          Only artists can edit artwork.
        </p>
      </div>
    );
  }

  // Main UI
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">

          {/* Main Card */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_8px_40px_rgba(0,0,0,0.05)]">

            {/* Card Header */}
            <div className="border-b border-gray-100 bg-gradient-to-r from-blue-50/80 to-white px-6 py-7 sm:px-9 sm:py-8">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.862 4.487l1.687-1.688a2.1 2.1 0 013 2.97l-11.5 11.5a4 4 0 01-1.69 1.02l-3.5 1 1-3.5a4 4 0 011.02-1.69l9.983-9.612z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 7.5l-3-3"
                  />
                </svg>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Edit Artwork
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Update only the information you want to change.
                Other information will remain unchanged.
              </p>
            </div>

            {/* Form Body */}
            <div className="px-6 py-7 sm:px-9 sm:py-9">

              {/* Error Message */}
              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">

                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v4m0 4h.01M10.3 3.86L2.5 17.36A2 2 0 004.2 20.4h15.6a2 2 0 001.7-3.04L13.7 3.86a2 2 0 00-3.4 0z"
                    />
                  </svg>

                  <p className="text-sm font-medium text-red-700">
                    {error}
                  </p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4">

                  <svg
                    className="h-5 w-5 shrink-0 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>

                  <p className="text-sm font-medium text-green-700">
                    {success}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Artwork Title */}
                <div>
                  <label
                    htmlFor="title"
                    className={labelClass}
                  >
                    Artwork Title
                  </label>

                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={150}
                    placeholder="Enter artwork title"
                    className={inputClass}
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="description"
                    className={labelClass}
                  >
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={2000}
                    rows={5}
                    placeholder="Tell us about your artwork..."
                    className={`${inputClass} resize-none`}
                  />

                  <p className="mt-2 text-right text-xs text-gray-400">
                    {formData.description.length}/2000 characters
                  </p>
                </div>

                {/* Image URL */}
                <div>
                  <label
                    htmlFor="imageURL"
                    className={labelClass}
                  >
                    Image URL
                  </label>

                  <input
                    id="imageURL"
                    type="url"
                    name="imageURL"
                    value={formData.imageURL}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Provide a valid image URL for your artwork.
                  </p>
                </div>

                {/* Price and Category */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* Price */}
                  <div>
                    <label
                      htmlFor="price"
                      className={labelClass}
                    >
                      Price ($)
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
                        $
                      </span>

                      <input
                        id="price"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label
                      htmlFor="category"
                      className={labelClass}
                    >
                      Category
                    </label>

                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="">
                        Select Category
                      </option>

                      <option value="Nature">Nature</option>
                      <option value="Portrait">Portrait</option>
                      <option value="Abstract">Abstract</option>
                      <option value="Photography">Photography</option>
                      <option value="Digital Art">Digital Art</option>
                      <option value="Traditional Art">
                        Traditional Art
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">

                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
                  >
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    disabled={submitting || !Object.keys(getChangedFields()).length}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <svg
                          className="h-5 w-5 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />

                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"
                          />
                        </svg>

                        Updating...
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>

                        Save Changes
                      </>
                    )}
                  </button>

                </div>

                {/* Changed Fields Information */}
                {Object.keys(getChangedFields()).length > 0 && (
                  <p className="text-center text-xs text-blue-600">
                    {Object.keys(getChangedFields()).length} field(s)
                    modified. Only changed information will be updated.
                  </p>
                )}

              </form>
            </div>
          </div>

          {/* Bottom Note */}
          <p className="mt-5 text-center text-xs text-gray-400">
            You only need to edit the information you want to change.
          </p>

        </div>
      </main>
    </>
  );
}
