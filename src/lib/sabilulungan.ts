export interface SongStep {
  noteId: string;
  durationBeats: number;
  holdBeats: number;
  lyric: string;
  harmonyIds?: readonly string[];
}

export const SABILULUNGAN_BPM = 112;
export const SABILULUNGAN_BEAT_MS = Math.round(60000 / SABILULUNGAN_BPM);

/**
 * Traditional Sundanese song "Sabilulungan" (Mang Koko) arranged in Pelog Degung
 * (da=F4, mi=E4, na=C4, ti=B3, la=A3) so every note maps natively to the 13-note stage.
 */
export const SABILULUNGAN_STEPS: readonly SongStep[] = [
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
