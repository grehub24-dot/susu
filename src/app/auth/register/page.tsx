"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName, phoneNumber, pin })
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.message || "Registration failed");
        setLoading(false);
        return;
      }
      router.push("/auth/login");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <h1 className="text-2xl font-semibold">Register</h1>
        <p className="mt-1 text-sm text-zinc-600">Create your Susu account</p>
        <div className="mt-6 grid gap-3">
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-[#a8d5ba]"
          />
          <input
            required
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Phone Number"
            className="rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-[#a8d5ba]"
          />
          <input
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="PIN (4-6 digits)"
            type="password"
            className="rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-[#a8d5ba]"
          />
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <button
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-[#2d3436] px-4 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
        <p className="mt-4 text-sm">
          Already registered?{" "}
          <Link href="/auth/login" className="text-[#d4af37]">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
