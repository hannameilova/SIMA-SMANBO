import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const NAMA_BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function parseTanggalValid(nilai) {
  if (!nilai) return null;
  const tanggal = new Date(nilai);
  return Number.isNaN(tanggal.getTime()) ? null : tanggal;
}

function angkaTidakNegatif(nilai) {
  const num = Number(nilai);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.trunc(num));
}

export function hitungTahunPelajaranDefault(sesi) {
  const tanggal =
    parseTanggalValid(sesi?.tanggal_selesai) ||
    parseTanggalValid(sesi?.tanggal_mulai) ||
    new Date();

  const tahun = tanggal.getFullYear();
  const bulan = tanggal.getMonth();

  // Tahun pelajaran di Indonesia dimulai bulan Juli (index 6)
  if (bulan >= 6) {
    return `${tahun}/${tahun + 1}`;
  }

  return `${tahun - 1}/${tahun}`;
}

export function formatTempatTanggalDefault(sesi, kota = "Bojonggede") {
  const tanggal =
    parseTanggalValid(sesi?.tanggal_selesai) ||
    parseTanggalValid(sesi?.tanggal_mulai) ||
    new Date();

  const bulanNama = NAMA_BULAN_ID[tanggal.getMonth()] || "";
  const tahun = tanggal.getFullYear();

  return `${kota}, ${bulanNama} ${tahun}`;
}

export function buatSlugNamaFile(teks) {
  const slug = String(teks || "ruangan")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "ruangan";
}

export function buatNamaFilePdf(namaLokasi, idOpname) {
  const slug = buatSlugNamaFile(namaLokasi);
  return `Kartu-Inventaris-Ruang-${slug}-${idOpname}.pdf`;
}

function ambilNilaiPengadaan(pengadaan) {
  const belumDiperiksa = pengadaan?.status_pemeriksaan === "belum_diperiksa";

  const ambilKondisi = (key) => {
    const kondisi = pengadaan?.kondisi?.[key];
    if (!kondisi) return 0;

    if (belumDiperiksa || kondisi.sesudah === null || kondisi.sesudah === undefined) {
      return angkaTidakNegatif(kondisi.sebelum);
    }

    return angkaTidakNegatif(kondisi.sesudah);
  };

  const baik = ambilKondisi("baik");
  const rusakRingan = ambilKondisi("rusak_ringan");
  const rusakBerat = ambilKondisi("rusak_berat");
  const rusak = rusakRingan + rusakBerat;

  const jumlahRaw =
    belumDiperiksa ||
    pengadaan?.jumlah_sesudah === null ||
    pengadaan?.jumlah_sesudah === undefined
      ? pengadaan?.jumlah_sebelum
      : pengadaan?.jumlah_sesudah;

  const jumlah =
    jumlahRaw !== null && jumlahRaw !== undefined
      ? angkaTidakNegatif(jumlahRaw)
      : baik + rusak;

  return {
    belumDiperiksa,
    jumlah,
    baik,
    rusak,
    rusakRingan,
    rusakBerat,
  };
}

/**
 * Memetakan respons getRingkasanSesi ke baris tabel Kartu Inventaris Ruang.
 */
export function petakanDataKartuInventaris(
  data,
  { modePengelompokan = "barang" } = {}
) {
  const daftarBarang = Array.isArray(data?.barang) ? data.barang : [];

  let jumlahBelumDiperiksa = 0;
  let totalJumlah = 0;
  let totalBaik = 0;
  let totalRusakRingan = 0;
  let totalRusakBerat = 0;

  if (modePengelompokan === "pengadaan") {
    const baris = [];

    for (const barang of daftarBarang) {
      const daftarPengadaan = Array.isArray(barang?.daftar_pengadaan)
        ? barang.daftar_pengadaan
        : [];

      for (const pengadaan of daftarPengadaan) {
        const nilai = ambilNilaiPengadaan(pengadaan);

        if (nilai.belumDiperiksa) {
          jumlahBelumDiperiksa += 1;
        }

        totalJumlah += nilai.jumlah;
        totalBaik += nilai.baik;
        totalRusakRingan += nilai.rusakRingan;
        totalRusakBerat += nilai.rusakBerat;

        const tahunLabel = pengadaan?.tahun_pengadaan
          ? ` (${pengadaan.tahun_pengadaan})`
          : "";

        baris.push({
          key: `${barang.id_barang}-${pengadaan.id_detail}`,
          namaBarang: `${barang.nama_barang}${tahunLabel}`,
          jumlah: nilai.jumlah,
          baik: nilai.baik,
          rusakRingan: nilai.rusakRingan,
          rusakBerat: nilai.rusakBerat,
          belumDiperiksa: nilai.belumDiperiksa,
        });
      }
    }

    return {
      baris,
      jumlahBelumDiperiksa,
      totalJumlah,
      totalBaik,
      totalRusakRingan,
      totalRusakBerat,
    };
  }

  // Default: gabungkan per id_barang / nama_barang
  const petaBarang = new Map();

  for (const barang of daftarBarang) {
    const namaBersih = String(barang?.nama_barang || "").trim();
    const kunci = barang?.id_barang
      ? `id-${barang.id_barang}`
      : `nama-${namaBersih.toLowerCase()}`;

    if (!petaBarang.has(kunci)) {
      petaBarang.set(kunci, {
        key: kunci,
        namaBarang: namaBersih || "Barang Tanpa Nama",
        jumlah: 0,
        baik: 0,
        rusakRingan: 0,
        rusakBerat: 0,
        belumDiperiksa: false,
      });
    }

    const entri = petaBarang.get(kunci);
    const daftarPengadaan = Array.isArray(barang?.daftar_pengadaan)
      ? barang.daftar_pengadaan
      : [];

    for (const pengadaan of daftarPengadaan) {
      const nilai = ambilNilaiPengadaan(pengadaan);

      if (nilai.belumDiperiksa) {
        jumlahBelumDiperiksa += 1;
        entri.belumDiperiksa = true;
      }

      entri.jumlah += nilai.jumlah;
      entri.baik += nilai.baik;
      entri.rusakRingan += nilai.rusakRingan;
      entri.rusakBerat += nilai.rusakBerat;

      totalJumlah += nilai.jumlah;
      totalBaik += nilai.baik;
      totalRusakRingan += nilai.rusakRingan;
      totalRusakBerat += nilai.rusakBerat;
    }
  }

  return {
    baris: Array.from(petaBarang.values()),
    jumlahBelumDiperiksa,
    totalJumlah,
    totalBaik,
    totalRusakRingan,
    totalRusakBerat,
  };
}

export function susunBarisTabelTampil(
  baris,
  { gunakanBarisMinimum = true, jumlahBarisMinimum = 21 } = {}
) {
  const hasil = baris.map((item, idx) => ({
    ...item,
    nomor: idx + 1,
    kosong: false,
  }));

  const target = gunakanBarisMinimum
    ? Math.max(0, angkaTidakNegatif(jumlahBarisMinimum))
    : 0;

  while (hasil.length < target) {
    const nomor = hasil.length + 1;
    hasil.push({
      key: `kosong-${nomor}`,
      nomor,
      namaBarang: "",
      jumlah: null,
      baik: null,
      rusakRingan: null,
      rusakBerat: null,
      kosong: true,
    });
  }

  return hasil;
}

/**
 * Mengunduh dokumen Kartu Inventaris Ruang dalam format PDF A4 portrait.
 */
export function downloadKartuInventarisPdf({ baris, pengaturan, idOpname }) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;

  const tahunPelajaran = String(pengaturan?.tahunPelajaran || "").trim() || "-";
  const labelRuangan = String(pengaturan?.labelRuangan || "Ruang Kelas").trim();
  const namaRuangan = String(pengaturan?.namaRuangan || "").trim();
  const tempatTanggal = String(pengaturan?.tempatTanggal || "").trim();

  const namaKepsek = String(pengaturan?.namaKepsek || "").trim();
  const nipKepsek = String(pengaturan?.nipKepsek || "").trim();
  const namaWakasek = String(pengaturan?.namaWakasek || "").trim();
  const nipWakasek = String(pengaturan?.nipWakasek || "").trim();

  // Garis ganda/tebal di bagian atas halaman
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.9);
  doc.line(marginX, 12, pageWidth - marginX, 12);
  doc.setLineWidth(0.3);
  doc.line(marginX, 13.4, pageWidth - marginX, 13.4);

  // Judul dokumen
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(0, 0, 0);
  doc.text("KARTU INVENTARIS RUANG", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(12);
  doc.text(
    `TAHUN PELAJARAN ${tahunPelajaran.toUpperCase()}`,
    pageWidth / 2,
    28,
    { align: "center" }
  );

  // Keterangan ruangan
  doc.setFont("times", "bold");
  doc.setFontSize(11);
  const teksRuangan = namaRuangan
    ? `${labelRuangan} : ${namaRuangan}`
    : `${labelRuangan} : ..............................`;
  doc.text(teksRuangan, marginX, 39);

  // Data tabel
  const barisTampil = susunBarisTabelTampil(baris, {
    gunakanBarisMinimum: pengaturan?.gunakanBarisMinimum,
    jumlahBarisMinimum: pengaturan?.jumlahBarisMinimum,
  });

  const tableBody = barisTampil.map((item) => [
    String(item.nomor),
    item.kosong ? "" : item.namaBarang,
    item.kosong ? "" : String(item.jumlah),
    item.kosong ? "" : String(item.baik),
    item.kosong ? "" : String(item.rusakRingan),
    item.kosong ? "" : String(item.rusakBerat),
  ]);

  autoTable(doc, {
    startY: 45,
    margin: { left: marginX, right: marginX, top: 15, bottom: 15 },
    head: [
      [
        {
          content: "NO",
          rowSpan: 2,
          styles: { halign: "center", valign: "middle" },
        },
        {
          content: "Nama Barang",
          rowSpan: 2,
          styles: { halign: "center", valign: "middle" },
        },
        {
          content: "Jumlah",
          rowSpan: 2,
          styles: { halign: "center", valign: "middle" },
        },
        {
          content: "Keadaan",
          colSpan: 3,
          styles: { halign: "center", valign: "middle" },
        },
      ],
      [
        {
          content: "Baik",
          styles: { halign: "center", valign: "middle" },
        },
        {
          content: "Rusak Ringan",
          styles: { halign: "center", valign: "middle" },
        },
        {
          content: "Rusak Berat",
          styles: { halign: "center", valign: "middle" },
        },
      ],
    ],
    body: tableBody,
    theme: "grid",
    showHead: "everyPage",
    styles: {
      font: "times",
      fontSize: 10.5,
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.3,
      cellPadding: { top: 2.1, right: 2.5, bottom: 2.1, left: 2.5 },
      valign: "middle",
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 10,
      lineColor: [0, 0, 0],
      lineWidth: 0.35,
    },
    bodyStyles: {
      minCellHeight: 7.4,
    },
    columnStyles: {
      0: { cellWidth: 11, halign: "center" },
      1: { cellWidth: contentWidth - 11 - 19 - 22 - 26 - 26, halign: "left" },
      2: { cellWidth: 19, halign: "center" },
      3: { cellWidth: 22, halign: "center" },
      4: { cellWidth: 26, halign: "center" },
      5: { cellWidth: 26, halign: "center" },
    },
  });

  // Blok tanda tangan
  const finalY = doc.lastAutoTable?.finalY ?? 45;
  const tinggiBlokTtd = 46;
  let ttdY = finalY + 11;

  if (ttdY + tinggiBlokTtd > pageHeight - 12) {
    doc.addPage();
    ttdY = 24;
  }

  const leftX = marginX;
  const rightX = pageWidth - marginX - 66;

  doc.setFont("times", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(0, 0, 0);

  // Kiri: Kepala Sekolah
  doc.text("Mengetahui,", leftX, ttdY);
  doc.text("Kepala SMAN 1 Bojonggede", leftX, ttdY + 5.5);

  if (namaKepsek || nipKepsek) {
    const namaY = ttdY + 30;
    if (namaKepsek) {
      doc.text(namaKepsek, leftX, namaY);
    }
    if (nipKepsek) {
      doc.setFont("times", "normal");
      doc.text(`NIP. ${nipKepsek}`, leftX, namaY + 5);
      doc.setFont("times", "bold");
    }
  }

  // Kanan: Wakasek Bidang Sarpras
  doc.text(tempatTanggal || "Bojonggede,", rightX, ttdY);
  doc.text("Wakil Kepala Sekolah", rightX, ttdY + 5.5);
  doc.text("Bidang Sarana dan Prasarana", rightX, ttdY + 11);

  if (namaWakasek || nipWakasek) {
    const namaY = ttdY + 30;
    if (namaWakasek) {
      doc.text(namaWakasek, rightX, namaY);
    }
    if (nipWakasek) {
      doc.setFont("times", "normal");
      doc.text(`NIP. ${nipWakasek}`, rightX, namaY + 5);
      doc.setFont("times", "bold");
    }
  }

  const namaFile = buatNamaFilePdf(namaRuangan, idOpname);
  doc.save(namaFile);

  return namaFile;
}
