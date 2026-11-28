import type { Project, ProjectOverrides } from "@/lib/github";

/** Judul/deskripsi pengganti per repo. Deskripsi di GitHub selalu didahulukan. */
export const projectOverrides: ProjectOverrides = {
  todolist: { title: "Todolist, Manajemen Tugas" },
  "cloth-web-master": {
    title: "Toko Online Pakaian",
    description:
      "Toko online PHP & MySQL: katalog pria, wanita, aksesoris, keranjang, checkout, login/sign-up, dan panel admin untuk kelola produk.",
  },
  "weather-app": {
    title: "Weather App",
    description: "Aplikasi cuaca dengan Flutter yang menampilkan kondisi cuaca terkini.",
  },
  "Snake-and-apple": {
    title: "Snake & Apple",
    description: "Game Snake klasik di browser dengan HTML, CSS, dan JavaScript murni.",
  },
};

/** Dipakai bila GitHub tidak bisa diakses atau belum ada repo bertopik `portfolio`. */
export const fallbackProjects: Project[] = [
  {
    repo: "todolist",
    title: "Todolist, Manajemen Tugas",
    description:
      "Aplikasi manajemen tugas (Flask + MySQL) dengan 3 peran pengguna, assign/transfer tugas, deadline, prioritas, riwayat, dan dashboard statistik.",
    language: "Python",
    url: "https://github.com/PrimiMiulini/todolist",
    demo: null,
  },
  {
    repo: "cloth-web-master",
    title: "Toko Online Pakaian",
    description: projectOverrides["cloth-web-master"].description!,
    language: "PHP",
    url: "https://github.com/PrimiMiulini/cloth-web-master",
    demo: "https://cloth-web-master.vercel.app",
  },
  {
    repo: "weather-app",
    title: "Weather App",
    description: projectOverrides["weather-app"].description!,
    language: "Dart",
    url: "https://github.com/PrimiMiulini/weather-app",
    demo: null,
  },
  {
    repo: "Snake-and-apple",
    title: "Snake & Apple",
    description: projectOverrides["Snake-and-apple"].description!,
    language: "JavaScript",
    url: "https://github.com/PrimiMiulini/Snake-and-apple",
    demo: "https://snake-game-eight-puce.vercel.app",
  },
];
