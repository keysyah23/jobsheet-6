window.__ZS_SCRIPT = true; // penanda: script.js berhasil dimuat
// Nomor WhatsApp toko (format internasional tanpa + / spasi)
const NOMOR_WA = "6289512563559";

// Keranjang: { namaProduk: { harga, jumlah, img } }
const keranjang = {};

const badge = document.getElementById("cart-badge");
const daftar = document.getElementById("cart-items");
const totalEl = document.getElementById("cart-total");
const pesan = document.getElementById("pesan");

function rupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function hitungTotal() {
  return Object.keys(keranjang).reduce(function (t, n) {
    return t + keranjang[n].harga * keranjang[n].jumlah;
  }, 0);
}

function tampilkanPesan(teks, tipe) {
  pesan.textContent = teks;
  pesan.className = "alert mt-3 alert-" + tipe;
}

function toast(teks) {
  const t = document.getElementById("toast");
  t.innerHTML = "";
  const span = document.createElement("span");
  span.textContent = "✅ " + teks + " ";
  const link = document.createElement("a");
  link.href = "#keranjang";
  link.textContent = "Lihat Keranjang";
  link.addEventListener("click", function () { t.classList.remove("show"); });
  t.appendChild(span);
  t.appendChild(link);
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(function () { t.classList.remove("show"); }, 3500);
}

function tandaiKosong(idInput, kosong) {
  document.getElementById(idInput).classList.toggle("is-invalid", kosong);
}

function render() {
  const nama = Object.keys(keranjang);
  let totalItem = 0;
  daftar.innerHTML = "";

  if (nama.length === 0) {
    daftar.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Keranjang masih kosong.</td></tr>';
  }

  nama.forEach(function (n) {
    const item = keranjang[n];
    totalItem += item.jumlah;

    const baris = document.createElement("tr");
    baris.innerHTML =
      '<td><img class="cart-thumb" alt=""><span class="nama"></span></td>' +
      '<td class="text-center text-nowrap">' +
        '<button class="btn btn-outline-secondary btn-qty" data-aksi="kurang">-</button> ' +
        '<span class="mx-1">' + item.jumlah + '</span> ' +
        '<button class="btn btn-outline-secondary btn-qty" data-aksi="tambah">+</button>' +
      '</td>' +
      '<td class="text-end">' + rupiah(item.harga * item.jumlah) + '</td>' +
      '<td class="text-end"><button class="btn btn-sm btn-outline-danger" data-aksi="hapus">Hapus</button></td>';
    baris.querySelector("img").src = item.img;
    baris.querySelector(".nama").textContent = n;
    baris.dataset.nama = n;
    daftar.appendChild(baris);
  });

  badge.textContent = totalItem;
  totalEl.textContent = rupiah(hitungTotal());
}

// Beli Sekarang -> masuk keranjang
document.querySelectorAll(".btn-beli").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    const n = tombol.dataset.nama;
    if (keranjang[n]) {
      keranjang[n].jumlah++;
    } else {
      keranjang[n] = {
        harga: parseInt(tombol.dataset.harga, 10),
        jumlah: 1,
        img: tombol.closest(".product-card").querySelector("img").src
      };
    }
    render();
    toast(n + " masuk keranjang.");
  });
});

// Tombol + / - / Hapus di keranjang
daftar.addEventListener("click", function (e) {
  const aksi = e.target.dataset.aksi;
  const baris = e.target.closest("tr");
  if (!aksi || !baris) return;
  const n = baris.dataset.nama;
  if (aksi === "tambah") keranjang[n].jumlah++;
  if (aksi === "kurang") {
    keranjang[n].jumlah--;
    if (keranjang[n].jumlah <= 0) delete keranjang[n];
  }
  if (aksi === "hapus") delete keranjang[n];
  render();
});

// Kosongkan
document.getElementById("btn-kosongkan").addEventListener("click", function () {
  Object.keys(keranjang).forEach(function (k) { delete keranjang[k]; });
  render();
  tampilkanPesan("Keranjang dikosongkan.", "secondary");
});

// Checkout -> validasi form -> kirim pesanan lewat WhatsApp
document.getElementById("btn-checkout").addEventListener("click", function () {
  const nama = document.getElementById("nama").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const alamat = document.getElementById("alamat").value.trim();

  if (Object.keys(keranjang).length === 0) {
    tampilkanPesan("Keranjang masih kosong, pilih produk dulu.", "warning");
    return;
  }
  tandaiKosong("nama", !nama);
  tandaiKosong("hp", !hp);
  tandaiKosong("alamat", !alamat);
  if (!nama || !hp || !alamat) {
    tampilkanPesan("Lengkapi nama, no. HP, dan alamat pengiriman dulu.", "warning");
    return;
  }
  if (!/^[0-9+\s-]{9,16}$/.test(hp)) {
    tandaiKosong("hp", true);
    tampilkanPesan("Nomor HP tidak valid.", "warning");
    return;
  }

  let teks = "Halo Zahra Store, saya ingin memesan:\n\n";
  Object.keys(keranjang).forEach(function (n, i) {
    const it = keranjang[n];
    teks += (i + 1) + ". " + n + " x" + it.jumlah + " = " + rupiah(it.harga * it.jumlah) + "\n";
  });
  teks += "\nTotal: " + rupiah(hitungTotal());
  teks += "\n\nNama: " + nama + "\nNo. HP: " + hp + "\nAlamat: " + alamat;

  const url = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(teks);

  // Buka WhatsApp lewat link (lebih andal di HP), plus link cadangan
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();

  pesan.className = "alert mt-3 alert-success";
  pesan.textContent = "Pesanan siap dikirim lewat WhatsApp. Jika WhatsApp tidak terbuka, ";
  const cadangan = document.createElement("a");
  cadangan.href = url;
  cadangan.target = "_blank";
  cadangan.rel = "noopener";
  cadangan.textContent = "klik di sini";
  pesan.appendChild(cadangan);
  pesan.appendChild(document.createTextNode("."));
});

// Menu navbar (cadangan jika Bootstrap JS gagal dimuat)
const tombolMenu = document.querySelector(".navbar-toggler");
if (tombolMenu && typeof bootstrap === "undefined") {
  tombolMenu.addEventListener("click", function () {
    document.getElementById("menu").classList.toggle("show");
  });
}

// Filter kategori
document.querySelectorAll(".btn-filter").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    const kategori = tombol.dataset.filter;
    document.querySelectorAll(".btn-filter").forEach(function (b) { b.classList.remove("active"); });
    tombol.classList.add("active");
    document.querySelectorAll(".produk-item").forEach(function (item) {
      item.classList.toggle("d-none", !(kategori === "Semua" || item.dataset.kategori === kategori));
    });
  });
});

render();

// ===== Jadwal buka/tutup (waktu WIB) =====
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function menit(jam) {
  const p = jam.split(":");
  return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
}

function ambilJadwal() {
  const jadwal = {};
  document.querySelectorAll("#jadwal tr[data-hari]").forEach(function (tr) {
    jadwal[tr.dataset.hari] = { buka: tr.dataset.buka, tutup: tr.dataset.tutup };
  });
  return jadwal;
}

function cekStatus() {
  const jadwal = ambilJadwal();
  // Waktu sekarang di zona WIB (Asia/Jakarta)
  const wib = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const hari = wib.getDay();
  const sekarang = wib.getHours() * 60 + wib.getMinutes();
  const j = jadwal[hari];
  let teks, buka = false;

  if (j && sekarang >= menit(j.buka) && sekarang < menit(j.tutup)) {
    buka = true;
    teks = "Buka sekarang, tutup pukul " + j.tutup.replace(":", ".") + " WIB";
  } else {
    // cari jadwal buka berikutnya
    let hariTujuan, jamBuka;
    if (j && sekarang < menit(j.buka)) {
      hariTujuan = "hari ini";
      jamBuka = j.buka;
    } else {
      const besok = (hari + 1) % 7;
      hariTujuan = HARI[besok];
      jamBuka = jadwal[besok].buka;
      if (besok === (hari + 1) % 7) hariTujuan = "besok (" + HARI[besok] + ")";
    }
    teks = "Tutup, buka lagi " + hariTujuan + " pukul " + jamBuka.replace(":", ".") + " WIB";
  }

  ["status-toko", "status-jadwal"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = teks;
    el.classList.remove("is-buka", "is-tutup");
    el.classList.add(buka ? "is-buka" : "is-tutup");
  });

  document.querySelectorAll("#jadwal tr[data-hari]").forEach(function (tr) {
    tr.classList.toggle("hari-ini", parseInt(tr.dataset.hari, 10) === hari);
  });
}

cekStatus();
setInterval(cekStatus, 60000);


// ===== Beli Sekarang: jendela pemesanan =====
const modal = document.getElementById("modal-beli");
const mb = {
  img: document.getElementById("mb-img"),
  nama: document.getElementById("mb-nama-produk"),
  harga: document.getElementById("mb-harga"),
  qty: document.getElementById("mb-qty"),
  total: document.getElementById("mb-total"),
  info: document.getElementById("mb-info")
};
const beli = { nama: "", harga: 0, jumlah: 1 };

function updateModal() {
  mb.qty.textContent = beli.jumlah;
  mb.total.textContent = rupiah(beli.harga * beli.jumlah);
}

function bukaModal(tombol) {
  beli.nama = tombol.dataset.nama;
  beli.harga = parseInt(tombol.dataset.harga, 10);
  beli.jumlah = 1;
  mb.img.src = tombol.closest(".product-card").querySelector("img").src;
  mb.nama.textContent = beli.nama;
  mb.harga.textContent = rupiah(beli.harga);
  mb.info.className = "alert mt-3 mb-0 d-none";
  ["mb-nama", "mb-hp", "mb-alamat"].forEach(function (id) {
    document.getElementById(id).classList.remove("is-invalid");
  });
  updateModal();
  modal.hidden = false;
  document.body.classList.add("modal-open-lock");
  document.getElementById("mb-nama").focus();
}

function tutupModal() {
  modal.hidden = true;
  document.body.classList.remove("modal-open-lock");
}

document.querySelectorAll(".btn-now").forEach(function (t) {
  t.addEventListener("click", function () { bukaModal(t); });
});
modal.addEventListener("click", function (e) {
  if (e.target.dataset.tutup) tutupModal();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !modal.hidden) tutupModal();
});
document.getElementById("mb-tambah").addEventListener("click", function () { beli.jumlah++; updateModal(); });
document.getElementById("mb-kurang").addEventListener("click", function () {
  if (beli.jumlah > 1) { beli.jumlah--; updateModal(); }
});

document.getElementById("mb-pesan").addEventListener("click", function () {
  const nama = document.getElementById("mb-nama").value.trim();
  const hp = document.getElementById("mb-hp").value.trim();
  const alamat = document.getElementById("mb-alamat").value.trim();
  tandaiKosong("mb-nama", !nama);
  tandaiKosong("mb-hp", !hp);
  tandaiKosong("mb-alamat", !alamat);

  if (!nama || !hp || !alamat) {
    mb.info.className = "alert alert-warning mt-3 mb-0";
    mb.info.textContent = "Lengkapi nama, no. HP, dan alamat pengiriman dulu.";
    return;
  }
  if (!/^[0-9+\s-]{9,16}$/.test(hp)) {
    tandaiKosong("mb-hp", true);
    mb.info.className = "alert alert-warning mt-3 mb-0";
    mb.info.textContent = "Nomor HP tidak valid.";
    return;
  }

  const teks = "Halo Zahra Store, saya ingin memesan:\n\n" +
    "1. " + beli.nama + " x" + beli.jumlah + " = " + rupiah(beli.harga * beli.jumlah) +
    "\n\nTotal: " + rupiah(beli.harga * beli.jumlah) +
    "\n\nNama: " + nama + "\nNo. HP: " + hp + "\nAlamat: " + alamat;
  const url = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(teks);

  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();

  mb.info.className = "alert alert-success mt-3 mb-0";
  mb.info.textContent = "Pesanan siap dikirim lewat WhatsApp. Jika tidak terbuka, ";
  const cad = document.createElement("a");
  cad.href = url; cad.target = "_blank"; cad.rel = "noopener"; cad.textContent = "klik di sini";
  mb.info.appendChild(cad);
  mb.info.appendChild(document.createTextNode("."));
});

// ===== Ganti warna tema =====
const TEMA = ["perak", "pink", "ungu", "biru", "emas"];

function pakaiTema(nama) {
  if (TEMA.indexOf(nama) === -1) nama = "pink";
  document.documentElement.setAttribute("data-tema", nama);
  document.querySelectorAll(".tema-dot").forEach(function (d) {
    d.classList.toggle("aktif", d.dataset.tema === nama);
  });
  try { localStorage.setItem("tema-zahra-store", nama); } catch (e) { /* abaikan */ }
}

document.querySelectorAll(".tema-dot").forEach(function (d) {
  d.addEventListener("click", function () { pakaiTema(d.dataset.tema); });
});

let temaAwal = "pink";
try { temaAwal = localStorage.getItem("tema-zahra-store") || "pink"; } catch (e) { /* abaikan */ }
pakaiTema(temaAwal);

// ===== Animasi muncul saat scroll =====
if ("IntersectionObserver" in window) {
  const pengamat = new IntersectionObserver(function (daftarEl) {
    daftarEl.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("tampil");
        pengamat.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".section-title, .produk-item, .langkah, .cart-box, .contact-box, .keunggulan .row > div")
    .forEach(function (el) {
      el.classList.add("reveal");
      pengamat.observe(el);
    });
}