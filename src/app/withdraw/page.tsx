"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export default function WithdrawPage() {
  const [amount, setAmount] = useState("");
  const [recipientCode, setRecipientCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(
    () => Number(amount) > 0 && recipientCode.trim().length > 2,
    [amount, recipientCode]
  );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setMessage("");

    try {
      const userRaw = localStorage.getItem("susu_user");
      if (!userRaw) {
        setMessage("Please login first");
        setLoading(false);
        return;
      }
      const user = JSON.parse(userRaw) as { id: string };
      const walletRes = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/wallet/balance?userId=${user.id}`
      );
      const walletJson = (await walletRes.json()) as {
        success: boolean;
        wallet?: { id: string };
        message?: string;
      };
      if (!walletJson.success || !walletJson.wallet?.id) {
        setMessage(walletJson.message || "Wallet not found");
        setLoading(false);
        return;
      }

      const reference = `WDL-${Date.now()}`;
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/transactions/withdraw`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletId: walletJson.wallet.id,
            amount: Number(amount),
            recipientCode,
            reference
          })
        }
      );
      const data = (await response.json()) as { success: boolean; message?: string };
      setMessage(data.success ? "Withdrawal initiated successfully" : data.message || "Failed");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Withdrawal failed");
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
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Withdraw</h1>
          <Link href="/dashboard" className="text-sm text-[#d4af37]">
            Back
          </Link>
        </div>
        <div className="grid gap-3">
          <input
            required
            value={recipientCode}
            onChange={(e) => setRecipientCode(e.target.value)}
            placeholder="Paystack recipient code"
            className="rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-[#a8d5ba]"
          />
          <input
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (GHS)"
            type="number"
            min={1}
            step="0.01"
            className="rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-[#a8d5ba]"
          />
        </div>
        {message ? <p className="mt-3 text-sm text-zinc-700">{message}</p> : null}
        <button
          disabled={!canSubmit || loading}
          className="mt-6 w-full rounded-xl bg-[#2d3436] px-4 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit Withdrawal"}
        </button>
      </form>
    </div>
  );
}
