# 02 — Audio / Sound Design Blueprint

> Dźwięk to drugi system narracyjny, równoległy do WebGL. scroll = obraz + dźwięk = stan psychiczny systemu.

## Zasada nadrzędna — 3 warstwy
1. **Ambient bed** (ciągłe tło) → emocja sekcji.
2. **Micro-interactions** (UI) → hover, click, node creation.
3. **System events** (scroll milestones) → zmiana fazy narracji.

## UX AUDIO MAP
- **0. LOADING — „Null state":** bardzo cichy analog noise (low-pass), prawie niesłyszalny. „System booting".
- **1. HERO — „Creation moment":** pojedynczy organic synth hit (C/D minor); ruch myszy → micro tonal shifts; każdy nowy node → soft „plock" (wood/glass hybrid).
- **2. COMPLEXITY MAP — „growth phase":** ambient drone warstwuje się; co ~10 nodes nowa warstwa harmoniczna (additive synthesis, low-pass automation). Więcej chaosu → bogatszy dźwięk.
- **3. ENTERPRISE — „control / silence":** wysokie częstotliwości obcięte, prawie cisza, niski steady hum (50–80Hz). UI click suchy, metaliczny.
- **4. GAMING — „latency / motion":** tempo lekko rośnie (BPM illusion), subtle glitch ticks, spatial panning L/R; connections → short digital zaps. „Live system".
- **5. DEFI — „transactional reality":** click = transaction send; success = ascending chime; failure = muted low drop. Każdy element pipeline ma własny sonic fingerprint.
- **6. AI — „emergence" (najważniejszy moment):** start = chaos noise + random bursts → scroll „locks" harmonic patterns → koniec = stabilna struktura (chord cluster). Audio „uczy się porządku razem z systemem".
- **7. TRANSFORMATION — „collapse event" (cinematic):** wszystkie dźwięki stop (0.3s fade) → deep sub drop → silence 1–2s → nowy „clean chord". Emotional peak.
- **8. MANIFEST — „silence as design":** niemal pełna cisza, tylko very low room tone, brak UI SFX. Reset emocjonalny.
- **9. CONTACT — „resolution loop":** powrót do lekkiego ambientu z HERO, spokojniejszego.

## Implementacja (tech)
- **Tone.js** (rekomendowane): synth layers, filters, scheduling, reactivity do scrolla.
- Web Audio API (low-level) jeśli ultra performance control.
- Howler.js (SFX / sample only).

## UX rules
1. Audio NIGDY nie dominuje → instant mute zawsze pod ręką.
2. Scroll velocity wpływa na audio: fast → pitch instability; slow → harmonic clarity.
3. Node count = audio density.
4. Sekcje = key modulation changes.

## „Awwwards trick"
Najlepsze strony nie mają dużo dźwięku — mają **3–5 zapamiętywanych momentów**. Twoje trzy:
1. Hero creation sound.
2. AI emergence harmonization.
3. Transformation silence drop.

---

## Stan w prototypie (jak to zrealizowano)
Wszystko **zsyntetyzowane w Tone.js** (zero plików). `AUDIO` w `portfolio.html`:
- ambient: 4 oscylatory (D-moll) → lowpass; `AMB.vol/cut/noise` per stan;
- noise (brown) → bandpass (gęstość chaosu);
- AI: triada A-dur startuje rozstrojona (±36 centów), `detune → 0` w miarę `aiPhase` (harmonic lock);
- collapse: `duckGain → 0` (0.3s) → MembraneSynth C1 → ~1.2s cisza → PolySynth clean chord;
- micro: PluckSynth (plock hero), Synth+highpass (ui tick), Synth+AutoPanner (gaming zaps);
- velocity → detune dronów. Mute = `masterGain` ramp; duck = osobny `duckGain`.

**TODO (patrz CLAUDE.md):** podmiana ambient bed na realne sample, mute audio na mobile,
spięcie collapse z pinned timeline (żeby szybki scroll nie „przeskakiwał" duck).
