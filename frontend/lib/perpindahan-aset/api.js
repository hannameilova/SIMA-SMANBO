import { apiRequest } from "@/lib/api";

/**
 * Mengambil seluruh riwayat perpindahan aset.
 * Endpoint: GET /perpindahan-aset
 */
export async function getRiwayatPerpindahan(signal) {
  const response = await apiRequest("/perpindahan-aset", {
    method: "GET",
    signal,
  });

  return Array.isArray(response?.data) ? response.data : [];
}

/**
 * Mengambil detail satu transaksi perpindahan aset beserta rincian stoknya.
 * Endpoint: GET /perpindahan-aset/:idPerpindahan
 */
export async function getDetailPerpindahan(idPerpindahan, signal) {
  const response = await apiRequest(
    `/perpindahan-aset/${encodeURIComponent(idPerpindahan)}`,
    {
      method: "GET",
      signal,
    }
  );

  return response?.data ?? null;
}

/**
 * Mengambil kelompok stok barang pada lokasi tertentu.
 * Endpoint: GET /perpindahan-aset/stok/:idBarang?id_lokasi_asal=:idLokasi
 */
export async function getStokPerpindahan(idBarang, idLokasi, signal) {
  const params = new URLSearchParams({
    id_lokasi_asal: String(idLokasi),
  });

  const response = await apiRequest(
    `/perpindahan-aset/stok/${encodeURIComponent(idBarang)}?${params.toString()}`,
    {
      method: "GET",
      signal,
    }
  );

  return Array.isArray(response?.data) ? response.data : [];
}

/**
 * Mengambil lokasi yang memiliki stok (aktif maupun nonaktif) untuk barang tertentu
 * dalam satu permintaan API.
 * Endpoint: GET /perpindahan-aset/lokasi-asal/:idBarang
 */
export async function getLokasiAsalDenganStok(
  idBarang,
  _lokasiOptions = [],
  signal
) {
  if (!idBarang) {
    return [];
  }

  const response = await apiRequest(
    `/perpindahan-aset/lokasi-asal/${encodeURIComponent(idBarang)}`,
    {
      method: "GET",
      signal,
    }
  );

  const rows = Array.isArray(response?.data) ? response.data : [];

  return rows.map((row) => ({
    id: Number(row.id_lokasi ?? row.id),
    id_lokasi: Number(row.id_lokasi ?? row.id),
    nama_lokasi: row.nama_lokasi,
    kategori: row.kategori,
    kategori_lainnya: row.kategori_lainnya,
    total_stok: Number(row.total_stok || 0),
    stok_aktif: Number(row.stok_aktif || 0),
    stok_nonaktif: Number(row.stok_nonaktif || 0),
  }));
}

/**
 * Menyimpan transaksi perpindahan aset baru.
 * Endpoint: POST /perpindahan-aset
 */
export async function createPerpindahanAset(payload) {
  const response = await apiRequest("/perpindahan-aset", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return response;
}

/**
 * Mengambil seluruh daftar barang dari Master Inventaris.
 * Endpoint: GET /aset
 */
export async function getDaftarBarang(signal) {
  const response = await apiRequest("/aset", {
    method: "GET",
    signal,
  });

  return Array.isArray(response?.data) ? response.data : [];
}

/**
 * Mengambil seluruh daftar lokasi/ruangan.
 * Endpoint: GET /lokasi
 */
export async function getDaftarLokasi(signal) {
  const response = await apiRequest("/lokasi", {
    method: "GET",
    signal,
  });

  return Array.isArray(response?.data) ? response.data : [];
}