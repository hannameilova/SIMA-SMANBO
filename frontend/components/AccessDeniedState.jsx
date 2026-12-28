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
    <div className="flex min-h-[calc(100dvh-60px)] w-full items-center justify-center px-4 py-6 sm:min-h-[calc(100dvh-72px)] sm:py-8 lg:min-h-[calc(100vh-88px)]">
      <div
        role="alert"
        className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-white px-5 py-8 text-center shadow-xs sm:px-8 sm:py-10"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700 sm:mb-5 sm:h-14 sm:w-14">
          <Lock size={22} strokeWidth={2.2} />
        </div>

        <h1 className="text-base font-bold leading-snug text-slate-900 sm:text-lg">
          Anda tidak memiliki
          <br />
          akses ke halaman ini
        </h1>

        <Link
          href={targetHref}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:mt-6 sm:w-auto sm:py-3"
        >
          <span>{targetLabel}</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
