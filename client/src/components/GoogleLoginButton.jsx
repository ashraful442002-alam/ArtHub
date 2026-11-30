"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function GoogleLoginButton() {
  const [message, setMessage] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleSuccess = async (credentialResponse) => {
    try {
      setMessage("Signing in with Google...");

      const response = await fetch(
        `${API_URL}/api/auth/google`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            credential: credentialResponse.credential,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Google login failed");
      }

      login(data.token, data.user);
      router.replace("/");
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => setMessage("Google login failed.")}
      />

      {message && (
        <p className="text-sm text-gray-600" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
