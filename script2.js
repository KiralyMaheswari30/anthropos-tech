/* ==========================================================
   SCRIPT UTAMA - ANTHROPOS TECH
   Data objek ada di   : js/data-objek.js   (variabel OBJEK)
   Jadwal sholat ada di: js/api-aladhan.js  (fungsi ambilJadwalSholat)
   Isi file ini:
     1. Sapaan & teks berjalan
     2. Daftar objek wisata (kartu), filter, dan urutan
     3. Menu dropdown
     4. Halaman detail + slider foto/video
     5. Jadwal sholat + hitung mundur
     6. Menu hamburger (HP)
     7. Menjalankan semuanya
   ========================================================== */


/* ---------- 1. SAPAAN & TEKS BERJALAN ---------- */

function aturSapaan() {
    const sekarang = new Date();
    const jam = sekarang.getHours();
    const namaHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

    // Tentukan sapaan berdasarkan jam
    let waktuSapa = "pagi";
    if (jam >= 10 && jam < 15) waktuSapa = "siang";
    else if (jam >= 15 && jam < 18) waktuSapa = "sore";
    else if (jam >= 18 || jam < 3) waktuSapa = "malam";

    document.querySelector("#sapaan").textContent =
        "Selamat " + waktuSapa + ", hari " + namaHari[sekarang.getDay()] +
        ". Selamat datang di ANTHROPOS, panduan wisata bernuansa Islami di Salatiga.";
}

function aturTeksBerjalan() {
    const sekarang = new Date();
    const hari = sekarang.getDay();   // 0 = Minggu, 5 = Jumat, 6 = Sabtu
    const jam = sekarang.getHours();

    // Bagian 1: pesan berdasarkan hari
    let pesan;
    if (hari === 5) {
        pesan = "✨ Selamat Hari Jumat! semoga jumat berkah, Mari tingkatkan ibadah dan kunjungi destinasi masjid & religi pilihan di Salatiga✨                    ";
    } else if (hari === 0 || hari === 6) {
        pesan = "🎉 Selamat Menikmati Libur Akhir Pekan! Yuk jelajahi dan main ke tempat wisata Islami bersama ANTHROPOS🎉                    ";
    } else {
        pesan = "Tetap semangat menjalani hari dan terimakasih sudah mampir ya, cari yang adem kesini saja                    ";
    }

    // Bagian 2: ditambah pesan berdasarkan jam
    if (jam >= 3 && jam < 11) {
        pesan += "Pagi hari adalah waktu terbaik dan paling sejuk untuk memulai perjalanan ziarah dan wisata.";
    } else if (jam >= 11 && jam < 15) {
        pesan += "Menjelang siang, pastikan tetap menjaga kondisi tubuh dan hidrasi selama di perjalanan.";
    } else if (jam >= 15 && jam < 18) {
        pesan += "Sore hari sangat nyaman untuk menikmati suasana taman wisata religi terbuka.";
    } else {
        pesan += "Malam hari waktunya rehat, persiapkan perjalanan wisata Anda untuk esok hari.";
    }

    document.querySelector("#teks-berjalan").textContent = pesan;
}


/* ---------- 2. DAFTAR OBJEK WISATA, FILTER, URUTAN ---------- */

let jenisAktif = "all";        // filter yang sedang dipilih ("all" = semua)
let urutanAktif = "default";   // urutan yang sedang dipilih: default / az / za

// Ikon kecil di kartu, dan ikon cadangan jika foto gagal dimuat
const ikonTempat = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 28V16l7-6 5-6 5 6 7 6v12z"/><path d="M13 28v-8h6v8"/></svg>';
const ikonCadangan = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.2" aria-hidden="true"><path d="M3 21V12l4-3 5-5 5 5 4 3v9z"/><path d="M9 21v-5h6v5"/></svg>';

// Membuat isi menu filter dari data OBJEK (otomatis, tidak perlu ditulis manual)
function buatMenuFilter() {
    const menu = document.querySelector("#filterMenu");

    // Hitung ada berapa objek untuk tiap jenis, contoh: { Makam: 4, Masjid: 1, ... }
    const jumlah = {};
    OBJEK.forEach(function (o) {
        jumlah[o.jenis] = (jumlah[o.jenis] || 0) + 1;
    });

    // Item pertama: "Semua objek"
    let isi = '<li data-jenis="all" data-label="Semua objek" class="active">Semua objek (' + OBJEK.length + ')</li>';

    // Item berikutnya: satu per jenis, urut abjad
    Object.keys(jumlah).sort().forEach(function (jenis) {
        isi += '<li data-jenis="' + jenis + '" data-label="' + jenis + '">' + jenis + ' (' + jumlah[jenis] + ')</li>';
    });

    menu.innerHTML = isi;
}

// Menyaring dan mengurutkan OBJEK sesuai pilihan pengguna
function ambilObjekTampil() {
    // Filter: ambil hanya objek yang jenisnya cocok
    const hasil = OBJEK.filter(function (o) {
        return jenisAktif === "all" || o.jenis === jenisAktif;
    });

    // Urutkan
    if (urutanAktif === "az") hasil.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    if (urutanAktif === "za") hasil.sort((a, b) => b.nama.localeCompare(a.nama, "id"));
    return hasil;
}

// Menggambar kartu-kartu objek ke halaman
function tampilkanObjek() {
    const daftar = document.querySelector("#list");
    const tampil = ambilObjekTampil();
    daftar.innerHTML = "";

    tampil.forEach(function (o) {
        const kartu = document.createElement("a");
        kartu.className = "card";
        kartu.href = "#tempat-" + o.id;   // klik kartu -> buka halaman detail

        kartu.innerHTML =
            '<div class="thumb"><img src="' + o.media[0] + '" alt="' + o.nama + '" loading="lazy"></div>' +
            '<div class="info">' +
                '<h3 class="name">' + o.nama + '</h3>' +
                '<div class="category">' + ikonTempat + '<span>' + o.jenis + '</span></div>' +
            '</div>';

        // Jika foto gagal dimuat, ganti dengan ikon cadangan
        kartu.querySelector("img").addEventListener("error", function () {
            this.parentElement.classList.add("fallback");
            this.parentElement.innerHTML = ikonCadangan;
        });

        daftar.appendChild(kartu);
    });

    // Tampilkan tulisan "Tidak ada tempat yang cocok" bila hasilnya kosong
    document.querySelector("#empty").hidden = tampil.length > 0;
}


/* ---------- 3. MENU DROPDOWN (filter & urutan) ---------- */

function tutupSemuaMenu() {
    document.querySelectorAll(".menu").forEach(function (m) { m.hidden = true; });
}

// idTombol : tombol yang diklik
// idMenu   : daftar pilihan yang muncul
// saatPilih: fungsi yang dijalankan ketika salah satu pilihan diklik
function pasangDropdown(idTombol, idMenu, saatPilih) {
    const tombol = document.querySelector("#" + idTombol);
    const menu = document.querySelector("#" + idMenu);

    // Klik tombol -> buka/tutup menu
    tombol.addEventListener("click", function (e) {
        e.stopPropagation();           // supaya klik ini tidak ikut menutup menu (lihat bawah)
        const sedangTertutup = menu.hidden;
        tutupSemuaMenu();
        menu.hidden = !sedangTertutup;
    });

    // Klik salah satu pilihan di dalam menu
    menu.addEventListener("click", function (e) {
        const li = e.target.closest("li");
        if (!li) return;
        menu.querySelectorAll("li").forEach(function (x) { x.classList.remove("active"); });
        li.classList.add("active");
        saatPilih(li);
        menu.hidden = true;
    });
}

// Klik di mana saja di halaman -> semua menu tertutup
document.addEventListener("click", tutupSemuaMenu);

pasangDropdown("filterBtn", "filterMenu", function (li) {
    jenisAktif = li.dataset.jenis;
    document.querySelector("#filterLabel").textContent = li.dataset.label;
    tampilkanObjek();
});

pasangDropdown("sortBtn", "sortMenu", function (li) {
    urutanAktif = li.dataset.sort;
    document.querySelector("#sortLabel").textContent = "Urutkan: " + li.textContent;
    tampilkanObjek();
});


/* ---------- 4. HALAMAN DETAIL & SLIDER ---------- */

const judulAwal = document.title;
const trackSlider = document.querySelector("#d-media");

// Mengisi slider dengan foto/video milik satu objek
function isiSlider(o) {
    trackSlider.innerHTML = "";
    trackSlider.scrollLeft = 0;
    const tombolSlider = document.querySelectorAll("#d-kiri, #d-kanan");

    // Tombol kiri/kanan hanya muncul jika slide lebih dari satu
    function aturTombol() {
        tombolSlider.forEach(function (t) { t.hidden = trackSlider.children.length <= 1; });
    }

    o.media.forEach(function (src) {
        const slide = document.createElement("div");
        slide.className = "slide";

        // Kalau berakhiran .mp4 dst. -> video, selain itu -> gambar
        let isi;
        if (/\.(mp4|webm|ogg|mov)$/i.test(src)) {
            isi = document.createElement("video");
            isi.controls = true;
            isi.preload = "metadata";
            isi.playsInline = true;
        } else {
            isi = document.createElement("img");
            isi.alt = o.nama;
        }
        isi.src = src;

        // File tidak ditemukan -> buang slide-nya
        isi.addEventListener("error", function () {
            slide.remove();
            aturTombol();
        });

        slide.appendChild(isi);
        trackSlider.appendChild(slide);
    });
    aturTombol();
}

// Tombol geser kiri & kanan
document.querySelector("#d-kiri").addEventListener("click", function () {
    trackSlider.scrollBy({ left: -trackSlider.clientWidth, behavior: "smooth" });
});
document.querySelector("#d-kanan").addEventListener("click", function () {
    trackSlider.scrollBy({ left: trackSlider.clientWidth, behavior: "smooth" });
});
// Slide otomatis: ganti foto/video tiap beberapa detik (hanya jika lebih dari satu)
const JEDA_SLIDE = 4000;          // 4000 = 4 detik, ubah sesuai selera
let timerSlide = null;
let sliderDisentuh = false;       // true saat kursor di atas slider / jari menyentuh

function hentikanAutoSlide() {
    if (timerSlide) { clearInterval(timerSlide); timerSlide = null; }
}

function mulaiAutoSlide() {
    hentikanAutoSlide();
    if (trackSlider.children.length <= 1) return;

    timerSlide = setInterval(function () {
        const jumlah = trackSlider.children.length;
        if (jumlah <= 1 || document.hidden || sliderDisentuh) return;

        // Jangan pindah kalau ada video yang sedang diputar
        const videoJalan = Array.from(trackSlider.querySelectorAll("video")).some(function (v) { return !v.paused && !v.ended; });
        if (videoJalan) return;

        const sekarang = Math.round(trackSlider.scrollLeft / trackSlider.clientWidth);
        const berikut = (sekarang + 1) % jumlah;   // setelah terakhir kembali ke pertama
        trackSlider.scrollTo({ left: berikut * trackSlider.clientWidth, behavior: "smooth" });
    }, JEDA_SLIDE);
}

const kotakSlider = trackSlider.parentElement;
kotakSlider.addEventListener("mouseenter", function () { sliderDisentuh = true; });
kotakSlider.addEventListener("mouseleave", function () { sliderDisentuh = false; });
kotakSlider.addEventListener("touchstart", function () { sliderDisentuh = true; }, { passive: true });
kotakSlider.addEventListener("touchend", function () {
    setTimeout(function () { sliderDisentuh = false; }, 3000);
}, { passive: true });

// Video otomatis berhenti saat slider digeser
trackSlider.addEventListener("scroll", function () {
    trackSlider.querySelectorAll("video").forEach(function (v) { v.pause(); });
});

// Menentukan yang tampil: halaman utama ATAU halaman detail.
// Dilihat dari bagian setelah tanda # pada alamat, contoh: #tempat-3
function tampilkanDetail() {
    const bagianUtama = document.querySelectorAll("main > section:not(#detail)");
    const detail = document.querySelector("#detail");

    // Cocokkan alamat dengan pola "#tempat-<angka>"
    const cocok = location.hash.match(/^#tempat-(\d+)$/);
    const idx = cocok ? OBJEK.findIndex(function (o) { return o.id === Number(cocok[1]); }) : -1;

    // Tidak ada objek yang cocok -> tampilkan halaman utama
    if (idx === -1) {
        detail.hidden = true;
        hentikanAutoSlide();
        bagianUtama.forEach(function (b) { b.hidden = false; });
        document.title = judulAwal;
        const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
        if (target) target.scrollIntoView();
        return;
    }

    // Ada objek -> tampilkan halaman detail
    const o = OBJEK[idx];
    bagianUtama.forEach(function (b) { b.hidden = true; });
    detail.hidden = false;
    document.title = o.nama + " - ANTHROPOS";

    document.querySelector("#d-nama").textContent = o.nama;
    document.querySelector("#d-jenis").textContent = o.jenis + " \u00b7 Salatiga";
    document.querySelector("#d-deskripsi").textContent = o.deskripsi;

    // Peta: link untuk klik, dan alamat untuk iframe (peta yang tertanam)
    document.querySelector("#d-map-link").href = o.maps;
    document.querySelector("#d-map-frame").src =
        "https://www.google.com/maps?q=" + encodeURIComponent(o.nama + " Salatiga") + "&hl=id&z=16&output=embed";

    isiSlider(o);
    mulaiAutoSlide();

    // Tombol Sebelumnya / Berikutnya (berputar: setelah terakhir kembali ke pertama)
    const n = OBJEK.length;
    document.querySelector("#prev").href = "#tempat-" + OBJEK[(idx + n - 1) % n].id;
    document.querySelector("#next").href = "#tempat-" + OBJEK[(idx + 1) % n].id;
    window.scrollTo(0, 0);
}

// Setiap alamat (#...) berubah, cek ulang mau tampil apa
window.addEventListener("hashchange", tampilkanDetail);


/* ---------- 5. JADWAL SHOLAT (data dari js/api-aladhan.js) ---------- */

let prayerTimes = null;   // menyimpan jam sholat, contoh: { Fajr: "04:05", Dhuhr: "11:42", ... }

// Daftar kartu yang ditampilkan. wajib=true artinya ikut dihitung sebagai "sholat berikutnya"
const DAFTAR_WAKTU = [
    { kunci: "Fajr",    nama: "Subuh",   wajib: true },
    { kunci: "Sunrise", nama: "Terbit",  wajib: false },
    { kunci: "Dhuhr",   nama: "Dzuhur",  wajib: true },
    { kunci: "Asr",     nama: "Ashar",   wajib: true },
    { kunci: "Maghrib", nama: "Maghrib", wajib: true },
    { kunci: "Isha",    nama: "Isya",    wajib: true }
];

// Ambil jadwal dari API, lalu tampilkan
async function fetchSalatigaPrayerTimes() {
    const hasil = await ambilJadwalSholat();
    prayerTimes = hasil.waktu;
    renderPrayerCards(hasil);
    updatePrayerCountdown();
}

// Menggambar kartu jadwal sholat, tanggal, dan keterangan sumber data
function renderPrayerCards(hasil) {
    const grid = document.querySelector("#sholat-grid");
    grid.innerHTML = "";

    DAFTAR_WAKTU.forEach(function (w) {
        const kartu = document.createElement("div");
        kartu.className = "sholat-card" + (w.wajib ? "" : " minor");
        kartu.dataset.kunci = w.kunci;   // dipakai nanti untuk menyorot kartu berikutnya
        kartu.innerHTML = '<span class="nama">' + w.nama + '</span><span class="jam">' + prayerTimes[w.kunci] + '</span>';
        grid.appendChild(kartu);
    });

    // Tanggal Masehi (+ Hijriah jika ada)
    const tanggal = new Date().toLocaleDateString("id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    document.querySelector("#sholat-tanggal").textContent =
        tanggal + (hasil.hijriah ? " \u00b7 " + hasil.hijriah : "");

    // Keterangan sumber data
    document.querySelector("#sholat-sumber").textContent = hasil.dariApi
        ? "Sumber: Aladhan API, metode Kemenag RI, waktu WIB."
        : "Data dari Aladhan tidak dapat dimuat, ditampilkan jadwal perkiraan untuk Salatiga (WIB).";
}

// Mengubah "04:05" menjadi jumlah detik sejak tengah malam
function jamKeDetik(teks) {
    const bagian = teks.split(":");   // "04:05" -> ["04", "05"]
    return Number(bagian[0]) * 3600 + Number(bagian[1]) * 60;
}

// Dijalankan tiap detik: hitung mundur ke sholat berikutnya
function updatePrayerCountdown() {
    if (!prayerTimes) return;   // jadwal belum siap

    // Detik sekarang sejak tengah malam
    const now = new Date();
    const sekarang = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    // Cari sholat wajib pertama yang waktunya belum lewat
    const wajib = DAFTAR_WAKTU.filter(function (w) { return w.wajib; });
    let berikut = null;
    let selisih = 0;

    for (const w of wajib) {
        const waktuSholat = jamKeDetik(prayerTimes[w.kunci]);
        if (waktuSholat > sekarang) {
            berikut = w;
            selisih = waktuSholat - sekarang;
            break;
        }
    }

    // Semua sudah lewat (setelah Isya) -> berikutnya Subuh besok pagi
    if (!berikut) {
        berikut = wajib[0];
        selisih = 86400 - sekarang + jamKeDetik(prayerTimes[berikut.kunci]);   // 86400 = detik dalam 1 hari
    }

    // Ubah selisih detik menjadi format JJ:MM:DD
    const dua = function (n) { return String(n).padStart(2, "0"); };
    const jam = Math.floor(selisih / 3600);
    const menit = Math.floor((selisih % 3600) / 60);
    const detik = selisih % 60;

    document.querySelector("#sholat-next-nama").textContent = berikut.nama + " \u00b7 " + prayerTimes[berikut.kunci];
    document.querySelector("#sholat-countdown").textContent = dua(jam) + ":" + dua(menit) + ":" + dua(detik);

    // Sorot kartu sholat berikutnya
    document.querySelectorAll(".sholat-card").forEach(function (k) {
        k.classList.toggle("next", k.dataset.kunci === berikut.kunci);
    });
}


/* ---------- 6. MENU HAMBURGER (tampilan HP) ---------- */

const tombolNav = document.querySelector("#navToggle");
const menuNav = document.querySelector("#navMenu");

tombolNav.addEventListener("click", function () {
    const terbuka = menuNav.classList.toggle("open");
    tombolNav.setAttribute("aria-expanded", terbuka);
});

// Setelah salah satu menu diklik, menu otomatis menutup
menuNav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
        menuNav.classList.remove("open");
        tombolNav.setAttribute("aria-expanded", "false");
    }
});


/* ---------- 7. MENJALANKAN SEMUANYA ---------- */

aturSapaan();
aturTeksBerjalan();
buatMenuFilter();
tampilkanObjek();
tampilkanDetail();

fetchSalatigaPrayerTimes();                // ambil jadwal sholat dari Aladhan
setInterval(updatePrayerCountdown, 1000);  // perbarui hitung mundur tiap 1 detik