
"use client";

import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-12">
        {loading ? (
          <p className="text-zinc-500">Loading...</p>
        ) : (
          <div className="text-center">
            <h1 className="text-5xl font-bold text-indigo-600">
              ArtHub
            </h1>

            <p className="mt-3 text-zinc-500">
              Discover. Create. Collect.
            </p>

            {isAuthenticated && (
              <h2 className="mt-8 text-xl font-semibold text-zinc-800">
                Welcome, {user.name}!
              </h2>
            )}
          </div>
        )}
      </main>
    </>
  );
}
