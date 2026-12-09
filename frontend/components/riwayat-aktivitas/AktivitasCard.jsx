import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Trash2,
} from "lucide-react";
import { formatJam } from "@/lib/riwayat-aktivitas/utils";

const TAMPILAN_JENIS = {
  perubahan_data: {
    label: "Penghapusan data",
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
  onPilih,
}) {
  const tampilan =
    TAMPILAN_JENIS[aktivitas.jenis] || {
      label: "Aktivitas",
      Ikon: Clock,
      kotak: "bg-slate-50 text-slate-600",
      lencana: "bg-slate-50 text-slate-700",
    };

  const Ikon = tampilan.Ikon;

  const namaPengguna =
    aktivitas.nama ||
    (aktivitas.id_user
      ? `Pengguna #${aktivitas.id_user}`
      : "Pengguna tidak diketahui");

  return (
    <button
      type="button"
      onClick={() => onPilih?.(aktivitas)}
      className={`flex w-full items-start gap-3 rounded-2xl border bg-white px-4 py-4 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md ${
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

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${tampilan.lencana}`}
          >
            {tampilan.label}
          </span>

          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            ID #{aktivitas.id_sumber}
          </span>

          <span className="text-[11px] text-slate-400">
            • Pukul {formatJam(aktivitas.waktu)} WIB
          </span>
        </span>

        <span className="mt-1.5 block text-sm leading-6 text-slate-700">
          Aktivitas {tampilan.label.toLowerCase()}
        </span>

        <span className="mt-1 block text-xs text-slate-500">
          Pengguna: {namaPengguna}
        </span>

        {aktivitas.role && (
          <span className="mt-1 block text-xs text-slate-500">
            Peran: {aktivitas.role}
          </span>
        )}
      </span>

      <ChevronRight
        size={16}
        className="mt-2 shrink-0 text-slate-300"
      />
    </button>
  );
}