const BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const BULAN_PANJANG = [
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

export const UKURAN_HALAMAN = 6;

export function kunciTanggal(nilai) {
  const tanggal = nilai instanceof Date ? nilai : new Date(nilai);
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");

  return `${tanggal.getFullYear()}-${bulan}-${hari}`;
}

export function formatTanggalPendek(nilai) {
  const tanggal = nilai instanceof Date ? nilai : new Date(nilai);

  return `${tanggal.getDate()} ${BULAN_PENDEK[tanggal.getMonth()]} ${tanggal.getFullYear()}`;
}

export function formatTanggalPanjang(nilai) {
  const tanggal = nilai instanceof Date ? nilai : new Date(nilai);

  return `${tanggal.getDate()} ${BULAN_PANJANG[tanggal.getMonth()]} ${tanggal.getFullYear()}`;
}

export function formatJam(nilai) {
  const tanggal = nilai instanceof Date ? nilai : new Date(nilai);
  const jam = String(tanggal.getHours()).padStart(2, "0");
  const menit = String(tanggal.getMinutes()).padStart(2, "0");

  return `${jam}.${menit}`;
}

export function labelGrupTanggal(nilai, acuan) {
  const tanggal = formatTanggalPendek(nilai);
  const kunci = kunciTanggal(nilai);

  if (kunci === kunciTanggal(acuan)) {
    return `Hari ini • ${tanggal}`;
  }

  const kemarin = new Date(acuan);
  kemarin.setDate(kemarin.getDate() - 1);

  if (kunci === kunciTanggal(kemarin)) {
    return `Kemarin — ${tanggal}`;
  }

  return tanggal;
}

export function labelPeriode(dari, sampai) {
  if (dari && sampai) {
    return `${formatTanggalPendek(dari)} – ${formatTanggalPendek(sampai)}`;
  }

  if (dari) {
    return `Dari ${formatTanggalPendek(dari)}`;
  }

  if (sampai) {
    return `Sampai ${formatTanggalPendek(sampai)}`;
  }

  return "";
}

export function pesanPeriode(dari, sampai) {
  if (dari && sampai && sampai < dari) {
    return "Tanggal akhir tidak boleh lebih awal dari tanggal awal.";
  }

  return "";
}

export function kelompokkanAktivitas(daftar) {
  const grup = [];

  daftar.forEach((item) => {
    const kunci = kunciTanggal(item.waktu);
    const terakhir = grup[grup.length - 1];

    if (!terakhir || terakhir.kunci !== kunci) {
      grup.push({
        kunci,
        waktu: item.waktu,
        item: [item],
      });
      return;
    }

    terakhir.item.push(item);
  });

  return grup;
}

export function rentangHalaman(halaman, totalHalaman) {
  if (totalHalaman <= 1) {
    return [1];
  }

  const delta = 2;
  const kiri = halaman - delta;
  const kanan = halaman + delta;
  const angka = [];

  for (let i = 1; i <= totalHalaman; i += 1) {
    if (i === 1 || i === totalHalaman || (i >= kiri && i <= kanan)) {
      angka.push(i);
    }
  }

  const hasil = [];
  let sebelumnya = null;

  angka.forEach((nilai) => {
    if (sebelumnya !== null && nilai - sebelumnya > 1) {
      hasil.push("...");
    }

    hasil.push(nilai);
    sebelumnya = nilai;
  });

  return hasil;
}

export function filterKosong() {
  return {
    jenis: [],
    penggunaId: "semua",
    dari: "",
    sampai: "",
  };
}

export function salinFilter(filter) {
  return {
    jenis: [...filter.jenis],
    penggunaId: filter.penggunaId,
    dari: filter.dari,
    sampai: filter.sampai,
  };
}

export function jumlahFilterAktif(filter) {
  let jumlah = filter.jenis.length;

  if (filter.penggunaId && filter.penggunaId !== "semua") {
    jumlah += 1;
  }

  if (filter.dari || filter.sampai) {
    jumlah += 1;
  }

  return jumlah;
}
