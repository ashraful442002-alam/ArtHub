"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  return (
    <nav className="w-full border-b border-zinc-200 bg-white px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-indigo-600">
          ArtHub
        </Link>

        <div className="flex items-center gap-4">
          {!loading && isAuthenticated && (
            <>
              <div className="flex items-center gap-3">
                {user.photoURL && (
                  <Image
                    src={user.photoURL}
                    alt="Profile"
                    width={40}
                    height={40}
                    unoptimized
                    className="h-10 w-10 rounded-full object-cover"
                  />
                )}

                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {user.name}
                  </p>
                  <p className="text-xs capitalize text-zinc-500">
                    {user.role}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Logout
              </button>
            </>
          )}

          {!loading && !isAuthenticated && (
            <Link
              href="/login"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
