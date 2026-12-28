import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  LogIn,
  Package,
  Trash2,
  UserRound,
} from "lucide-react";
import { formatJam } from "@/lib/riwayat-aktivitas/utils";

const TAMPILAN_JENIS = {
  kelola_inventaris: {
    label: "Kelola Inventaris",
    Ikon: Package,
    kotak: "bg-amber-50 text-amber-600",
    lencana: "bg-amber-50 text-amber-700",
  },
  autentikasi: {
    label: "Autentikasi",
    Ikon: LogIn,
    kotak: "bg-indigo-50 text-indigo-600",
    lencana: "bg-indigo-50 text-indigo-700",
  },
  perubahan_data: {
    label: "Penghapusan Data",
    Ikon: Trash2,
    kotak: "bg-violet-50 text-violet-600",
    lencana: "bg-violet-50 text-violet-700",
  },
  stok_opname: {
    label: "Stok Opname",
    Ikon: ClipboardCheck,
    kotak: "bg-emerald-50 text-emerald-600",
    lencana: "bg-emerald-50 text-emerald-700",
  },
  perpindahan_aset: {
    label: "Perpindahan Aset",
    Ikon: ArrowLeftRight,
    kotak: "bg-blue-50 text-blue-600",
    lencana: "bg-blue-50 text-blue-700",
  },
  peminjaman: {
    label: "Peminjaman",
    Ikon: Clock,
    kotak: "bg-sky-50 text-sky-600",
    lencana: "bg-sky-50 text-sky-700",
  },
  pengembalian: {
    label: "Pengembalian",
    Ikon: CheckCircle2,
    kotak: "bg-emerald-50 text-emerald-600",
    lencana: "bg-emerald-50 text-emerald-700",
  },
};

export default function AktivitasCard({
  aktivitas,
  sorot = false,
}) {
  const tampilan =
    TAMPILAN_JENIS[aktivitas.jenis] || {
      label: "Aktivitas",
      Ikon: Clock,
      kotak: "bg-slate-50 text-slate-600",
      lencana: "bg-slate-50 text-slate-700",
    };

  const Ikon = tampilan.Ikon;

  const judulAktivitas = aktivitas.aksi || tampilan.label;

  const deskripsiAktivitas =
    aktivitas.ringkasan || `Aktivitas ${tampilan.label.toLowerCase()}`;

  const namaPengguna =
    aktivitas.nama ||
    (aktivitas.id_user
      ? `Pengguna #${aktivitas.id_user}`
      : "Pengguna tidak diketahui");

  return (
    <article
      className={`flex w-full items-start gap-2.5 rounded-2xl border bg-white px-3.5 py-3.5 shadow-sm sm:gap-3.5 sm:px-4 sm:py-4 ${
        sorot
          ? "border-slate-200 border-l-4 border-l-blue-600"
          : "border-slate-200"
      }`}
    >
      <span
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tampilan.kotak}`}
      >
        <Ikon size={16} strokeWidth={2} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold sm:text-[11px] ${tampilan.lencana}`}
          >
            {tampilan.label}
          </span>

          <span className="text-[11px] font-medium text-slate-400">
            Pukul {formatJam(aktivitas.waktu)} WIB
          </span>
        </div>

        <h4 className="mt-1.5 break-words text-xs font-bold leading-5 text-slate-900 sm:text-sm">
          {judulAktivitas}
        </h4>

        <p className="mt-0.5 break-words text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
          {deskripsiAktivitas}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-slate-500 sm:text-xs">
          <UserRound size={13} className="shrink-0 text-slate-400" />
          <span className="font-medium text-slate-700">{namaPengguna}</span>
          {aktivitas.role && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                •
              </span>
              <span className="text-slate-500">{aktivitas.role}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}