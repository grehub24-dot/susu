"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Tx = {
  id: string;
  reference: string;
  amount: number;
  type: "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";
  status: "PENDING" | "SUCCESS" | "FAILED";
  created_at: string;
};

export default function TransactionsPage() {
  const [rows, setRows] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const userRaw = localStorage.getItem("susu_user");
        if (!userRaw) {
          setRows([]);
          return;
        }
        const user = JSON.parse(userRaw) as { id: string };
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/transactions/history?userId=${user.id}`
        );
        const data = (await response.json()) as { success: boolean; data?: Tx[] };
        setRows(data.data ?? []);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Transactions</h1>
          <Link href="/dashboard" className="text-sm text-[#d4af37]">
            Back
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-zinc-500">
                <th className="py-3">Date</th>
                <th className="py-3">Reference</th>
                <th className="py-3">Type</th>
                <th className="py-3">Amount</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? [1, 2, 3].map((x) => (
                    <tr key={x} className="border-b border-zinc-100">
                      <td className="py-3" colSpan={5}>
                        <div className="h-6 animate-pulse rounded bg-zinc-100" />
                      </td>
                    </tr>
                  ))
                : rows.map((tx) => (
                    <tr key={tx.id} className="border-b border-zinc-100">
                      <td className="py-3">{new Date(tx.created_at).toLocaleString()}</td>
                      <td className="py-3">{tx.reference}</td>
                      <td className="py-3">{tx.type}</td>
                      <td className="py-3">GHS {Number(tx.amount).toFixed(2)}</td>
                      <td className="py-3">{tx.status}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
