import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Ketentuan penggunaan situs OSIS & MPK SMA YAS Sindangkerta: pesan aspirasi anonim, akun anggota, konten, dan informasi kegiatan.",
};

type Bagian = {
  judul: string;
  paragraf?: string[];
  poin?: string[];
};

const BAGIAN: Bagian[] = [
  {
    judul: "Tentang Layanan",
    paragraf: [
      "Situs ini adalah media digital resmi OSIS dan MPK SMA YAS Sindangkerta. Situs dibuat dalam rangka menjalankan program kerja Ketua MPK, dengan fungsi utama memudahkan seluruh siswa dalam menyampaikan aspirasi, memperoleh informasi tentang OSIS dan MPK, serta memantau berita terbaru, program kerja, dan dokumentasi kegiatan.",
      "Melalui situs ini, siswa dapat mengirimkan pesan atau masukan secara anonim, melihat struktur pengurus beserta visi dan misi masing-masing organisasi, mengikuti perkembangan program kerja, dan membaca pengumuman serta kabar kegiatan terbaru dari pengurus.",
      "Seluruh informasi pada situs bersifat informatif untuk keperluan kegiatan kesiswaan. Apabila terdapat perbedaan antara informasi di situs dengan pengumuman resmi dari pihak sekolah, pengumuman resmi sekolah yang berlaku.",
    ],
  },
  {
    judul: "Pesan Anonim dan Aspirasi Siswa",
    paragraf: [
      "Fitur pesan anonim memungkinkan siswa menyampaikan saran, kritik, atau ide kegiatan tanpa perlu membuat akun atau menyebutkan nama. Pesan yang masuk diteruskan ke dashboard pengurus untuk dibaca dan ditindaklanjuti sesuai kebutuhan.",
    ],
    poin: [
      "Pengirim bertanggung jawab sepenuhnya atas isi pesan yang dikirimkan.",
      "Dilarang mengirimkan ujaran kebencian atau konten bermuatan SARA, fitnah, pencemaran nama baik, ancaman, atau ajakan melanggar hukum dan tata tertib sekolah.",
      "Dilarang mencantumkan data pribadi orang lain, seperti nomor telepon, alamat rumah, atau akun media sosial pribadi.",
      "Dilarang mengirimkan pesan berulang (spam), iklan, atau pesan yang tidak berkaitan dengan kepentingan siswa dan sekolah.",
      "Pengurus berhak untuk tidak menindaklanjuti, mengabaikan, atau menghapus pesan yang melanggar ketentuan ini tanpa pemberitahuan sebelumnya.",
    ],
  },
  {
    judul: "Akun dan Akses Anggota",
    paragraf: [
      "Halaman profil dan dashboard hanya dapat diakses oleh pengurus dan anggota terdaftar. Pembuatan akun dilakukan melalui kode undangan yang diterbitkan pengurus, dan setiap anggota hanya memiliki satu akun aktif.",
    ],
    poin: [
      "Anggota wajib menjaga kerahasiaan kata sandi akunnya dan bertanggung jawab atas seluruh aktivitas yang dilakukan melalui akun tersebut.",
      "Data profil, seperti nama, jabatan, dan bio, harus akurat serta sesuai dengan ketentuan sekolah.",
      "Anggota dilarang meminjamkan akun kepada pihak yang tidak terdaftar, membagikan kode undangan, atau menggunakan akun orang lain.",
    ],
  },
  {
    judul: "Konten dari Anggota",
    paragraf: [
      "Berita, dokumentasi, dan program kerja yang diterbitkan melalui akun anggota menjadi tanggung jawab penulis atau pengunggahnya. Pastikan setiap konten yang diterbitkan sesuai dengan kegiatan organisasi dan tidak bertentangan dengan tata tertib sekolah.",
      "Foto dan dokumen yang diunggah harus merupakan dokumentasi kegiatan yang sah untuk dipublikasikan. OSIS dan MPK berhak mengubah atau menghapus konten yang dianggap tidak pantas, tidak relevan, atau berpotensi menimbulkan permasalahan.",
    ],
  },
  {
    judul: "Informasi, Berita, dan Dokumentasi",
    paragraf: [
      "Jadwal pelaksanaan, status program kerja, dan isi berita pada situs dapat berubah sewaktu-waktu mengikuti perkembangan kegiatan di lapangan. Siswa disarankan untuk memeriksa halaman berita dan program kerja secara berkala agar tidak tertinggal informasi terbaru.",
    ],
  },
  {
    judul: "Hak atas Logo dan Dokumentasi",
    paragraf: [
      "Logo, teks, dan foto dokumentasi pada situs merupakan milik OSIS dan MPK SMA YAS Sindangkerta serta Sekolah. Konten tersebut boleh dibagikan untuk keperluan informasi dengan menyebutkan sumbernya, dan dilarang mengubah isinya untuk kepentingan pribadi atau komersial tanpa izin pengurus.",
    ],
  },
  {
    judul: "Larangan Penggunaan Layanan",
    poin: [
      "Mengganggu, membebani, atau merusak sistem dan ketersediaan layanan situs.",
      "Mencoba mengakses dashboard admin, panel pengaturan, atau area lain yang bukan untuk publik tanpa izin.",
      "Mengirimkan spam, pesan berulang, atau tautan berbahaya.",
      "Melakukan pengambilan data otomatis secara berlebihan atau menyalahgunakan fitur yang tersedia.",
    ],
  },
  {
    judul: "Privasi Secara Singkat",
    paragraf: [
      "Fitur pesan anonim tidak meminta nama, alamat email, atau nomor kontak pengirim. Oleh karena itu, jangan menuliskan data pribadi apa pun di dalam pesan. Data akun anggota hanya digunakan untuk pengelolaan profil anggota dan akses ke dashboard pengurus.",
    ],
  },
  {
    judul: "Perubahan Ketentuan",
    paragraf: [
      "Ketentuan ini dapat berubah sewaktu-waktu mengikuti kebutuhan layanan dan arahan sekolah. Perubahan berlaku sejak ditampilkan pada halaman ini. Pengguna disarankan untuk memeriksa halaman ini secara berkala, dan melanjutkan penggunaan situs berarti menyetujui ketentuan yang berlaku terbaru.",
    ],
  },
  {
    judul: "Hubungi Pengurus",
    paragraf: [
      "Apabila terdapat pertanyaan mengenai ketentuan ini atau penggunaan situs, siswa dapat menyampaikannya melalui fitur Kirim Pesan, atau langsung menghubungi pengurus OSIS dan MPK di lingkungan sekolah.",
    ],
  },
];

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Syarat dan Ketentuan</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Ketentuan penggunaan situs.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Halaman ini berisi aturan penggunaan situs OSIS &amp; MPK SMA YAS Sindangkerta.
          Dengan mengakses atau menggunakan situs ini, kamu dianggap telah membaca dan
          menyetujui ketentuan berikut.
        </p>
        <p className="mt-3 text-sm text-muted">Berlaku sejak Desember 2026.</p>
      </div>

      <div className="reveal mt-10 max-w-3xl">
        {BAGIAN.map((bagian, indeks) => (
          <section key={bagian.judul} aria-labelledby={`syarat-${indeks}`} className="mt-10 first:mt-0">
            <h2
              id={`syarat-${indeks}`}
              className="font-display text-xl font-extrabold tracking-[-0.02em] text-ink md:text-2xl"
            >
              {indeks + 1}. {bagian.judul}
            </h2>
            {bagian.paragraf?.map((paragraf, i) => (
              <p key={i} className="mt-3 text-[15px] leading-relaxed text-muted md:text-base">
                {paragraf}
              </p>
            ))}
            {bagian.poin && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-osis md:text-base">
                {bagian.poin.map((poin, i) => (
                  <li key={i}>{poin}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="mt-12 rounded-[24px] border border-line/80 bg-surface p-6 shadow-soft">
          <p className="text-sm leading-relaxed text-muted">
            Punya pertanyaan soal ketentuan ini? Sampaikan lewat{" "}
            <Link href="/pesan" className="font-semibold text-osis underline-offset-4 hover:underline">
              Kirim Pesan
            </Link>{" "}
            atau temui langsung pengurus OSIS dan MPK.
          </p>
        </div>
      </div>
    </section>
  );
}
