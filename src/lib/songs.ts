export type SongId = "sabilulungan" | "mojang-priangan";

export interface SongStep {
  noteId: string;
  audioNoteId?: string;
  audioFrequency?: number;
  durationBeats: number;
  holdBeats: number;
  lyric: string;
  harmonyIds?: readonly string[];
}

export interface SongDefinition {
  id: SongId;
  title: string;
  bpm: number;
  steps: readonly SongStep[];
}

const SABILULUNGAN_STEPS: readonly SongStep[] = [
  // Bait 1: Sabilulungan, dasar gotong royong (5 5 5 4 5 | 1 5 4 3 4 5)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, dasar gotong royong", harmonyIds: ["E4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "A3", durationBeats: 2.0, holdBeats: 1.65, lyric: "Sabilulungan, dasar gotong royong", harmonyIds: ["C4", "E4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, dasar gotong royong", harmonyIds: ["A3", "C4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, dasar gotong royong" },
  { noteId: "A3", durationBeats: 1.5, holdBeats: 1.25, lyric: "Sabilulungan, dasar gotong royong", harmonyIds: ["E4"] },

  // Bait 2: Sabilulungan, sifat silih rojong (5 5 4 3 2 | 3 2 1 5' 1 2)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, sifat silih rojong", harmonyIds: ["C4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "E4", durationBeats: 2.0, holdBeats: 1.65, lyric: "Sabilulungan, sifat silih rojong", harmonyIds: ["A3", "C4"] },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong", harmonyIds: ["F4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong", harmonyIds: ["C4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, sifat silih rojong" },
  { noteId: "E4", durationBeats: 1.5, holdBeats: 1.25, lyric: "Sabilulungan, sifat silih rojong", harmonyIds: ["A3", "C4"] },

  // Bait 3: Sabilulungan, genteng ulah potong (2 2 1 5 4 | 5 4 3 5' 1 2)
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, genténg ulah potong", harmonyIds: ["A3"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "B3", durationBeats: 2.0, holdBeats: 1.65, lyric: "Sabilulungan, genténg ulah potong", harmonyIds: ["E4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong", harmonyIds: ["F4"] },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong", harmonyIds: ["F4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, genténg ulah potong" },
  { noteId: "E4", durationBeats: 1.5, holdBeats: 1.25, lyric: "Sabilulungan, genténg ulah potong", harmonyIds: ["A3", "C4"] },

  // Bait 4: Sabilulungan, persatuan tembong (3 3 3 2 3 | 2 1 2 3 4 5)
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, persatuan témbong", harmonyIds: ["F4"] },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "C4", durationBeats: 2.0, holdBeats: 1.65, lyric: "Sabilulungan, persatuan témbong", harmonyIds: ["A3", "E4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong", harmonyIds: ["A3"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sabilulungan, persatuan témbong" },
  { noteId: "A3", durationBeats: 1.5, holdBeats: 1.25, lyric: "Sabilulungan, persatuan témbong", harmonyIds: ["C4", "E4"] },

  // Reff 1: Tohaga rohaka (2 1 5 | 2 1 5)
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Tohaga rohaka", harmonyIds: ["A3"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Tohaga rohaka" },
  { noteId: "A3", durationBeats: 1.0, holdBeats: 0.8, lyric: "Tohaga rohaka", harmonyIds: ["C4", "E4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Tohaga rohaka", harmonyIds: ["A3"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Tohaga rohaka" },
  { noteId: "A3", durationBeats: 1.0, holdBeats: 0.82, lyric: "Tohaga rohaka", harmonyIds: ["C4", "E4"] },

  // Reff 2: Teguh tangguh perbawa sabilulungan (3 4 5 | 1 2 1 | 3 4 5 4 3 2)
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan", harmonyIds: ["A3"] },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan", harmonyIds: ["C4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan", harmonyIds: ["A3"] },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Teguh tangguh perbawa sabilulungan" },
  { noteId: "E4", durationBeats: 1.5, holdBeats: 1.25, lyric: "Teguh tangguh perbawa sabilulungan", harmonyIds: ["A3"] },

  // Reff 3: Sadia sajiwa (1 3 2 | 1 3 2)
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sadia sajiwa", harmonyIds: ["A3", "C4"] },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sadia sajiwa" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.8, lyric: "Sadia sajiwa", harmonyIds: ["A3"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sadia sajiwa", harmonyIds: ["A3", "C4"] },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Sadia sajiwa" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Sadia sajiwa", harmonyIds: ["A3"] },

  // Reff 4: Segut singkil ngabasmi pasalingsingan (1 5 4 3 | 4 3 2 1 | 2 3 4 5)
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan", harmonyIds: ["A3", "C4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan", harmonyIds: ["A3"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "C4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "B3", durationBeats: 0.5, holdBeats: 0.42, lyric: "Segut singkil ngabasmi pasalingsingan" },
  { noteId: "A3", durationBeats: 2.5, holdBeats: 2.15, lyric: "Segut singkil ngabasmi pasalingsingan", harmonyIds: ["C4", "E4", "A4"] },
] as const;

/**
 * Sundanese classic "Mojang Priangan" (Iyar Wiarsih), transposed to Dm (Do = F4):
 * 3=A3, 4=A#3, 5=C4, 6=D4, 7=E4, 1'=F4, 2'=G4, 3'=A4, 4'=A#4.
 */
const MOJANG_PRIANGAN_STEPS: readonly SongStep[] = [
  // Bait 1a: Angkatna ngagandeuang (3 3 3 4 3 3 3)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Angkatna ngagandeuang", harmonyIds: ["D4", "F4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Angkatna ngagandeuang" },
  { noteId: "A3", durationBeats: 0.75, holdBeats: 0.6, lyric: "Angkatna ngagandeuang" },
  { noteId: "A#3", durationBeats: 0.25, holdBeats: 0.2, lyric: "Angkatna ngagandeuang" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Angkatna ngagandeuang", harmonyIds: ["D4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Angkatna ngagandeuang" },
  { noteId: "A3", durationBeats: 1.0, holdBeats: 0.82, lyric: "Angkatna ngagandeuang", harmonyIds: ["D4", "F4"] },

  // Bait 1b: Bangun taya karingrang (3 3 3 4 3 3 3)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Bangun taya karingrang", harmonyIds: ["D4", "F4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Bangun taya karingrang" },
  { noteId: "A3", durationBeats: 0.75, holdBeats: 0.6, lyric: "Bangun taya karingrang" },
  { noteId: "A#3", durationBeats: 0.25, holdBeats: 0.2, lyric: "Bangun taya karingrang" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Bangun taya karingrang", harmonyIds: ["D4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Bangun taya karingrang" },
  { noteId: "A3", durationBeats: 1.0, holdBeats: 0.82, lyric: "Bangun taya karingrang", harmonyIds: ["D4", "F4"] },

  // Bait 1c: Nganggo sinjang dilamban (3 3 6 6 7 7 7)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nganggo sinjang dilamban", harmonyIds: ["C#4", "E4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nganggo sinjang dilamban" },
  { noteId: "D4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Nganggo sinjang dilamban" },
  { noteId: "D4", durationBeats: 0.25, holdBeats: 0.2, lyric: "Nganggo sinjang dilamban" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nganggo sinjang dilamban", harmonyIds: ["A3", "C#4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nganggo sinjang dilamban" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Nganggo sinjang dilamban" },

  // Bait 1d: Mojang Priangan (7 2' 1' 7 6)
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan", harmonyIds: ["A3", "C#4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "D4", durationBeats: 2.0, holdBeats: 1.65, lyric: "Mojang Priangan", harmonyIds: ["A3", "F4"] },

  // Bait 2a: Umat-imut, lucu (3 3 3 4 3 3)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Umat-imut, lucu", harmonyIds: ["D4", "F4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Umat-imut, lucu" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Umat-imut, lucu" },
  { noteId: "A#3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Umat-imut, lucu" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Umat-imut, lucu" },
  { noteId: "A3", durationBeats: 1.5, holdBeats: 1.2, lyric: "Umat-imut, lucu", harmonyIds: ["D4"] },

  // Bait 2b: Sura-seuri, nyari (3 3 3 4 3 3)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sura-seuri, nyari", harmonyIds: ["D4", "F4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sura-seuri, nyari" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sura-seuri, nyari" },
  { noteId: "A#3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sura-seuri, nyari" },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Sura-seuri, nyari" },
  { noteId: "A3", durationBeats: 1.5, holdBeats: 1.2, lyric: "Sura-seuri, nyari", harmonyIds: ["D4"] },

  // Bait 2c: Larak-lirik, keupat (3 3 6 6 7 7)
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Larak-lirik, keupat", harmonyIds: ["C#4", "E4"] },
  { noteId: "A3", durationBeats: 0.5, holdBeats: 0.4, lyric: "Larak-lirik, keupat" },
  { noteId: "D4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Larak-lirik, keupat" },
  { noteId: "D4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Larak-lirik, keupat" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Larak-lirik, keupat", harmonyIds: ["A3", "C#4"] },
  { noteId: "E4", durationBeats: 1.5, holdBeats: 1.2, lyric: "Larak-lirik, keupat" },

  // Bait 2d: Mojang Priangan (7 2' 1' 7 6)
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan", harmonyIds: ["A3", "C#4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "D4", durationBeats: 2.0, holdBeats: 1.65, lyric: "Mojang Priangan", harmonyIds: ["A3", "F4"] },

  // Reff 1a: Diraksukan kabaya (3' 3' 3' 4' 3' 2' 2')
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya", harmonyIds: ["A#3", "D4"] },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya" },
  { noteId: "A4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Diraksukan kabaya" },
  { noteId: "A#3", audioNoteId: "A#4", audioFrequency: 466.16, durationBeats: 0.25, holdBeats: 0.2, lyric: "Diraksukan kabaya" },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya", harmonyIds: ["C4", "E4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya" },
  { noteId: "G4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Diraksukan kabaya" },

  // Reff 1b: Nambihan cahayana (2' 2' 2' 3' 2' 1' 7)
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana", harmonyIds: ["C4", "E4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana" },
  { noteId: "G4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Nambihan cahayana" },
  { noteId: "A4", durationBeats: 0.25, holdBeats: 0.2, lyric: "Nambihan cahayana" },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana", harmonyIds: ["A3", "C4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Nambihan cahayana" },

  // Reff 1c: Dangdosan sederhana (1' 1' 1' 2' 1' 7 7)
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana", harmonyIds: ["A#3", "D4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana" },
  { noteId: "F4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Dangdosan sederhana" },
  { noteId: "G4", durationBeats: 0.25, holdBeats: 0.2, lyric: "Dangdosan sederhana" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana", harmonyIds: ["A3", "C#4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Dangdosan sederhana" },

  // Reff 1d: Mojang Priangan (7 7 1' 2' 3')
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan", harmonyIds: ["A3", "C#4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "A4", durationBeats: 2.0, holdBeats: 1.65, lyric: "Mojang Priangan", harmonyIds: ["D4", "F4"] },

  // Reff 2a: Diraksukan kabaya (3' 3' 3' 4' 3' 2' 2')
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya", harmonyIds: ["A#3", "D4"] },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya" },
  { noteId: "A4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Diraksukan kabaya" },
  { noteId: "A#3", audioNoteId: "A#4", audioFrequency: 466.16, durationBeats: 0.25, holdBeats: 0.2, lyric: "Diraksukan kabaya" },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya", harmonyIds: ["C4", "E4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Diraksukan kabaya" },
  { noteId: "G4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Diraksukan kabaya" },

  // Reff 2b: Nambihan cahayana (2' 2' 2' 3' 2' 1' 7)
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana", harmonyIds: ["C4", "E4"] },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana" },
  { noteId: "G4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Nambihan cahayana" },
  { noteId: "A4", durationBeats: 0.25, holdBeats: 0.2, lyric: "Nambihan cahayana" },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana", harmonyIds: ["A3", "C4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Nambihan cahayana" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Nambihan cahayana" },

  // Reff 2c: Dangdosan sederhana (1' 1' 1' 2' 1' 7 7)
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana", harmonyIds: ["A#3", "D4"] },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana" },
  { noteId: "F4", durationBeats: 0.75, holdBeats: 0.6, lyric: "Dangdosan sederhana" },
  { noteId: "G4", durationBeats: 0.25, holdBeats: 0.2, lyric: "Dangdosan sederhana" },
  { noteId: "F4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana", harmonyIds: ["A3", "C#4"] },
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.4, lyric: "Dangdosan sederhana" },
  { noteId: "E4", durationBeats: 1.0, holdBeats: 0.82, lyric: "Dangdosan sederhana" },

  // Reff 2d (Penutup): Mojang Priangan (7 3' 2' 1' 7 6)
  { noteId: "E4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan", harmonyIds: ["A3", "C#4"] },
  { noteId: "A4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "G4", durationBeats: 0.5, holdBeats: 0.42, lyric: "Mojang Priangan" },
  { noteId: "F4", durationBeats: 0.25, holdBeats: 0.22, lyric: "Mojang Priangan" },
  { noteId: "E4", durationBeats: 0.25, holdBeats: 0.22, lyric: "Mojang Priangan" },
  { noteId: "D4", durationBeats: 2.5, holdBeats: 2.15, lyric: "Mojang Priangan", harmonyIds: ["A3", "F4", "A4"] },
] as const;

export const SONGS: readonly SongDefinition[] = [
  {
    id: "sabilulungan",
    title: "Sabilulungan",
    bpm: 112,
    steps: SABILULUNGAN_STEPS,
  },
  {
    id: "mojang-priangan",
    title: "Mojang Priangan",
    bpm: 116,
    steps: MOJANG_PRIANGAN_STEPS,
  },
] as const;

export const SONG_BY_ID = new Map<SongId, SongDefinition>(
  SONGS.map((song) => [song.id, song])
);
