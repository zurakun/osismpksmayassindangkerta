export type Organisasi = "OSIS" | "MPK";

export type Anggota = {
  id: string;
  nama: string;
  jabatan: string;
  jenis: Organisasi;
  divisi?: string;
  foto?: string;
};

export type Proker = {
  id: string;
  judul: string;
  deskripsi?: string;
  status?: string;
  divisi?: string;
  tanggal?: string;
  jenis?: Organisasi;
  unggulan?: boolean;
};

export type JenisDokumen = "file" | "link";

export type Dokumen = {
  id: string;
  judul: string;
  keterangan?: string;
  kategori?: string;
  jenis: JenisDokumen;
  sumber?: string;
  url: string;
  namaFile?: string;
  ekstensi?: string;
  ukuran?: number;
  dibuatPada?: { toDate?: () => Date } | null;
};

export type Dokumentasi = {
  id: string;
  gambar: string;
  judul?: string;
  acara?: string;
  tanggal?: string;
};

export type Berita = {
  id: string;
  judul: string;
  isi: string;
  kategori?: string;
  gambar?: string;
  authorUid?: string;
  authorNama?: string;
  authorUsername?: string;
  authorFoto?: string;
  authorRole?: string;
  authorVerified?: boolean;
  createdAt?: { toDate?: () => Date } | null;
};

export type Pesan = {
  id: string;
  isi: string;
  dibaca?: boolean;
  createdAt?: { toDate?: () => Date } | null;
};

export type Obrolan = {
  id: string;
  username: string;
  namaTampil?: string;
  isi: string;
  anggota?: boolean;
  roleLabel?: string;
  authorVerified?: boolean;
  authorUid?: string;
  authorFoto?: string;
  createdAt?: { toDate?: () => Date } | null;
};

export type Member = {
  id: string;
  nama: string;
  username: string;
  organisasi?: Organisasi;
  role?: string;
  bio?: string;
  foto?: string;
  verified?: boolean;
};
