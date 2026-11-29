function kelasSegmen(bagian) {
  const kelas = [];

  if (bagian.tebal) {
    kelas.push("font-semibold text-slate-900");
  }

  if (bagian.warna === "biru") {
    kelas.push("font-semibold text-blue-600");
  }

  if (bagian.warna === "hijau") {
    kelas.push("font-semibold text-emerald-600");
  }

  return kelas.join(" ");
}

export default function TeksSegmen({ segmen }) {
  return segmen.map((bagian, indeks) => (
    <span key={`${bagian.teks}-${indeks}`} className={kelasSegmen(bagian)}>
      {bagian.teks}
    </span>
  ));
}
