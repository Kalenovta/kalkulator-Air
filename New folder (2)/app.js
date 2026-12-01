// Data disimpan dalam Array of Objects, bukan database.
const dataFasilitas = [
  { id: 1, nama: "Keran Toilet", kategori: "Toilet", q: 6, t: 2, f: 4, n: 30 },
  { id: 2, nama: "Keran Kantin", kategori: "Kantin", q: 5, t: 3, f: 5, n: 25 },
  { id: 3, nama: "Selang Taman", kategori: "Taman", q: 8, t: 10, f: 2, n: 2 },
  { id: 4, nama: "Wastafel Lab", kategori: "Laboratorium", q: 4, t: 2, f: 3, n: 20 }
];

let idBerikutnya = 5;
const hariEfektif = 22;

// Menghitung volume air: V = Q x t x f x n
function hitungVolume(data) {
  return data.q * data.t * data.f * data.n;
}

function tentukanStatus(volume) {
  if (volume >= 2000) {
    return '<span class="status-boros">Boros</span>';
  } else if (volume >= 1000) {
    return '<span class="status-waspada">Waspada</span>';
  } else {
    return '<span class="status-aman">Aman</span>';
  }
}

function tampilkanData() {
  const kataKunci = document.getElementById("pencarian").value.toLowerCase();
  const kategori = document.getElementById("filterKategori").value;

  const dataTampil = dataFasilitas.filter(function(data) {
    const cocokNama = data.nama.toLowerCase().includes(kataKunci);
    const cocokKategori = kategori === "Semua" || data.kategori === kategori;
    return cocokNama && cocokKategori;
  });

  const tabel = document.getElementById("tabelFasilitas");
  tabel.innerHTML = "";

  dataTampil.forEach(function(data) {
    const volume = hitungVolume(data);
    tabel.innerHTML += `
      <tr>
        <td>${data.nama}</td>
        <td>${data.kategori}</td>
        <td>${data.q} L/mnt</td>
        <td>${data.t} menit</td>
        <td>${data.f} kali</td>
        <td>${data.n} orang</td>
        <td>${volume.toLocaleString("id-ID")} L</td>
        <td>${tentukanStatus(volume)}</td>
        <td><button onclick="hapusData(${data.id})">Hapus</button></td>
      </tr>`;
  });

  tampilkanRingkasan();
  tampilkanPilihan();
  tampilkanGrafik();
  simulasi();
}

function tampilkanRingkasan() {
  const total = dataFasilitas.reduce(function(jumlah, data) {
    return jumlah + hitungVolume(data);
  }, 0);

  document.getElementById("totalHarian").textContent = total.toLocaleString("id-ID");
  document.getElementById("totalBulanan").textContent = (total * hariEfektif / 1000).toFixed(2);
  document.getElementById("jumlahFasilitas").textContent = dataFasilitas.length;

  const peringatan = dataFasilitas.filter(function(data) {
    return hitungVolume(data) >= 1000;
  });
  document.getElementById("jumlahPeringatan").textContent = peringatan.length;

  if (dataFasilitas.length === 0) {
    document.getElementById("rekomendasi").textContent = "Belum ada fasilitas. Silakan tambahkan data.";
    return;
  }

  const terbesar = [...dataFasilitas].sort(function(a, b) {
    return hitungVolume(b) - hitungVolume(a);
  })[0];

  document.getElementById("rekomendasi").textContent =
    "Penggunaan air terbesar terdapat pada " + terbesar.nama +
    " sebanyak " + hitungVolume(terbesar).toLocaleString("id-ID") +
    " liter per hari. Periksa kemungkinan kebocoran atau durasi penggunaan yang terlalu lama.";
}

function tampilkanPilihan() {
  const pilihan = document.getElementById("pilihFasilitas");
  const nilaiLama = pilihan.value;
  pilihan.innerHTML = "";

  dataFasilitas.forEach(function(data) {
    pilihan.innerHTML += `<option value="${data.id}">${data.nama}</option>`;
  });

  if (dataFasilitas.some(data => String(data.id) === nilaiLama)) {
    pilihan.value = nilaiLama;
  }
}

function simulasi() {
  const id = Number(document.getElementById("pilihFasilitas").value);
  const data = dataFasilitas.find(function(item) {
    return item.id === id;
  });

  if (!data) {
    document.getElementById("nilaiDurasi").textContent = "-";
    document.getElementById("volumeBaru").textContent = "0";
    document.getElementById("perubahan").textContent = "-";
    return;
  }

  const durasiBaru = parseFloat(document.getElementById("sliderDurasi").value);
  const volumeLama = hitungVolume(data);
  const volumeBaru = data.q * durasiBaru * data.f * data.n;
  const selisih = volumeLama - volumeBaru;
  const persen = volumeLama === 0 ? 0 : (selisih / volumeLama) * 100;

  document.getElementById("nilaiDurasi").textContent = durasiBaru;
  document.getElementById("volumeBaru").textContent = volumeBaru.toLocaleString("id-ID");
  document.getElementById("perubahan").textContent = persen.toFixed(1) + "%";
}

function tampilkanGrafik() {
  const tempatGrafik = document.getElementById("grafik");
  tempatGrafik.innerHTML = "";

  if (dataFasilitas.length === 0) return;

  const nilaiTerbesar = Math.max(...dataFasilitas.map(hitungVolume), 1);

  dataFasilitas.forEach(function(data) {
    const volume = hitungVolume(data);
    const tinggi = (volume / nilaiTerbesar) * 120;

    tempatGrafik.innerHTML += `
      <div class="batang">
        <div class="batang-isi" style="height:${tinggi}px"></div>
        <span>${data.nama}</span>
        <br><b>${volume.toLocaleString("id-ID")} L</b>
      </div>`;
  });

  // Regresi linear sederhana antara durasi dan volume.
  if (dataFasilitas.length >= 2) {
    const n = dataFasilitas.length;
    const jumlahX = dataFasilitas.reduce((a, d) => a + d.t, 0);
    const jumlahY = dataFasilitas.reduce((a, d) => a + hitungVolume(d), 0);
    const jumlahXY = dataFasilitas.reduce((a, d) => a + d.t * hitungVolume(d), 0);
    const jumlahX2 = dataFasilitas.reduce((a, d) => a + d.t * d.t, 0);
    const penyebut = n * jumlahX2 - jumlahX * jumlahX;

    if (penyebut !== 0) {
      const m = (n * jumlahXY - jumlahX * jumlahY) / penyebut;
      const c = (jumlahY - m * jumlahX) / n;
      document.getElementById("persamaan").textContent =
        "Persamaan linear: f(x) = " + m.toFixed(2) + "x + " + c.toFixed(2);
    } else {
      document.getElementById("persamaan").textContent =
        "Persamaan linear tidak dapat dihitung karena durasi semua data sama.";
    }
  } else {
    document.getElementById("persamaan").textContent =
      "Tambahkan minimal dua fasilitas untuk menghitung persamaan linear.";
  }
}

function hapusData(id) {
  const index = dataFasilitas.findIndex(data => data.id === id);
  if (index !== -1) {
    dataFasilitas.splice(index, 1);
    tampilkanData();
  }
}

document.getElementById("formFasilitas").addEventListener("submit", function(event) {
  event.preventDefault();

  const dataBaru = {
    id: idBerikutnya++,
    nama: document.getElementById("nama").value.trim(),
    kategori: document.getElementById("kategori").value,
    q: parseFloat(document.getElementById("debit").value),
    t: parseFloat(document.getElementById("durasi").value),
    f: parseFloat(document.getElementById("frekuensi").value),
    n: parseFloat(document.getElementById("pengguna").value)
  };

  if (!dataBaru.nama ||
      ![dataBaru.q, dataBaru.t, dataBaru.f, dataBaru.n].every(Number.isFinite) ||
      dataBaru.q <= 0 || dataBaru.t <= 0 || dataBaru.f <= 0 || dataBaru.n <= 0) {
    alert("Masukkan data dengan benar. Semua angka harus lebih dari 0.");
    return;
  }

  dataFasilitas.push(dataBaru);
  this.reset();
  tampilkanData();
  document.getElementById("pilihFasilitas").value = dataBaru.id;
  document.getElementById("sliderDurasi").value = dataBaru.t;
  simulasi();
});

document.getElementById("pencarian").addEventListener("input", tampilkanData);
document.getElementById("filterKategori").addEventListener("change", tampilkanData);
document.getElementById("pilihFasilitas").addEventListener("change", function() {
  const data = dataFasilitas.find(item => item.id === Number(this.value));
  if (data) document.getElementById("sliderDurasi").value = Math.min(30, Math.max(1, data.t));
  simulasi();
});
document.getElementById("sliderDurasi").addEventListener("input", simulasi);

// Menampilkan data pertama kali saat halaman dibuka.
tampilkanData();
