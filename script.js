const app = document.getElementById("app");

const judul = document.createElement("h2");
judul.textContent = "Selamat datang di DailyBoard!";
app.appendChild(judul);

const tugas = document.createElement("section");
tugas.innerHTML = "<h2>Tugas</h2>";

const catatan = document.createElement("section");
catatan.innerHTML = "<h2>Catatan</h2>";

const cuaca = document.createElement("section");
cuaca.innerHTML = "<h2>Cuaca</h2>";

app.appendChild(tugas);
app.appendChild(catatan);
app.appendChild(cuaca);

const toolbar = document.createElement("div");
toolbar.className = "toolbar";

const cariTugas = document.createElement("input");
cariTugas.id = "cari-tugas";
cariTugas.type = "text";
cariTugas.placeholder = "Cari tugas...";

const tombolTema = document.createElement("button");
tombolTema.id = "toggle-tema";
tombolTema.textContent = "Dark Mode";

toolbar.appendChild(cariTugas);
toolbar.appendChild(tombolTema);

app.insertBefore(toolbar, app.firstChild);

let daftarTugas = [];

const input = document.createElement("input");
input.placeholder = "Masukan nama tugas";

const tombol = document.createElement("button");
tombol.textContent = "Tambahkan";

tugas.appendChild(input);
tugas.appendChild(tombol);

const daftar = document.createElement("ul");
daftar.id = "daftar-tugas";

tugas.appendChild(daftar);

const labelFilter = document.createElement("span");
labelFilter.textContent = "Filter: ";

const tombolSemua = document.createElement("button");
tombolSemua.textContent = "Semua";

const tombolSelesai = document.createElement("button");
tombolSelesai.textContent = "Selesai";

const tombolBelumSelesai = document.createElement("button");
tombolBelumSelesai.textContent = "Belum Selesai";

tugas.appendChild(labelFilter);
tugas.appendChild(tombolSemua);
tugas.appendChild(tombolSelesai);
tugas.appendChild(tombolBelumSelesai);

function validasiInput(nilai, maksimal = 100) {
  if (nilai.trim() === "") {
    alert("Input tidak boleh kosong!");
    return false;
  }

  if (nilai.trim().length > maksimal) {
    alert(`Input maksimal ${maksimal} karakter!`);
    return false;
  }

  return true;
}

function simpanKeStorage() {
  localStorage.setItem(
    "daftarTugas",
    JSON.stringify(daftarTugas)
  );
}

function muatDariStorage() {
  const data = localStorage.getItem("daftarTugas");
  daftarTugas = data ? JSON.parse(data) : [];
}

function tambahTugas(nama) {
  if (!validasiInput(nama)) {
    return;
  }

  daftarTugas.push({
    id: Date.now(),
    nama: nama.trim(),
    selesai: false
  });

  simpanKeStorage();
  renderTugas();

  input.value = "";
}

function hapusTugas(id) {
  daftarTugas = daftarTugas.filter((tugas) => {
    return tugas.id !== id;
  });

  simpanKeStorage();
  renderTugas();
}

function toggleSelesai(id) {
  daftarTugas = daftarTugas.map((tugas) => {
    if (tugas.id === id) {
      return {
        ...tugas,
        selesai: !tugas.selesai
      };
    }

    return tugas;
  });

  simpanKeStorage();
  renderTugas();
}

function editTugas(id, namaBaru) {
  if (!validasiInput(namaBaru)) {
    return;
  }

  daftarTugas = daftarTugas.map((tugas) => {
    return tugas.id === id
      ? {
          ...tugas,
          nama: namaBaru.trim()
        }
      : tugas;
  });

  simpanKeStorage();
  renderTugas();
}

function renderTugas(filter = "semua") {
  daftar.innerHTML = "";

  const kataPencarian = cariTugas.value
    .trim()
    .toLowerCase();

  const tugasTersaring = daftarTugas.filter((tugasData) => {
    if (
      filter === "selesai" &&
      !tugasData.selesai
    ) {
      return false;
    }

    if (
      filter === "belum selesai" &&
      tugasData.selesai
    ) {
      return false;
    }

    if (
      kataPencarian !== "" &&
      !tugasData.nama
        .toLowerCase()
        .includes(kataPencarian)
    ) {
      return false;
    }

    return true;
  });

  tugasTersaring.forEach((tugasData) => {
    const li = document.createElement("li");

    li.className = "tugas-item";
    li.dataset.id = tugasData.id;
    li.draggable = true;

    const namaTugas = document.createElement("span");

    namaTugas.textContent = tugasData.nama;

    namaTugas.style.textDecoration =
      tugasData.selesai
        ? "line-through"
        : "none";

    const tombolStatus = document.createElement("button");

    tombolStatus.textContent =
      tugasData.selesai
        ? "Batalkan"
        : "Selesai";

    tombolStatus.addEventListener("click", (event) => {
      event.stopPropagation();

      toggleSelesai(tugasData.id);
    });

    const tombolHapus = document.createElement("button");

    tombolHapus.textContent = "Hapus";

    tombolHapus.addEventListener("click", (event) => {
      event.stopPropagation();

      hapusTugas(tugasData.id);
    });

    li.addEventListener("dblclick", (event) => {
      if (event.target.tagName === "BUTTON") {
        return;
      }

      const namaBaru = prompt(
        "Ubah nama tugas:",
        tugasData.nama
      );

      if (namaBaru !== null) {
        editTugas(
          tugasData.id,
          namaBaru
        );
      }
    });

    li.addEventListener("dragstart", (event) => {
      event.dataTransfer.effectAllowed = "move";

      event.dataTransfer.setData(
        "text/plain",
        String(tugasData.id)
      );

      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    li.appendChild(namaTugas);
    li.appendChild(tombolStatus);
    li.appendChild(tombolHapus);

    daftar.appendChild(li);
  });

  aktifkanDragDrop();
}

function aktifkanDragDrop() {
  const itemTugas =
    document.querySelectorAll(".tugas-item");

  itemTugas.forEach((item) => {
    item.addEventListener("dragover", (event) => {
      event.preventDefault();

      const dragging =
        document.querySelector(".dragging");

      if (
        !dragging ||
        dragging === item
      ) {
        return;
      }

      const rect =
        item.getBoundingClientRect();

      const posisiMouse =
        event.clientY - rect.top;

      const tengah =
        rect.height / 2;

      if (posisiMouse < tengah) {
        daftar.insertBefore(
          dragging,
          item
        );
      } else {
        daftar.insertBefore(
          dragging,
          item.nextSibling
        );
      }
    });
  });

  daftar.addEventListener("drop", (event) => {
    event.preventDefault();

    const dragging =
      document.querySelector(".dragging");

    if (!dragging) {
      return;
    }

    const itemBaru =
      Array.from(
        daftar.querySelectorAll(".tugas-item")
      );

    const urutanBaru =
      itemBaru.map((item) => {
        return Number(item.dataset.id);
      });

    const tugasBaru = [];

    urutanBaru.forEach((idTugas) => {
      const tugasDitemukan =
        daftarTugas.find(
          (tugas) =>
            tugas.id === idTugas
        );

      if (tugasDitemukan) {
        tugasBaru.push(tugasDitemukan);
      }
    });

    daftarTugas.forEach((tugasLama) => {
      const sudahAda =
        tugasBaru.some(
          (tugasBaruItem) =>
            tugasBaruItem.id ===
            tugasLama.id
        );

      if (!sudahAda) {
        tugasBaru.push(tugasLama);
      }
    });

    daftarTugas = tugasBaru;

    simpanKeStorage();
    renderTugas();
  });
}

tombol.addEventListener("click", () => {
  tambahTugas(input.value);
});

tombolSemua.addEventListener("click", () => {
  renderTugas("semua");
});

tombolSelesai.addEventListener("click", () => {
  renderTugas("selesai");
});

tombolBelumSelesai.addEventListener("click", () => {
  renderTugas("belum selesai");
});

cariTugas.addEventListener("input", () => {
  renderTugas();
});

let daftarCatatan = [];

function simpanCatatanKeStorage() {
  localStorage.setItem(
    "daftarCatatan",
    JSON.stringify(daftarCatatan)
  );
}

function muatCatatanDariStorage() {
  const data =
    localStorage.getItem("daftarCatatan");

  daftarCatatan =
    data
      ? JSON.parse(data)
      : [];
}

const formCatatan =
  document.createElement("form");

const textareaCatatan =
  document.createElement("textarea");

textareaCatatan.placeholder =
  "Tulis catatan cepat...";

textareaCatatan.maxLength = 500;

const tombolTambahCatatan =
  document.createElement("button");

tombolTambahCatatan.type = "submit";
tombolTambahCatatan.textContent =
  "Tambah Catatan";

formCatatan.appendChild(
  textareaCatatan
);

formCatatan.appendChild(
  tombolTambahCatatan
);

catatan.appendChild(formCatatan);

const daftarCatatanElement =
  document.createElement("div");

daftarCatatanElement.id =
  "daftar-catatan";

catatan.appendChild(
  daftarCatatanElement
);

function tambahCatatan(isi) {
  if (!validasiInput(isi, 500)) {
    return;
  }

  daftarCatatan.push({
    id: Date.now(),
    isi: isi.trim(),
    tanggal:
      new Date().toLocaleDateString(
        "id-ID"
      )
  });

  simpanCatatanKeStorage();
  renderCatatan();

  textareaCatatan.value = "";
}

function hapusCatatan(id) {
  daftarCatatan =
    daftarCatatan.filter(
      (catatanData) => {
        return catatanData.id !== id;
      }
    );

  simpanCatatanKeStorage();
  renderCatatan();
}

function editCatatan(id, isiBaru) {
  if (!validasiInput(isiBaru, 500)) {
    return;
  }

  daftarCatatan =
    daftarCatatan.map(
      (catatanData) => {
        return catatanData.id === id
          ? {
              ...catatanData,
              isi: isiBaru.trim()
            }
          : catatanData;
      }
    );

  simpanCatatanKeStorage();
  renderCatatan();
}

function renderCatatan() {
  daftarCatatanElement.innerHTML = "";

  daftarCatatan.forEach(
    (catatanData) => {
      const kartu =
        document.createElement("div");

      kartu.className =
        "catatan-item";

      const isi =
        document.createElement("p");

      isi.textContent =
        catatanData.isi;

      const tanggal =
        document.createElement("small");

      tanggal.textContent =
        catatanData.tanggal;

      const tombolHapus =
        document.createElement("button");

      tombolHapus.textContent =
        "Hapus";

      tombolHapus.addEventListener(
        "click",
        () => {
          hapusCatatan(
            catatanData.id
          );
        }
      );

      kartu.addEventListener(
        "dblclick",
        () => {
          const isiBaru =
            prompt(
              "Ubah catatan:",
              catatanData.isi
            );

          if (isiBaru !== null) {
            editCatatan(
              catatanData.id,
              isiBaru
            );
          }
        }
      );

      kartu.appendChild(isi);
      kartu.appendChild(tanggal);
      kartu.appendChild(tombolHapus);

      daftarCatatanElement.appendChild(
        kartu
      );
    }
  );
}

formCatatan.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    tambahCatatan(
      textareaCatatan.value
    );
  }
);

async function ambilKutipan() {
  const kutipan =
    document.getElementById(
      "kutipan-harian"
    );

  kutipan.textContent =
    "Memuat kutipan...";

  try {
    const res =
      await fetch(
        "https://api.quotable.io/random"
      );

    if (!res.ok) {
      throw new Error("Error");
    }

    const data =
      await res.json();

    kutipan.textContent =
      `"${data.content}" - ${data.author}`;
  } catch (error) {
    console.error(error);

    kutipan.textContent =
      "Kutipan gagal dimuat";
  }
}

const kutipanSection =
  document.createElement("section");

kutipanSection.innerHTML = `
  <h2>Kutipan Hari Ini</h2>
  <p id="kutipan-harian">
    Memuat kutipan...
  </p>
`;

app.appendChild(
  kutipanSection
);

const formCuaca =
  document.createElement("form");

const inputKota =
  document.createElement("input");

inputKota.type = "text";
inputKota.placeholder =
  "Masukkan nama kota";
inputKota.value = "Jakarta";

const tombolCuaca =
  document.createElement("button");

tombolCuaca.type = "submit";
tombolCuaca.textContent =
  "Cek Cuaca";

const infoCuaca =
  document.createElement("div");

infoCuaca.id = "info-cuaca";

infoCuaca.textContent =
  "Masukkan nama kota untuk melihat cuaca.";

formCuaca.appendChild(
  inputKota
);

formCuaca.appendChild(
  tombolCuaca
);

cuaca.appendChild(
  formCuaca
);

cuaca.appendChild(
  infoCuaca
);

async function ambilCuaca(kota) {
  if (kota.trim() === "") {
    infoCuaca.textContent =
      "Nama kota tidak boleh kosong.";

    return;
  }

  infoCuaca.textContent =
    "Memuat cuaca...";

  try {
    const geoRes =
      await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          kota
        )}&count=1&language=id&format=json`
      );

    if (!geoRes.ok) {
      throw new Error(
        "Gagal mencari kota."
      );
    }

    const geoData =
      await geoRes.json();

    if (
      !geoData.results ||
      geoData.results.length === 0
    ) {
      throw new Error(
        "Kota tidak ditemukan."
      );
    }

    const lokasi =
      geoData.results[0];

    const weatherRes =
      await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lokasi.latitude}&longitude=${lokasi.longitude}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`
      );

    if (!weatherRes.ok) {
      throw new Error(
        "Gagal mengambil data cuaca."
      );
    }

    const weatherData =
      await weatherRes.json();

    const suhu =
      weatherData.current
        .temperature_2m;

    const angin =
      weatherData.current
        .wind_speed_10m;

    const kode =
      weatherData.current
        .weather_code;

    infoCuaca.innerHTML = `
      <div class="cuaca-card">
        <h3>${lokasi.name}</h3>
        <p>${suhu}°C</p>
        <p>${deskripsiCuaca(kode)}</p>
        <p>Kecepatan angin: ${angin} km/jam</p>
      </div>
    `;
  } catch (error) {
    console.error(error);

    infoCuaca.textContent =
      `Gagal memuat cuaca: ${error.message}`;
  }
}

function deskripsiCuaca(kode) {
  const kondisi = {
    0: "Cerah",
    1: "Cerah berawan",
    2: "Berawan sebagian",
    3: "Mendung",
    45: "Berkabut",
    48: "Kabut tebal",
    51: "Gerimis ringan",
    53: "Gerimis",
    55: "Gerimis lebat",
    61: "Hujan ringan",
    63: "Hujan",
    65: "Hujan lebat",
    71: "Salju ringan",
    73: "Salju",
    75: "Salju lebat",
    80: "Hujan lokal",
    81: "Hujan",
    82: "Hujan sangat lebat",
    95: "Badai petir",
    96: "Badai petir dengan hujan es",
    99: "Badai petir dengan hujan es lebat"
  };

  return (
    kondisi[kode] ||
    "Kondisi cuaca tidak diketahui"
  );
}

formCuaca.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    ambilCuaca(
      inputKota.value
    );
  }
);

function muatTema() {
  const tema =
    localStorage.getItem("tema");

  if (tema === "gelap") {
    document.body.classList.add(
      "dark-mode"
    );

    tombolTema.textContent =
      "Light Mode";
  } else {
    document.body.classList.remove(
      "dark-mode"
    );

    tombolTema.textContent =
      "Dark Mode";
  }
}

tombolTema.addEventListener(
  "click",
  () => {
    document.body.classList.toggle(
      "dark-mode"
    );

    const modeAktif =
      document.body.classList.contains(
        "dark-mode"
      );

    localStorage.setItem(
      "tema",
      modeAktif
        ? "gelap"
        : "terang"
    );

    tombolTema.textContent =
      modeAktif
        ? "Light Mode"
        : "Dark Mode";
  }
);

const status =
  document.createElement("p");

status.id = "status";

app.appendChild(status);

async function muatSemuaWidget() {
  status.textContent =
    "Memuat data...";

  try {
    await Promise.all([
      ambilKutipan(),
      ambilCuaca(
        inputKota.value
      )
    ]);

    status.textContent =
      "Data berhasil dimuat";
  } catch (error) {
    console.error(error);

    status.textContent =
      "Gagal memuat beberapa widget.";
  }
}

window.addEventListener(
  "DOMContentLoaded",
  () => {
    muatDariStorage();
    renderTugas();

    muatCatatanDariStorage();
    renderCatatan();

    muatTema();

    muatSemuaWidget();
  }
);
