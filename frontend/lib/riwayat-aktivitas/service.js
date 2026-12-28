
import { apiRequest } from "@/lib/api";
import { UKURAN_HALAMAN, pesanPeriode } from "@/lib/riwayat-aktivitas/utils";

const BASE = "/riwayat-aktivitas";

const JENIS_VALID = new Set([
  "perubahan_data",
  "kelola_inventaris",
  "autentikasi",
  "stok_opname",
  "perpindahan_aset",
  "peminjaman",
  "pengembalian",
]);

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

const PESAN_FORMAT_DAFTAR = "Format data riwayat aktivitas tidak sesuai.";
const PESAN_FORMAT_DETAIL = "Format detail aktivitas tidak sesuai.";
const PESAN_FORMAT_PENGGUNA = "Format data pengguna tidak sesuai.";

function ambilData(response, pesanGagal) {
  if (!response || typeof response !== "object" || !("data" in response)) {
    throw new Error(pesanGagal);
  }

  if (response.data === undefined || response.data === null) {
    throw new Error(pesanGagal);
  }

  return response.data;
}

function keBilanganPositif(nilai) {
  if (typeof nilai === "string" && /^\d+$/.test(nilai.trim())) {
    nilai = Number(nilai);
  }

  if (typeof nilai === "number" && Number.isInteger(nilai) && nilai > 0) {
    return nilai;
  }

  return null;
}

function keBilanganNonNegatif(nilai) {
  if (typeof nilai === "string" && /^\d+$/.test(nilai.trim())) {
    nilai = Number(nilai);
  }

  if (typeof nilai === "number" && Number.isInteger(nilai) && nilai >= 0) {
    return nilai;
  }

  return null;
}

function wajibHalaman(nilai, nama, bawaan) {
  if (nilai === undefined || nilai === null || nilai === "") {
    return bawaan;
  }

  const angka = keBilanganPositif(nilai);

  if (angka === null) {
    throw new Error(`${nama} tidak valid.`);
  }

  return angka;
}

function tanggalQuery(nilai, nama) {
  if (nilai === undefined || nilai === null || nilai === "") {
    return "";
  }

  if (typeof nilai !== "string" || !POLA_TANGGAL.test(nilai)) {
    throw new Error(`${nama} tidak valid.`);
  }

  return nilai;
}

function daftarJenis(jenis) {
  if (
    jenis === undefined ||
    jenis === null ||
    jenis === "" ||
    jenis === "semua"
  ) {
    return [];
  }

  const mentah = Array.isArray(jenis)
    ? jenis
    : typeof jenis === "string"
      ? jenis.split(",")
      : [jenis];

  const unik = [];

  mentah.forEach((nilai) => {
    const id = String(nilai ?? "").trim();

    if (!id) {
      return;
    }

    if (!JENIS_VALID.has(id)) {
      throw new Error("Jenis aktivitas tidak valid.");
    }

    if (!unik.includes(id)) {
      unik.push(id);
    }
  });

  return unik;
}

function idPenggunaQuery(pengguna) {
  if (
    pengguna === undefined ||
    pengguna === null ||
    pengguna === "" ||
    pengguna === "semua"
  ) {
    return "";
  }

  const id = keBilanganPositif(pengguna);

  if (id === null) {
    throw new Error("Filter pengguna tidak valid.");
  }

  return String(id);
}

function tanpaRahasia(objek) {
  const salinan = { ...objek };
  delete salinan.password;
  delete salinan.password_hash;
  return salinan;
}

function normalisasiItem(item, pesan) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error(pesan);
  }

  const idSumber = keBilanganPositif(item.id_sumber);

  if (!JENIS_VALID.has(item.jenis) || idSumber === null) {
    throw new Error(pesan);
  }

  const id = `${item.jenis}:${idSumber}`;

  if (item.id !== id) {
    throw new Error(pesan);
  }

  if (typeof item.waktu !== "string" || item.waktu.trim() === "") {
    throw new Error(pesan);
  }

  let idUser = null;

  if (item.id_user !== null && item.id_user !== undefined) {
    idUser = keBilanganPositif(item.id_user);

    if (idUser === null) {
      throw new Error(pesan);
    }
  }

  if (
    item.nama !== undefined &&
    item.nama !== null &&
    typeof item.nama !== "string"
  ) {
    throw new Error(pesan);
  }

  if (
    item.role !== undefined &&
    item.role !== null &&
    typeof item.role !== "string"
  ) {
    throw new Error(pesan);
  }

  return {
    ...tanpaRahasia(item),
    id,
    jenis: item.jenis,
    id_sumber: idSumber,
    waktu: item.waktu,
    id_user: idUser,
  };
}

function normalisasiPagination(pagination) {
  if (
    !pagination ||
    typeof pagination !== "object" ||
    Array.isArray(pagination)
  ) {
    throw new Error(PESAN_FORMAT_DAFTAR);
  }

  const page = keBilanganPositif(pagination.page);
  const limit = keBilanganPositif(pagination.limit);
  const total = keBilanganNonNegatif(pagination.total);
  const totalPages = keBilanganNonNegatif(pagination.total_pages);

  if (
    page === null ||
    limit === null ||
    total === null ||
    totalPages === null
  ) {
    throw new Error(PESAN_FORMAT_DAFTAR);
  }

  return {
    page,
    limit,
    total,
    total_pages: totalPages,
  };
}

function normalisasiPengguna(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error(PESAN_FORMAT_PENGGUNA);
  }

  const id = keBilanganPositif(item.id);

  if (id === null || typeof item.nama !== "string" || item.nama.trim() === "") {
    throw new Error(PESAN_FORMAT_PENGGUNA);
  }

  if (typeof item.role !== "string" || item.role.trim() === "") {
    throw new Error(PESAN_FORMAT_PENGGUNA);
  }

  const pengguna = {
    id,
    nama: item.nama,
    role: item.role,
  };

  if (typeof item.nip === "string" && item.nip.trim() !== "") {
    pengguna.nip = item.nip;
  }

  return pengguna;
}

export async function getRiwayatAktivitas(params = {}) {
  const sumber = params && typeof params === "object" ? params : {};
  const search = typeof sumber.search === "string" ? sumber.search.trim() : "";
  const jenis = daftarJenis(sumber.jenis);
  const pengguna = idPenggunaQuery(sumber.pengguna);
  const dari = tanggalQuery(sumber.dari, "Tanggal awal");
  const sampai = tanggalQuery(sumber.sampai, "Tanggal akhir");
  const page = wajibHalaman(sumber.page, "Halaman", 1);
  const limit = wajibHalaman(sumber.limit, "Limit", UKURAN_HALAMAN);
  const galatPeriode = pesanPeriode(dari, sampai);

  if (galatPeriode) {
    throw new Error(galatPeriode);
  }

  const query = new URLSearchParams();

  if (search) {
    query.set("search", search);
  }

  jenis.forEach((id) => {
    query.append("jenis", id);
  });

  if (pengguna) {
    query.set("pengguna", pengguna);
  }

  if (dari) {
    query.set("dari", dari);
  }

  if (sampai) {
    query.set("sampai", sampai);
  }

  query.set("page", String(page));
  query.set("limit", String(limit));

  const response = await apiRequest(`${BASE}?${query.toString()}`, {
    method: "GET",
    signal: sumber.signal,
  });

  const data = ambilData(
    response,
    "Daftar riwayat aktivitas tidak tersedia."
  );

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !Array.isArray(data.items)
  ) {
    throw new Error(PESAN_FORMAT_DAFTAR);
  }

  return {
    items: data.items.map((item) =>
      normalisasiItem(item, PESAN_FORMAT_DAFTAR)
    ),
    pagination: normalisasiPagination(data.pagination),
  };
}

export async function getDetailAktivitas(id, signal) {
  if (typeof id !== "string" || id.trim() === "") {
    throw new Error("ID aktivitas tidak valid.");
  }

  const response = await apiRequest(
    `${BASE}/${encodeURIComponent(id.trim())}`,
    {
      method: "GET",
      signal,
    }
  );

  const data = ambilData(response, "Detail aktivitas tidak tersedia.");
  const aktivitas = normalisasiItem(data, PESAN_FORMAT_DETAIL);

  if (
    !aktivitas.detail ||
    typeof aktivitas.detail !== "object" ||
    Array.isArray(aktivitas.detail)
  ) {
    throw new Error(PESAN_FORMAT_DETAIL);
  }

  if (aktivitas.id !== id.trim()) {
    throw new Error(PESAN_FORMAT_DETAIL);
  }

  return {
    ...aktivitas,
    detail: tanpaRahasia(aktivitas.detail),
  };
}

export async function getPenggunaFilter(signal) {
  const response = await apiRequest(`${BASE}/filters/users`, {
    method: "GET",
    signal,
  });

  const data = ambilData(response, "Daftar pengguna tidak tersedia.");

  if (!Array.isArray(data)) {
    throw new Error(PESAN_FORMAT_PENGGUNA);
  }

  return data.map(normalisasiPengguna);
}
