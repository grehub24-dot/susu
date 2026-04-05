"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";

type Tx = {
  id: string;
  amount: number;
  type: "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";
  status: "PENDING" | "SUCCESS" | "FAILED";
  created_at: string;
};

type WalletResponse = {
  success: boolean;
  wallet?: { id: string; balance: number; currency: string };
};

export default function DashboardPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const userRaw = localStorage.getItem("susu_user");
        if (!userRaw) {
          setLoading(false);
          return;
        }
        const user = JSON.parse(userRaw) as { id: string };
        const walletRes = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/wallet/balance?userId=${user.id}`
        );
        const walletData = (await walletRes.json()) as WalletResponse;
        if (walletData.success && walletData.wallet) {
          setBalance(Number(walletData.wallet.balance));
        } else {
          setBalance(0);
        }
        const txRes = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/transactions/history?userId=${user.id}`
        );
        const txData = (await txRes.json()) as { success: boolean; data?: Tx[] };
        setTransactions(txData.data ?? []);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <p className="mb-2 flex items-center gap-2 text-sm text-zinc-500">
            <Wallet size={16} />
            Total Balance
          </p>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-12 w-52 animate-pulse rounded bg-zinc-200"
              />
            ) : (
              <motion.h1
                key="balance"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-semibold"
              >
                GHS {(balance ?? 0).toFixed(2)}
              </motion.h1>
            )}
          </AnimatePresence>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/deposit" className="rounded-xl bg-[#a8d5ba] px-4 py-3 text-center font-medium text-[#2d3436]">
              Deposit
            </Link>
            <Link href="/withdraw" className="rounded-xl bg-[#2d3436] px-4 py-3 text-center font-medium text-white">
              Withdraw
            </Link>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Transactions</h2>
            <Link href="/transactions" className="text-sm text-[#d4af37]">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {loading
              ? [1, 2, 3].map((item) => (
                  <div key={item} className="h-14 animate-pulse rounded-xl bg-zinc-100" />
                ))
              : transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between rounded-xl border border-zinc-100 p-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-zinc-100 p-2">
                        {tx.type === "DEPOSIT" ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{tx.type}</p>
                        <p className="text-xs text-zinc-500">{new Date(tx.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                    <p className="font-semibold">
                      {tx.type === "DEPOSIT" ? "+" : "-"}GHS {Number(tx.amount).toFixed(2)}
                    </p>
                  </div>
                ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
