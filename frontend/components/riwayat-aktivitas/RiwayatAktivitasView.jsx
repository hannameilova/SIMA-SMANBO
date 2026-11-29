"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Info, Search, SlidersHorizontal, X } from "lucide-react";
import PerpindahanAsetHeader from "@/components/perpindahan-aset/PerpindahanAsetHeader";
import AktivitasCard from "@/components/riwayat-aktivitas/AktivitasCard";
import DetailAktivitasDrawer from "@/components/riwayat-aktivitas/DetailAktivitasDrawer";
import FilterAktivitasDrawer from "@/components/riwayat-aktivitas/FilterAktivitasDrawer";
import { JENIS_AKTIVITAS } from "@/lib/riwayat-aktivitas/data";
import { getPenggunaFilter, getRiwayatAktivitas } from "@/lib/riwayat-aktivitas/service";
import {
  UKURAN_HALAMAN,
  filterKosong,
  jumlahFilterAktif,
  kelompokkanAktivitas,
  kunciTanggal,
  labelGrupTanggal,
  labelPeriode,
  pesanPeriode,
  rentangHalaman,
  salinFilter,
} from "@/lib/riwayat-aktivitas/utils";

export default function RiwayatAktivitasView() {
  const [acuan] = useState(() => new Date());
  const [kueri, setKueri] = useState("");
  const [terapan, setTerapan] = useState(() => filterKosong());
  const [draf, setDraf] = useState(() => filterKosong());
  const [drawer, setDrawer] = useState(null);
  const [aktivitasDipilih, setAktivitasDipilih] = useState(null);
  const [halaman, setHalaman] = useState(1);

  const [aktivitas, setAktivitas] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: UKURAN_HALAMAN,
    total: 0,
    total_pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [galat, setGalat] = useState("");
  const [percobaanUlang, setPercobaanUlang] = useState(0);

  const [pengguna, setPengguna] = useState([]);
  const [loadingPengguna, setLoadingPengguna] = useState(false);
  const [galatPengguna, setGalatPengguna] = useState("");
  const [percobaanPengguna, setPercobaanPengguna] = useState(0);

  const galatPeriode = pesanPeriode(draf.dari, draf.sampai);
  const jumlahAktif = jumlahFilterAktif(terapan);

  // Ambil pengguna filter sekali saat halaman dibuka.
  useEffect(() => {
    const controller = new AbortController();
    setLoadingPengguna(true);
    setGalatPengguna("");

    getPenggunaFilter(controller.signal)
      .then((data) => setPengguna(data))
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setGalatPengguna(error?.message || "Daftar pengguna gagal dimuat.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPengguna(false);
      });

    return () => controller.abort();
  }, [percobaanPengguna]);

  // Search memakai debounce; setiap perubahan membatalkan request sebelumnya.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setGalat("");

    const timer = setTimeout(() => {
      getRiwayatAktivitas({
        search: kueri,
        jenis: terapan.jenis,
        pengguna: terapan.penggunaId,
        dari: terapan.dari,
        sampai: terapan.sampai,
        page: halaman,
        limit: UKURAN_HALAMAN,
        signal: controller.signal,
      })
        .then((response) => {
          setAktivitas(response.items);
          setPagination(response.pagination);
        })
        .catch((error) => {
          if (error?.name === "AbortError") return;
          setGalat(error?.message || "Riwayat aktivitas gagal dimuat.");
          setAktivitas([]);
          setPagination((prev) => ({ ...prev, total: 0, total_pages: 0 }));
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, kueri ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [kueri, terapan, halaman, percobaanUlang]);

  const grup = useMemo(() => kelompokkanAktivitas(aktivitas), [aktivitas]);
  const halamanAman = pagination.page || halaman;
  const totalHalaman = pagination.total_pages || 0;
  const nomorHalaman = rentangHalaman(halamanAman, totalHalaman);
  const chip = useMemo(
    () => buatChip(terapan, pengguna),
    [terapan, pengguna]
  );

  function bukaFilter() {
    setDraf(salinFilter(terapan));
    setAktivitasDipilih(null);
    setDrawer("filter");
  }

  function terapkanFilter() {
    if (galatPeriode) return;
    setHalaman(1);
    setTerapan(salinFilter(draf));
    setDrawer(null);
  }

  function resetFilter() {
    const kosong = filterKosong();
    setDraf(kosong);
    setTerapan(kosong);
    setHalaman(1);
  }

  function hapusSemuaFilter() {
    setTerapan(filterKosong());
    setDraf(filterKosong());
    setHalaman(1);
  }

  function hapusChip(item) {
    setHalaman(1);
    if (item.tipe === "jenis") {
      setTerapan((prev) => ({
        ...prev,
        jenis: prev.jenis.filter((id) => id !== item.id),
      }));
      return;
    }

    if (item.tipe === "pengguna") {
      setTerapan((prev) => ({ ...prev, penggunaId: "semua" }));
      return;
    }

    setTerapan((prev) => ({ ...prev, dari: "", sampai: "" }));
  }

  const cobaLagi = useCallback(() => {
    setPercobaanUlang((nilai) => nilai + 1);
  }, []);

  return (
    <div className="min-h-full bg-[#f5f7fb]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-6 md:px-8 md:py-7">
        <PerpindahanAsetHeader
          breadcrumbs={[
            { label: "Operasional & Logistik" },
            { label: "Riwayat Aktivitas" },
          ]}
          judul="Riwayat Aktivitas"
          deskripsi="Telusuri aktivitas dan perubahan data inventaris berdasarkan waktu, pengguna, jenis aktivitas, atau barang."
        />

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={kueri}
              onChange={(event) => {
                setKueri(event.target.value);
                setHalaman(1);
              }}
              placeholder="Cari aktivitas, barang, ID, atau nama pengguna..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400"
              aria-label="Cari aktivitas"
            />
          </div>

          <button
            type="button"
            onClick={bukaFilter}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            aria-expanded={drawer === "filter"}
          >
            <SlidersHorizontal size={16} />
            Filter
            {jumlahAktif > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                {jumlahAktif}
              </span>
            )}
          </button>
        </div>

        {chip.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Filter Aktif</span>
            {chip.map((item) => (
              <span
                key={item.kunci}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
              >
                {item.label}
                <button
                  type="button"
                  onClick={() => hapusChip(item)}
                  className="text-slate-400 transition hover:text-slate-700"
                  aria-label={`Hapus filter ${item.label}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={hapusSemuaFilter}
              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Hapus semua
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">Riwayat Aktivitas Terkini</h2>
          <span className="rounded-full border border-slate-100 bg-white px-3 py-1 text-[11px] text-slate-500">
            Menampilkan {aktivitas.length} dari {pagination.total.toLocaleString("id-ID")} aktivitas
          </span>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3" aria-label="Memuat riwayat aktivitas">
            {Array.from({ length: UKURAN_HALAMAN }).map((_, indeks) => (
              <div key={indeks} className="h-24 animate-pulse rounded-2xl border border-slate-100 bg-white" />
            ))}
          </div>
        ) : galat ? (
          <div className="mt-4 rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">Riwayat aktivitas gagal dimuat</p>
            <p className="mt-1 text-xs text-slate-500">{galat}</p>
            <button
              type="button"
              onClick={cobaLagi}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Coba lagi
            </button>
          </div>
        ) : aktivitas.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <p className="text-sm font-semibold text-slate-800">Tidak ada aktivitas yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">
              Ubah kata pencarian atau filter untuk melihat riwayat lain.
            </p>
          </div>
        ) : (
          <div className="mt-2 space-y-6">
            {grup.map((kelompok) => (
              <section key={kelompok.kunci}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        kelompok.kunci === kunciTanggal(acuan) ? "bg-blue-600" : "bg-slate-300"
                      }`}
                    />
                    {labelGrupTanggal(kelompok.waktu, acuan)}
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {kelompok.item.length} Aktivitas
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {kelompok.item.map((item, indeks) => (
                    <AktivitasCard
                      key={item.id}
                      aktivitas={item}
                      sorot={halamanAman === 1 && indeks === 0 && kelompok === grup[0]}
                      onPilih={(pilihan) => {
                        setAktivitasDipilih(pilihan);
                        setDrawer("detail");
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {!loading && !galat && pagination.total_pages > 0 && (
          <nav
            aria-label="Paginasi riwayat aktivitas"
            className="mt-6 flex flex-wrap items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => setHalaman((nilai) => Math.max(1, nilai - 1))}
              disabled={halamanAman <= 1}
              className="inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-slate-800 disabled:cursor-not-allowed disabled:text-slate-300"
            >
              <ChevronLeft size={16} />
              Sebelumnya
            </button>

            <div className="flex items-center gap-1">
              {nomorHalaman.map((nomor, indeks) =>
                nomor === "..." ? (
                  <span
                    key={`elipsis-${indeks}`}
                    className="flex h-8 w-8 items-center justify-center text-sm text-slate-400"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={nomor}
                    type="button"
                    onClick={() => setHalaman(nomor)}
                    aria-current={nomor === halamanAman ? "page" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-semibold transition ${
                      nomor === halamanAman ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-white"
                    }`}
                  >
                    {nomor}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setHalaman((nilai) => Math.min(totalHalaman, nilai + 1))}
              disabled={halamanAman >= totalHalaman}
              className="inline-flex items-center gap-1 text-sm text-slate-600 transition hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
            >
              Berikutnya
              <ChevronRight size={16} />
            </button>
          </nav>
        )}

        <div className="mt-8 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
          <Info size={15} className="mt-0.5 shrink-0 text-blue-500" />
          <p>Riwayat tersimpan otomatis dan tidak dapat diubah atau dihapus.</p>
        </div>
      </div>

      {drawer === "filter" && (
        <FilterAktivitasDrawer
          draf={draf}
          pengguna={pengguna}
          loadingPengguna={loadingPengguna}
          galatPengguna={galatPengguna}
          onMuatUlangPengguna={() => setPercobaanPengguna((nilai) => nilai + 1)}
          galat={galatPeriode}
          onChange={setDraf}
          onTutup={() => setDrawer(null)}
          onReset={resetFilter}
          onTerapkan={terapkanFilter}
        />
      )}

      {drawer === "detail" && aktivitasDipilih && (
        <DetailAktivitasDrawer
          aktivitas={aktivitasDipilih}
          onTutup={() => {
            setDrawer(null);
            setAktivitasDipilih(null);
          }}
        />
      )}
    </div>
  );
}

function buatChip(filter, pengguna) {
  const chip = filter.jenis.map((id) => {
    const jenis = JENIS_AKTIVITAS.find((item) => item.id === id);
    return {
      kunci: `jenis-${id}`,
      tipe: "jenis",
      id,
      label: jenis?.label || id,
    };
  });

  if (filter.penggunaId !== "semua") {
    const orang = pengguna.find((item) => String(item.id) === String(filter.penggunaId));
    chip.push({
      kunci: "pengguna",
      tipe: "pengguna",
      label: orang?.nama || `Pengguna #${filter.penggunaId}`,
    });
  }

  if (filter.dari || filter.sampai) {
    chip.push({
      kunci: "periode",
      tipe: "periode",
      label: labelPeriode(filter.dari, filter.sampai),
    });
  }

  return chip;
}
