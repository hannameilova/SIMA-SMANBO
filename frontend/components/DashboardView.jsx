"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard/api";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardKpiGrid from "@/components/dashboard/DashboardKpiGrid";
import KondisiDonutCard from "@/components/dashboard/KondisiDonutCard";
import SedangDipinjamCard from "@/components/dashboard/SedangDipinjamCard";
import SebaranUnitCard from "@/components/dashboard/SebaranUnitCard";
import AksiCepatCard from "@/components/dashboard/AksiCepatCard";
import AktivitasTerbaruCard from "@/components/dashboard/AktivitasTerbaruCard";
import StokOpnameTerakhirCard from "@/components/dashboard/StokOpnameTerakhirCard";
import { AlertCircle, RefreshCw } from "lucide-react";

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1500px] animate-pulse px-3.5 py-4 sm:px-5 sm:py-6 md:px-8 md:py-7">
      {/* Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 max-w-full rounded bg-slate-200 sm:h-8 sm:w-64" />
          <div className="h-4 w-40 max-w-full rounded bg-slate-200 sm:w-48" />
        </div>

        <div className="h-10 w-full rounded-lg bg-slate-200 sm:w-36" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-xl bg-slate-200/80 sm:h-32"
          />
        ))}
      </div>

      {/* Konten */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-2">
        <div className="h-80 rounded-xl bg-slate-200/80" />
        <div className="h-80 rounded-xl bg-slate-200/80" />
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};

export default function DashboardView() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const sessionUser = isClient ? getUser() : null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const result = await getDashboardData(controller.signal);
        if (controller.signal.aborted) return;
        setData(result);
        setLastUpdated(new Date());
      } catch (err) {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setError(err?.message || "Gagal memuat data dashboard.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [reloadKey]);

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="mx-auto w-full max-w-[1500px] px-4 py-6 md:px-8 md:py-7">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
          <AlertCircle
            size={32}
            className="mb-3 text-red-500"
          />

          <h2 className="text-base font-bold text-slate-900">
            Gagal Memuat Dashboard
          </h2>

          <p className="mt-1 max-w-md text-xs leading-5 text-slate-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <RefreshCw size={14} />
            <span>Coba Lagi</span>
          </button>
        </div>
      </div>
    );
  }

  const namaUser =
    data?.pengguna?.nama ||
    sessionUser?.nama ||
    "Pengguna SIMA";

  const roleUser =
    data?.pengguna?.role ||
    sessionUser?.role ||
    "Tata Usaha";

  const isSarpras =
    roleUser === "Wakasek Sarpras" ||
    roleUser === "Sarpras";

  return (
    <div className="mx-auto w-full max-w-[1500px] px-3.5 py-4 sm:px-5 sm:py-6 md:px-8 md:py-7">
      {/* HEADER */}
      <DashboardHeader
        namaUser={namaUser}
        isSarpras={isSarpras}
        lastUpdated={lastUpdated}
      />

      {/* BARIS 1: KPI */}
      <DashboardKpiGrid
        kpi={data?.kpi}
        isSarpras={isSarpras}
      />

      {/* BARIS 2: DISTRIBUSI KONDISI DAN PEMINJAMAN */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-2">
        <KondisiDonutCard
          distribusi={data?.distribusi_kondisi}
          dipinjamCount={data?.kpi?.sedang_dipinjam?.jumlah ?? 0}
          isSarpras={isSarpras}
        />

        <SedangDipinjamCard
          data={data?.sedang_dipinjam}
          totalUnitDipinjam={
            data?.kpi?.sedang_dipinjam?.jumlah ?? 0
          }
        />
      </div>

      {/* BARIS 3 DAN 4: LAYOUT BERDASARKAN ROLE */}
      {isSarpras ? (
        <>
          <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-2">
            <SebaranUnitCard
              sebaran={data?.sebaran_unit}
            />

            <AksiCepatCard isSarpras={true} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
            <AktivitasTerbaruCard
              aktivitas={data?.aktivitas_terbaru}
            />

            <StokOpnameTerakhirCard
              stokOpname={data?.stok_opname}
              namaAuditor={namaUser}
            />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          <AktivitasTerbaruCard
            aktivitas={data?.aktivitas_terbaru}
          />

          <div className="flex flex-col gap-4 sm:gap-6">
            <AksiCepatCard isSarpras={false} />

            <SebaranUnitCard
              sebaran={data?.sebaran_unit}
            />
          </div>
        </div>
      )}
    </div>
  );
}