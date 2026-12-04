"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ANGKLUNG_NOTES,
  AngklungAudioEngine,
  type AngklungNote,
  type OctaveMultiplier,
  type PlayMode,
} from "@/lib/angklungAudio";
import {
  SONG_BY_ID,
  SONGS,
  type SongId,
} from "@/lib/songs";

const CENTOK_VISUAL_MS = 210;

const NOTE_BY_KEY = new Map<string, AngklungNote>(
  ANGKLUNG_NOTES.map((note) => [note.keyHint.toUpperCase(), note])
);

const NOTE_BY_ID = new Map<string, AngklungNote>(
  ANGKLUNG_NOTES.map((note) => [note.id, note])
);

function getKeyFromEvent(e: KeyboardEvent): string {
  if (e.code.startsWith("Key") && e.code.length === 4) {
    return e.code.slice(3).toUpperCase();
  }
  return e.key.toUpperCase();
}

export default function AngklungStage() {
  const [mode, setMode] = useState<PlayMode>("kurulung");
  const [octave, setOctave] = useState<OctaveMultiplier>(1);
  const [showKeyGuide, setShowKeyGuide] = useState<boolean>(false);
  const [playingSongId, setPlayingSongId] = useState<SongId | null>(null);
  const [currentLyric, setCurrentLyric] = useState<string>("");
  const [activeNoteIds, setActiveNoteIds] = useState<Set<string>>(() => new Set());

  const engineRef = useRef<AngklungAudioEngine | null>(null);
  const activePointersRef = useRef<Map<number, string>>(new Map());
  const activeKeysRef = useRef<Set<string>>(new Set());
  const activeSongNotesRef = useRef<Set<string>>(new Set());
  const activeAudioOverridesRef = useRef<Set<string>>(new Set());
  const songTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const pulseTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  // Mirror latest mode/octave in refs so window event listeners stay fresh without re-binding.
  const modeRef = useRef<PlayMode>(mode);
  const octaveRef = useRef<OctaveMultiplier>(octave);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    octaveRef.current = octave;
  }, [octave]);

  const getEngine = useCallback((): AngklungAudioEngine => {
    if (!engineRef.current) {
      engineRef.current = new AngklungAudioEngine();
    }
    return engineRef.current;
  }, []);

  const clearPulseTimer = useCallback((noteId: string) => {
    const timer = pulseTimersRef.current.get(noteId);
    if (timer !== undefined) {
      clearTimeout(timer);
      pulseTimersRef.current.delete(noteId);
    }
  }, []);

  const isNoteHeld = useCallback((noteId: string): boolean => {
    if (
      activeKeysRef.current.has(noteId) ||
      activeSongNotesRef.current.has(noteId)
    ) {
      return true;
    }
    for (const heldNoteId of activePointersRef.current.values()) {
      if (heldNoteId === noteId) {
        return true;
      }
    }
    return false;
  }, []);

  const syncVisualNoteState = useCallback(
    (noteId: string, active: boolean) => {
      setActiveNoteIds((prev) => {
        const has = prev.has(noteId);
        if (has === active) return prev;
        const next = new Set(prev);
        if (active) {
          next.add(noteId);
        } else {
          next.delete(noteId);
        }
        return next;
      });
    },
    []
  );

  const triggerNoteStart = useCallback(
    (note: AngklungNote, alreadyHeldBeforeThisInput: boolean) => {
      const currentMode = modeRef.current;
      const currentOctave = octaveRef.current;
      const engine = getEngine();

      if (currentMode === "kurulung") {
        if (!alreadyHeldBeforeThisInput) {
          engine.startNote(note.id, note.frequency, "kurulung", currentOctave);
        }
        clearPulseTimer(note.id);
        syncVisualNoteState(note.id, true);
        return;
      }

      // Centok mode: single crisp tap with brief visual shake pulse
      engine.startNote(note.id, note.frequency, "centok", currentOctave);
      clearPulseTimer(note.id);
      syncVisualNoteState(note.id, true);

      const timerId = setTimeout(() => {
        pulseTimersRef.current.delete(note.id);
        if (!isNoteHeld(note.id)) {
          syncVisualNoteState(note.id, false);
        }
      }, CENTOK_VISUAL_MS);

      pulseTimersRef.current.set(note.id, timerId);
    },
    [clearPulseTimer, getEngine, isNoteHeld, syncVisualNoteState]
  );

  const releaseNoteIfIdle = useCallback(
    (noteId: string) => {
      if (isNoteHeld(noteId)) {
        return;
      }
      getEngine().stopNote(noteId);
      if (!pulseTimersRef.current.has(noteId)) {
        syncVisualNoteState(noteId, false);
      }
    },
    [getEngine, isNoteHeld, syncVisualNoteState]
  );

  const clearSongTimers = useCallback(() => {
    for (const timer of songTimersRef.current) {
      clearTimeout(timer);
    }
    songTimersRef.current.clear();
  }, []);

  const stopSong = useCallback(() => {
    clearSongTimers();
    for (const audioId of Array.from(activeAudioOverridesRef.current)) {
      getEngine().stopNote(audioId);
    }
    activeAudioOverridesRef.current.clear();
    for (const noteId of Array.from(activeSongNotesRef.current)) {
      activeSongNotesRef.current.delete(noteId);
      releaseNoteIfIdle(noteId);
    }
    setPlayingSongId(null);
    setCurrentLyric("");
  }, [clearSongTimers, getEngine, releaseNoteIfIdle]);

  const stopAllActiveNotes = useCallback(() => {
    clearSongTimers();
    activeAudioOverridesRef.current.clear();
    activeSongNotesRef.current.clear();
    activePointersRef.current.clear();
    activeKeysRef.current.clear();
    for (const timer of pulseTimersRef.current.values()) {
      clearTimeout(timer);
    }
    pulseTimersRef.current.clear();
    engineRef.current?.stopAll();
    setActiveNoteIds(new Set());
    setPlayingSongId(null);
    setCurrentLyric("");
  }, [clearSongTimers]);

  const startSong = useCallback(
    (songId: SongId) => {
      const song = SONG_BY_ID.get(songId);
      if (!song) return;

      stopSong();
      const engine = getEngine();
      engine.preload();
      setPlayingSongId(songId);

      const beatMs = 60000 / song.bpm;
      let elapsedMs = 20;

      for (const step of song.steps) {
        const startAt = elapsedMs;
        const holdMs = Math.max(90, Math.round(step.holdBeats * beatMs));

        const startTimer = setTimeout(() => {
          songTimersRef.current.delete(startTimer);
          const note = NOTE_BY_ID.get(step.noteId);
          if (!note) return;

          setCurrentLyric(step.lyric);
          const alreadyHeld = isNoteHeld(note.id);
          activeSongNotesRef.current.add(note.id);

          if (step.audioNoteId && step.audioFrequency) {
            const audioNote: AngklungNote = {
              ...note,
              id: step.audioNoteId,
              frequency: step.audioFrequency,
            };
            activeAudioOverridesRef.current.add(step.audioNoteId);
            const currentMode = modeRef.current;
            const currentOctave = octaveRef.current;
            engine.startNote(
              audioNote.id,
              audioNote.frequency,
              currentMode,
              currentOctave
            );
            clearPulseTimer(note.id);
            syncVisualNoteState(note.id, true);
            if (currentMode === "centok") {
              const pulseId = setTimeout(() => {
                pulseTimersRef.current.delete(note.id);
                if (!isNoteHeld(note.id)) {
                  syncVisualNoteState(note.id, false);
                }
              }, CENTOK_VISUAL_MS);
              pulseTimersRef.current.set(note.id, pulseId);
            }
          } else {
            triggerNoteStart(note, alreadyHeld);
          }

          // Soft polyphonic bamboo ensemble pulse on bar accents
          if (step.harmonyIds) {
            for (const hId of step.harmonyIds) {
              if (hId === note.id || activeSongNotesRef.current.has(hId)) {
                continue;
              }
              const hNote = NOTE_BY_ID.get(hId);
              if (!hNote) continue;
              engine.startNote(
                hNote.id,
                hNote.frequency,
                "centok",
                octaveRef.current,
                0.36
              );
              clearPulseTimer(hNote.id);
              syncVisualNoteState(hNote.id, true);
              const hPulse = setTimeout(() => {
                pulseTimersRef.current.delete(hNote.id);
                if (!isNoteHeld(hNote.id)) {
                  syncVisualNoteState(hNote.id, false);
                }
              }, 160);
              pulseTimersRef.current.set(hNote.id, hPulse);
            }
          }
        }, startAt);
        songTimersRef.current.add(startTimer);

        const releaseTimer = setTimeout(() => {
          songTimersRef.current.delete(releaseTimer);
          if (step.audioNoteId) {
            activeAudioOverridesRef.current.delete(step.audioNoteId);
            engine.stopNote(step.audioNoteId);
          }
          if (activeSongNotesRef.current.delete(step.noteId)) {
            releaseNoteIfIdle(step.noteId);
          }
        }, startAt + holdMs);
        songTimersRef.current.add(releaseTimer);

        elapsedMs += Math.round(step.durationBeats * beatMs);
      }

      const endTimer = setTimeout(() => {
        songTimersRef.current.delete(endTimer);
        stopSong();
      }, elapsedMs + 150);
      songTimersRef.current.add(endTimer);
    },
    [
      clearPulseTimer,
      getEngine,
      isNoteHeld,
      releaseNoteIfIdle,
      stopSong,
      syncVisualNoteState,
      triggerNoteStart,
    ]
  );

  const handleToggleSong = useCallback(
    (songId: SongId) => {
      if (playingSongId === songId) {
        stopSong();
      } else {
        startSong(songId);
      }
    },
    [playingSongId, startSong, stopSong]
  );

  const handleModeChange = useCallback((nextMode: PlayMode) => {
    if (nextMode === modeRef.current) return;
    engineRef.current?.stopAll();
    activeAudioOverridesRef.current.clear();
    activePointersRef.current.clear();
    activeKeysRef.current.clear();
    activeSongNotesRef.current.clear();
    setActiveNoteIds(new Set());
    setMode(nextMode);
  }, []);

  const handleOctaveChange = useCallback((nextOctave: OctaveMultiplier) => {
    if (nextOctave === octaveRef.current) return;
    engineRef.current?.stopAll();
    activeAudioOverridesRef.current.clear();
    activePointersRef.current.clear();
    activeKeysRef.current.clear();
    activeSongNotesRef.current.clear();
    setActiveNoteIds(new Set());
    setOctave(nextOctave);
  }, []);

  const handlePointerDown = useCallback(
    (note: AngklungNote, e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable on synthetic events.
      }
      const alreadyHeld = isNoteHeld(note.id);
      activePointersRef.current.set(e.pointerId, note.id);
      triggerNoteStart(note, alreadyHeld);
    },
    [isNoteHeld, triggerNoteStart]
  );

  const handlePointerEnd = useCallback(
    (pointerId: number) => {
      const noteId = activePointersRef.current.get(pointerId);
      if (!noteId) return;
      activePointersRef.current.delete(pointerId);
      releaseNoteIfIdle(noteId);
    },
    [releaseNoteIfIdle]
  );

  // Pre-fetch MP3 samples on mount + global keyboard controls + cleanup
  useEffect(() => {
    getEngine().preload();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const keyChar = getKeyFromEvent(e);
      const note = NOTE_BY_KEY.get(keyChar);
      if (!note) return;

      e.preventDefault();
      const alreadyHeld = isNoteHeld(note.id);
      activeKeysRef.current.add(note.id);
      triggerNoteStart(note, alreadyHeld);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keyChar = getKeyFromEvent(e);
      const note = NOTE_BY_KEY.get(keyChar);
      if (!note) return;

      if (activeKeysRef.current.delete(note.id)) {
        releaseNoteIfIdle(note.id);
      }
    };

    const handleVisibilityOrBlur = () => {
      if (document.hidden || !document.hasFocus()) {
        stopAllActiveNotes();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", stopAllActiveNotes);
    document.addEventListener("visibilitychange", handleVisibilityOrBlur);

    const pulseTimers = pulseTimersRef.current;
    const songTimers = songTimersRef.current;

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", stopAllActiveNotes);
      document.removeEventListener("visibilitychange", handleVisibilityOrBlur);

      for (const timer of songTimers) {
        clearTimeout(timer);
      }
      songTimers.clear();
      for (const timer of pulseTimers.values()) {
        clearTimeout(timer);
      }
      pulseTimers.clear();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [getEngine, isNoteHeld, releaseNoteIfIdle, stopAllActiveNotes, triggerNoteStart]);

  const activeLabels = ANGKLUNG_NOTES.filter((n) => activeNoteIds.has(n.id)).map(
    (n) => n.label
  );

  return (
    <div className="stage-shell relative min-h-dvh w-full overflow-x-hidden px-2.5 py-3 sm:px-6 sm:py-5 flex flex-col justify-between gap-2.5 sm:gap-4">
      {/* Scenic Sundanese Saung Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/images/bg-saung-hd.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/50" />
      </div>

      {/* Control Toolbar */}
      <header className="stage-toolbar relative z-10 mx-auto w-full min-w-0 max-w-7xl rounded-2xl border border-white/15 bg-zinc-950/75 px-3 py-2.5 shadow-2xl backdrop-blur-md sm:px-6 sm:py-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Title & Active Status */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]" />
              <h1 className="truncate text-base font-semibold tracking-tight text-stone-100 sm:text-xl">
                Angklung Kromatik Virtual
              </h1>
            </div>
            {activeLabels.length > 0 && (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300 ring-1 ring-amber-400/35 sm:text-xs">
                {activeLabels.join(" + ")}
              </span>
            )}
          </div>

          {/* Mode, Octave & Song Controls */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
            {/* Play Mode Switch */}
            <div
              className="inline-flex items-center rounded-xl border border-zinc-800 bg-zinc-950/80 p-0.5 sm:p-1"
              role="group"
              aria-label="Mode permainan angklung"
            >
              <button
                type="button"
                onClick={() => handleModeChange("kurulung")}
                aria-pressed={mode === "kurulung"}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                  mode === "kurulung"
                    ? "bg-amber-500 text-zinc-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Kurulung
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("centok")}
                aria-pressed={mode === "centok"}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                  mode === "centok"
                    ? "bg-amber-500 text-zinc-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Centok
              </button>
            </div>

            {/* Octave Switch */}
            <div
              className="inline-flex items-center rounded-xl border border-zinc-800 bg-zinc-950/80 p-0.5 sm:p-1"
              role="group"
              aria-label="Pilih oktaf"
            >
              <button
                type="button"
                onClick={() => handleOctaveChange(1)}
                aria-pressed={octave === 1}
                className={`rounded-lg px-2 py-1 text-xs font-medium transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                  octave === 1
                    ? "bg-stone-200 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span className="lg:hidden">Oktaf 1×</span>
                <span className="hidden lg:inline">Oktaf 1× (A3–A4)</span>
              </button>
              <button
                type="button"
                onClick={() => handleOctaveChange(2)}
                aria-pressed={octave === 2}
                className={`rounded-lg px-2 py-1 text-xs font-medium transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                  octave === 2
                    ? "bg-stone-200 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span className="lg:hidden">Oktaf 2×</span>
                <span className="hidden lg:inline">Oktaf 2× (A4–A5)</span>
              </button>
            </div>

            {/* Play Song Switch */}
            <div
              className="inline-flex items-center rounded-xl border border-amber-500/30 bg-zinc-950/80 p-0.5 sm:p-1"
              role="group"
              aria-label="Putar lagu Sunda"
            >
              {SONGS.map((song) => {
                const isActive = playingSongId === song.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleToggleSong(song.id)}
                    aria-pressed={isActive}
                    className={`rounded-lg px-2 py-1 text-xs font-semibold transition-all sm:px-3 sm:py-1.5 sm:text-sm cursor-pointer ${
                      isActive
                        ? "bg-amber-500 text-zinc-950 shadow-[0_0_14px_rgba(245,158,11,0.45)]"
                        : "text-amber-300/90 hover:bg-amber-500/15 hover:text-amber-200"
                    }`}
                  >
                    {isActive ? `■ ${song.title}` : `▶ ${song.title}`}
                  </button>
                );
              })}
            </div>

            {/* Keyboard Guide Toggle (desktop/tablet) */}
            <button
              type="button"
              onClick={() => setShowKeyGuide((prev) => !prev)}
              aria-expanded={showKeyGuide}
              className={`hidden sm:inline-flex rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                showKeyGuide
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  : "border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Tombol
            </button>
          </div>
        </div>

        {/* Keyboard Shortcut Legend */}
        {showKeyGuide && (
          <div className="mt-3.5 border-t border-zinc-800/80 pt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-200/80" />
                <span>Natural:</span>
                <div className="flex flex-wrap gap-1">
                  {ANGKLUNG_NOTES.filter((n) => !n.isSharp).map((n) => (
                    <kbd
                      key={n.id}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                        activeNoteIds.has(n.id)
                          ? "border-amber-400 bg-amber-500/25 text-amber-200"
                          : "border-zinc-700 bg-zinc-950 text-zinc-300"
                      }`}
                    >
                      {n.keyHint}
                    </kbd>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-stone-600 ring-1 ring-zinc-500" />
                <span>Kres (# / Bambu Wulung):</span>
                <div className="flex flex-wrap gap-1">
                  {ANGKLUNG_NOTES.filter((n) => n.isSharp).map((n) => (
                    <kbd
                      key={n.id}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                        activeNoteIds.has(n.id)
                          ? "border-amber-400 bg-amber-500/25 text-amber-200"
                          : "border-zinc-700 bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {n.keyHint}
                    </kbd>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500">
              {mode === "kurulung"
                ? "Tahan klik, sentuh, atau tombol keyboard (mendukung akor polifonik)."
                : "Klik, sentuh, atau tekan tombol keyboard untuk ketukan singkat."}
            </p>
          </div>
        )}
      </header>

      {/* Main Interactive Angklung Stage */}
      <main className="stage-main relative z-10 mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col justify-between gap-2 pb-1 sm:gap-4 sm:pb-6">
        {/* Centered Large Presentation Team Text + ISBI Logo (no dark card background) */}
        <div className="stage-team-wrap flex flex-1 items-center justify-center py-1 sm:py-2">
          <aside
            aria-label="Anggota Kelompok 4 ISBI Bandung"
            className="w-full max-w-4xl px-2 text-center sm:px-4"
          >
            <Image
              src="/images/logo-isbi.png"
              alt="Logo Institut Seni Budaya Indonesia Bandung"
              width={402}
              height={402}
              priority
              draggable={false}
              className="stage-team-logo mx-auto mb-1.5 h-14 w-14 rounded-full object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] select-none sm:mb-2.5 sm:h-20 sm:w-20"
            />
            <h2 className="stage-team-title text-xl font-bold tracking-wider text-amber-300 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-4xl">
              Kelompok 4
            </h2>
            <div className="stage-team-grid mt-2 grid grid-cols-1 gap-1.5 sm:mt-4 sm:grid-cols-3 sm:gap-8">
              <div>
                <p className="stage-team-name text-sm font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
                  Raka Ardiansyah
                </p>
                <p className="stage-team-nim font-mono text-xs font-medium tabular-nums text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:mt-0.5 sm:text-lg">
                  241232056
                </p>
              </div>
              <div>
                <p className="stage-team-name text-sm font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
                  Muhammad Ismail
                </p>
                <p className="stage-team-nim font-mono text-xs font-medium tabular-nums text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:mt-0.5 sm:text-lg">
                  241233086
                </p>
              </div>
              <div>
                <p className="stage-team-name text-sm font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
                  Muhammad Arief Rahman
                </p>
                <p className="stage-team-nim font-mono text-xs font-medium tabular-nums text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:mt-0.5 sm:text-lg">
                  241232047
                </p>
              </div>
            </div>
          </aside>
        </div>

        {playingSongId !== null && currentLyric && (
          <p className="px-2 text-center text-sm font-semibold tracking-wide text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
            ♪ {currentLyric}
          </p>
        )}

        <div className="w-full min-w-0">
          <div className="stage-scroll w-full overflow-x-auto pb-1.5 touch-pan-x sm:pb-2">
            <div className="relative mx-auto min-w-[680px] sm:min-w-[760px] lg:min-w-[920px] w-full">
              {/* Continuous Wooden Stage Rack (Jagrag) aligned beneath the angklungs */}
              <div
                aria-hidden="true"
                className="stage-rack-bar pointer-events-none absolute inset-x-0 bottom-0 h-[44px] sm:h-[50px] rounded-xl border border-amber-900/60 bg-gradient-to-b from-[#4a2e19]/95 via-[#2d1a0d]/95 to-[#1a0f07]/95 shadow-[0_14px_32px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(251,191,36,0.22)]"
              >
                <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-xl bg-gradient-to-r from-amber-700/30 via-amber-400/45 to-amber-700/30" />
              </div>

              {/* 13 Chromatic Angklung Columns */}
              <div className="relative z-10 flex items-end justify-between gap-1 px-1.5 sm:gap-1.5 sm:px-2">
                {ANGKLUNG_NOTES.map((note) => {
                  const isActive = activeNoteIds.has(note.id);
                  const liveFreq = (note.frequency * octave).toFixed(2);
                  return (
                    <button
                      key={note.id}
                      type="button"
                      aria-label={`Nada ${note.label} (${note.isSharp ? "Kres" : "Natural"}), ${liveFreq} Hz, tombol ${note.keyHint}`}
                      aria-pressed={isActive}
                      onPointerDown={(e) => handlePointerDown(note, e)}
                      onPointerUp={(e) => handlePointerEnd(e.pointerId)}
                      onPointerCancel={(e) => handlePointerEnd(e.pointerId)}
                      onLostPointerCapture={(e) => handlePointerEnd(e.pointerId)}
                      onContextMenu={(e) => e.preventDefault()}
                      className="group relative flex flex-1 min-w-[46px] sm:min-w-[52px] lg:min-w-[60px] flex-col items-center touch-none select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:rounded-xl"
                    >
                      {/* Angklung standing area aligned flush bottom onto the wooden rack */}
                      <div className="stage-angklung-area relative flex h-[155px] w-full items-end justify-center sm:h-[215px] lg:h-[245px]">
                        {/* Soft ambient amber glow halo when active */}
                        <span
                          aria-hidden="true"
                          style={{ height: `${note.heightPercent}%` }}
                          className={`pointer-events-none absolute bottom-0 inset-x-1 rounded-full bg-amber-400/25 blur-xl transition-opacity duration-150 ${
                            isActive
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-35"
                          }`}
                        />

                        {/* Dynamic proportional height wrapper aligned to bottom */}
                        <div
                          style={{
                            height: `${note.heightPercent}%`,
                            filter: isActive
                              ? "drop-shadow(0 0 18px rgba(245, 158, 11, 0.85))"
                              : "drop-shadow(0 10px 14px rgba(0, 0, 0, 0.82))",
                          }}
                          className={`relative z-10 flex items-end justify-center transition-[filter,transform] duration-100 ${
                            isActive
                              ? "angklung-active"
                              : "group-hover:-translate-y-0.5"
                          }`}
                        >
                          <Image
                            src="/images/angklung.png"
                            alt={`Angklung ${note.label}`}
                            width={420}
                            height={848}
                            priority
                            draggable={false}
                            style={{
                              filter: note.isSharp
                                ? "brightness(0.56) sepia(0.45) hue-rotate(-28deg) saturate(1.25) contrast(1.22)"
                                : "brightness(1.03) contrast(1.04)",
                            }}
                            className="h-full w-auto max-w-none object-contain object-bottom pointer-events-none select-none"
                          />
                        </div>
                      </div>

                      {/* Note Pedestal Label inside the wooden rack */}
                      <div className="stage-rack-bar flex h-[44px] sm:h-[50px] w-full items-center justify-center py-1 sm:py-1.5">
                        <div
                          className={`flex w-full items-center justify-center gap-1 rounded-lg border px-1 py-1 sm:gap-1.5 sm:px-1.5 sm:py-1.5 transition-all ${
                            isActive
                              ? "border-amber-400/80 bg-amber-500/20 shadow-[0_0_14px_rgba(245,158,11,0.3)]"
                              : note.isSharp
                                ? "border-zinc-800/90 bg-zinc-950/75 group-hover:border-amber-700/60"
                                : "border-amber-900/40 bg-stone-900/60 group-hover:border-amber-600/50"
                          }`}
                        >
                          <span
                            className={`text-xs font-bold sm:text-sm ${
                              isActive
                                ? "text-amber-300"
                                : note.isSharp
                                  ? "text-zinc-300"
                                  : "text-amber-100"
                            }`}
                          >
                            {note.label}
                          </span>
                          <span
                            className={`hidden sm:inline-flex rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none ${
                              isActive
                                ? "bg-amber-400 text-zinc-950"
                                : note.isSharp
                                  ? "bg-zinc-800 text-zinc-400"
                                  : "bg-stone-800 text-amber-200/80"
                            }`}
                          >
                            {note.keyHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-0.5 text-center text-[11px] font-medium text-white/75 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:hidden">
            ‹ Geser kanan/kiri untuk semua 13 nada ›
          </p>
        </div>
      </main>
    </div>
  );
}
