/* ==========================================================
   API ALADHAN - mengambil jadwal sholat Salatiga
   Dokumentasi: https://aladhan.com/prayer-times-api
   method=20  -> perhitungan Kementerian Agama RI
   ========================================================== */

// Jadwal cadangan (perkiraan) kalau internet mati / API gagal
const JADWAL_CADANGAN = {
    Fajr: "04:00", Sunrise: "05:25", Dhuhr: "11:40",
    Asr: "15:05", Maghrib: "17:55", Isha: "19:10"
};

const NAMA_BULAN_HIJRIAH = [
    "Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir",
    "Rajab", "Syaban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijjah"
];

// Hasil fungsi ini berupa objek:
//   { waktu: {Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha}, hijriah: "...", dariApi: true/false }
async function ambilJadwalSholat() {
    // 1. Susun tanggal hari ini dengan format DD-MM-YYYY
    const hariIni = new Date();
    const dd = String(hariIni.getDate()).padStart(2, "0");
    const mm = String(hariIni.getMonth() + 1).padStart(2, "0");
    const yyyy = hariIni.getFullYear();

    // 2. Susun alamat (URL) API
    const url = "https://api.aladhan.com/v1/timingsByCity/" + dd + "-" + mm + "-" + yyyy +
        "?city=Salatiga&country=Indonesia&method=20";

    try {
        // 3. Minta data ke server Aladhan
        const respon = await fetch(url);
        if (!respon.ok) throw new Error("Server menjawab " + respon.status);
        const json = await respon.json();

        // 4. Ambil jam dari json. Contoh isi: "04:05 (WIB)" -> kita ambil "04:05" saja
        const t = json.data.timings;
        const waktu = {};
        ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach(function (kunci) {
            waktu[kunci] = t[kunci].substring(0, 5);
        });

        // 5. Ambil tanggal Hijriah
        const h = json.data.date.hijri;
        const hijriah = h.day + " " + NAMA_BULAN_HIJRIAH[h.month.number - 1] + " " + h.year + " H";

        return { waktu: waktu, hijriah: hijriah, dariApi: true };
    } catch (error) {
        console.warn("Aladhan API gagal, memakai jadwal cadangan.", error);
        return { waktu: JADWAL_CADANGAN, hijriah: "", dariApi: false };
    }
}