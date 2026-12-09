"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { getUser } from "@/lib/auth";
import { getDefaultRouteByRole } from "@/lib/permissions";

const ROUTE_LABELS = {
  "/dashboard": "Buka Menu Dashboard",
  "/peminjaman": "Buka Menu Peminjaman",
};

export default function AccessDeniedState({
  href,
  buttonLabel,
}) {
  const user = getUser();
  const targetHref = href || getDefaultRouteByRole(user?.role);
  const targetLabel =
    buttonLabel || ROUTE_LABELS[targetHref] || "Kembali ke Halaman Utama";

  return (
    <div className="flex min-h-[calc(100vh-88px)] w-full items-center justify-center px-4 py-8">
      <div
        role="alert"
        className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-white px-8 py-10 text-center shadow-xs"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
          <Lock size={24} strokeWidth={2.2} />
        </div>

        <h1 className="text-lg font-bold leading-snug text-slate-900">
          Anda tidak memiliki
          <br />
          akses ke halaman ini
        </h1>

        <Link
          href={targetHref}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <span>{targetLabel}</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
