"use client";

import { useRef, useCallback, useEffect } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import { sample } from "@/lib/states";

/* Lazy-loaded Tone.js — only starts on user gesture */
type ToneType = typeof import("tone");

let toneModule: ToneType | null = null;
async function getTone(): Promise<ToneType> {
  if (!toneModule) toneModule = await import("tone");
  return toneModule;
}

export function useAudioEngine() {
  const readyRef    = useRef(false);
  const enabledRef  = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPlockRef = useRef(0);
  const lastPlockTimeRef = useRef(0);
  const lastZapRef   = useRef(0);
  const transformFiredRef = useRef(false);

  /* Tone nodes — stored as refs to avoid re-creation */
  const nodes = useRef<{
    masterGain:  InstanceType<ToneType["Gain"]>;
    duckGain:    InstanceType<ToneType["Gain"]>;
    ambGain:     InstanceType<ToneType["Gain"]>;
    ambFilter:   InstanceType<ToneType["Filter"]>;
    noiseGain:   InstanceType<ToneType["Gain"]>;
    drones:      InstanceType<ToneType["Oscillator"]>[];
    droneLFOs:   InstanceType<ToneType["LFO"]>[];
    baseDet:     number[];
    aiOsc:       InstanceType<ToneType["Oscillator"]>[];
    aiLock:      number[];
    aiGain:      InstanceType<ToneType["Gain"]>;
    aiNoise:     InstanceType<ToneType["Noise"]>;
    aiNoiseGain: InstanceType<ToneType["Gain"]>;
    plockSynth:  InstanceType<ToneType["Synth"]>;
    plockPan:    InstanceType<ToneType["Panner"]>;
    plockGain:   InstanceType<ToneType["Gain"]>;
    tickSynth:   InstanceType<ToneType["Synth"]>;
    tickGain:    InstanceType<ToneType["Gain"]>;
    dryClick:    InstanceType<ToneType["MetalSynth"]>;
    dryClickGain: InstanceType<ToneType["Gain"]>;
    humOsc:      InstanceType<ToneType["Oscillator"]>;
    humGain:     InstanceType<ToneType["Gain"]>;
    zapSynth:    InstanceType<ToneType["Synth"]>;
    zapPan:      InstanceType<ToneType["AutoPanner"]>;
    zapGain:     InstanceType<ToneType["Gain"]>;
    sub:         InstanceType<ToneType["MembraneSynth"]>;
    cleanChord:  InstanceType<ToneType["PolySynth"]>;
    chordGain:   InstanceType<ToneType["Gain"]>;
    txSynth:     InstanceType<ToneType["PolySynth"]>;
    txGain:      InstanceType<ToneType["Gain"]>;
  } | null>(null);

  // Pre-warm the dynamic import so toneModule is already resolved by the
  // time the user taps the sound button. iOS Safari gates AudioContext.resume()
  // to the user-gesture call stack — the fewer awaits between the tap and
  // Tone.start(), the more reliably we stay inside that window.
  useEffect(() => { getTone(); }, []);

  const build = useCallback(async () => {
    const Tone = await getTone();
    // Tone.start() is intentionally NOT called here. enable() calls it first,
    // synchronously-ish (pre-warmed import = no network await), so iOS
    // Safari still considers it within the user-gesture context.

    const limiter    = new Tone.Limiter(-4).toDestination();
    const masterGain = new Tone.Gain(0).connect(limiter);
    const duckGain   = new Tone.Gain(1).connect(masterGain);

    // ── AMBIENT BED ─────────────────────────────────────────────────────────
    // 8-voice harmonic stack in D minor (D1→D4).
    // Architecture: oscillators → ambGain → ambFilter → long reverb →
    //   Chorus (stereo width) → Phaser (slow sweep) → duckGain.
    // Each voice has an independent LFO (0.04–0.14 Hz) modulating detune
    // ±6–10 cents — creates the slow "breathing" quality characteristic of
    // professional ambient production (Brian Eno / Stars of the Lid approach).
    // Sub layer (D1, A1) is felt rather than heard; mid layer (D2–F3) carries
    // the harmonic colour; upper layer (A3, D4) adds air and shimmer.
    const ambReverb = new Tone.Reverb({ decay: 7, preDelay: 0.08, wet: 0.52 }).connect(duckGain);
    await ambReverb.generate();
    const ambPhaser = new Tone.Phaser({ frequency: 0.06, octaves: 2, baseFrequency: 180, wet: 0.28 }).connect(ambReverb);
    const ambChorus = new Tone.Chorus({ frequency: 0.14, delayTime: 8, depth: 0.65, wet: 0.42 }).connect(ambPhaser);
    ambChorus.start();
    const ambFilter = new Tone.Filter(300, "lowpass").connect(ambChorus);
    const ambGain   = new Tone.Gain(0).connect(ambFilter);

    // [freq Hz, waveform, base volume dB, LFO rate Hz, LFO depth cents]
    const droneConfig: [number, OscillatorType, number, number, number][] = [
      [36.71,  "sine",     -14, 0.04,  6],  // D1 — sub felt, not heard
      [55.0,   "sine",     -14, 0.05,  6],  // A1 — sub harmonic
      [73.42,  "sine",      -8, 0.07,  8],  // D2 — low fundamental
      [110.0,  "sine",      -9, 0.06,  8],  // A2 — fifth above
      [146.83, "triangle",  -9, 0.09,  9],  // D3 — octave
      [174.61, "triangle", -10, 0.08,  9],  // F3 — minor third colour
      [220.0,  "sine",     -13, 0.11, 10],  // A3 — upper fifth, air
      [293.66, "sine",     -15, 0.14, 10],  // D4 — shimmer top
    ];
    const baseDet: number[] = [];
    const droneLFOs: InstanceType<ToneType["LFO"]>[] = [];
    const drones = droneConfig.map(([f, type, vol, lfoRate, lfoDepth], i) => {
      const base = (i % 3 === 0 ? -6 : i % 3 === 1 ? 5 : -2);
      baseDet.push(base);
      const o = new Tone.Oscillator(f, type as OscillatorType);
      o.volume.value = vol;
      o.detune.value = base;
      o.connect(ambGain);
      o.start();
      // per-voice LFO on detune — the core of the "breathing" texture
      const lfo = new Tone.LFO({ frequency: lfoRate, min: base - lfoDepth, max: base + lfoDepth, type: "sine" });
      lfo.connect(o.detune);
      lfo.start();
      droneLFOs.push(lfo);
      return o;
    });

    // Enterprise — blueprint sec 3 "control/silence": a near-inaudible
    // steady sub hum (50-80Hz) under the near-silence, gated by progress
    // in tick(). Separate node (not reusing the D-minor drones) since it
    // needs to fade in/out independently of the ambient bed's own volume.
    const humGain = new Tone.Gain(0).connect(duckGain);
    const humOsc  = new Tone.Oscillator(64, "sine");
    humOsc.connect(humGain); humOsc.start();

    // noise
    const noiseFilter = new Tone.Filter(900, "bandpass"); noiseFilter.Q.value = 1.1;
    const noiseGain   = new Tone.Gain(0).connect(duckGain);
    noiseFilter.connect(noiseGain);
    const noise = new Tone.Noise("brown"); noise.connect(noiseFilter); noise.start();

    // AI emergence chord (A major triad, detuned → locks in)
    const aiGain = new Tone.Gain(0).connect(duckGain);
    const aiLock: number[] = [];
    const aiOsc = [220.0, 277.18, 329.63].map((f) => {
      const lt = (Math.random() * 2 - 1) * 36; aiLock.push(lt);
      const o  = new Tone.Oscillator(f, "sine"); o.volume.value = -9;
      o.detune.value = lt; o.connect(aiGain); o.start();
      return o;
    });

    // AI "chaos noise + random bursts" (blueprint sec 6) — literal noise
    // hits at the start of the chapter that thin out as harmonic lock
    // approaches, rather than only ever hearing the continuous detuned
    // chord settle. Random-triggered from tick() while aiP is low.
    const aiNoiseGain = new Tone.Gain(0).connect(duckGain);
    const aiNoiseFilt = new Tone.Filter(1800, "bandpass"); aiNoiseFilt.Q.value = 0.8;
    aiNoiseFilt.connect(aiNoiseGain);
    const aiNoise = new Tone.Noise("white"); aiNoise.connect(aiNoiseFilt); aiNoise.start();

    // shared short-tail reverb send — takes the micro-interaction sounds
    // (plock/tick/zap) from "dry synth demo" to something that feels like
    // it's actually in the same space as the ambient bed.
    const fxReverb = new Tone.Reverb({ decay: 1.8, wet: 0.32 }).connect(duckGain);
    await fxReverb.generate();

    // mouse-move breath on Hero — ambient whisper, barely-there.
    // Very soft sine ping with dark lowpass (640 Hz) so it blends into the
    // drone bed rather than cutting through it. High reverb send (0.88) lets
    // it dissolve into the room rather than read as a note. Volume (-24 dB on
    // the synth + 0.08 gain) keeps it felt-not-heard. Random pan ±0.35 adds
    // subtle stereo movement without distracting ping-pong.
    const plockGain = new Tone.Gain(0.08).connect(duckGain);
    const plockPan  = new Tone.Panner(0);
    const plockLP   = new Tone.Filter(640, "lowpass").connect(plockGain);
    plockPan.connect(plockLP);
    const plockReverbSend = new Tone.Gain(0.88).connect(fxReverb);
    plockPan.connect(plockReverbSend);
    const plockSynth = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: { attack: 0.014, decay: 0.65, sustain: 0, release: 1.0 },
    });
    plockSynth.volume.value = -24;
    plockSynth.connect(plockPan);

    const tickGain = new Tone.Gain(0.16).connect(duckGain);
    const tickHP   = new Tone.Filter(1100, "highpass");
    tickHP.connect(tickGain);

    // Enterprise's own UI-click fingerprint (blueprint sec 3: "dry,
    // metallic") — distinct timbre from the generic hover tick used
    // everywhere else, gated to that chapter's progress range in uiTick().
    const dryClickGain = new Tone.Gain(0.13).connect(duckGain);
    const dryClick = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.08, release: 0.02 },
      harmonicity: 3.1, modulationIndex: 16, resonance: 2800, octaves: 0.8,
    }).connect(dryClickGain);
    const tickSynth = new Tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.02 },
    }).connect(tickHP);

    // gaming zaps
    const zapGain = new Tone.Gain(0.11).connect(duckGain);
    // Gaming "spatial panning L/R" (blueprint sec 4) — widened depth so
    // zaps swing further into each ear instead of a subtle center wobble.
    const zapPan  = new Tone.AutoPanner({ frequency: 4, depth: 0.95 }).connect(zapGain); zapPan.start();
    const zapBP   = new Tone.Filter(2200, "bandpass");
    zapBP.connect(zapPan);
    zapBP.connect(fxReverb);
    const zapSynth = new Tone.Synth({
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.03 },
    }).connect(zapBP);

    // transformation collapse (routes post-duck for impact)
    const subGain  = new Tone.Gain(0.85).connect(masterGain);
    const sub      = new Tone.MembraneSynth({ pitchDecay: 0.22, octaves: 5,
      envelope: { attack: 0.005, decay: 0.6, sustain: 0, release: 1.4 } }).connect(subGain);

    const chordGain  = new Tone.Gain(0).connect(masterGain);
    const cleanChord = new Tone.PolySynth(Tone.Synth).connect(chordGain);
    cleanChord.set({ oscillator: { type: "sine" }, envelope: { attack: 1.4, decay: 0.4, sustain: 0.5, release: 4 } });

    // DeFi build-sequence: each step gets its own rising note (blueprint
    // sec 5 — "every pipeline element has its own sonic fingerprint"),
    // routed through the same reverb send as the other micro-interactions.
    const txGain  = new Tone.Gain(0.22).connect(duckGain);
    const txSynth = new Tone.PolySynth(Tone.Synth).connect(txGain);
    txSynth.connect(fxReverb);
    txSynth.set({ oscillator: { type: "triangle" }, envelope: { attack: 0.002, decay: 0.18, sustain: 0, release: 0.25 } });

    nodes.current = { masterGain, duckGain, ambGain, ambFilter, noiseGain, drones, droneLFOs, baseDet,
      aiOsc, aiLock, aiGain, aiNoise, aiNoiseGain, plockSynth, plockPan, plockGain,
      tickSynth, tickGain, dryClick, dryClickGain, humOsc, humGain,
      zapSynth, zapPan, zapGain, sub, cleanChord, chordGain, txSynth, txGain };

    readyRef.current = true;
  }, []);

  // Stable ref so tick can call fireTransform without circular deps
  const fireTransformRef = useRef<() => void>(() => {});

  const tick = useCallback(() => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    const progress = useScrollStore.getState().progress;
    const { ambGain, ambFilter, noiseGain, drones, baseDet, aiOsc, aiLock, aiGain,
      aiNoiseGain, humGain } = nodes.current;
    const s = sample(progress);

    const prevProg = tick._prev ?? 0;
    const velo = Math.min(Math.abs(progress - prevProg) * 60, 1);
    tick._prev = progress;

    ambGain.gain.rampTo(s.ambVol, 0.12);
    ambFilter.frequency.rampTo(s.ambCut, 0.15);
    noiseGain.gain.rampTo(s.ambNoise, 0.15);
    const det = velo * 22;
    drones.forEach((o, i) => o.detune.rampTo(baseDet[i] + det, 0.1));

    const aiP  = Math.min(1, Math.max(0, (progress - 0.62) / (0.80 - 0.62)));
    const aiOn = progress > 0.58 && progress < 0.83 ? 1 : 0;
    aiGain.gain.rampTo(aiP * aiOn * 0.10, 0.2);
    aiOsc.forEach((o, k) => o.detune.rampTo(aiLock[k] * (1 - aiP), 0.2));

    // AI "chaos noise + random bursts" thinning out as harmonic lock nears —
    // probability of a burst this tick falls as aiP climbs, fully off past
    // the halfway point so the back half of the chapter reads as resolved.
    if (aiOn && aiP < 0.55 && Math.random() < (0.55 - aiP) * 0.22) {
      aiNoiseGain.gain.rampTo(0.05 * (1 - aiP), 0.01);
      setTimeout(() => nodes.current?.aiNoiseGain.gain.rampTo(0, 0.16), 70);
    } else if (!aiOn) {
      aiNoiseGain.gain.rampTo(0, 0.3);
    }

    // Enterprise "control/silence" steady sub hum (blueprint sec 3),
    // triangular envelope peaking at the chapter's own stop (0.2778).
    const entOn = Math.max(0, 1 - Math.abs(progress - 0.2778) / 0.09);
    humGain.gain.rampTo(entOn * 0.045, 0.3);

    if (!transformFiredRef.current && progress >= 0.788) { fireTransformRef.current(); transformFiredRef.current = true; }
    if (transformFiredRef.current && progress < 0.74)    { transformFiredRef.current = false; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) as ((...args: unknown[]) => void) & { _prev?: number };

  const fireTransform = useCallback(async () => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    const Tone = await getTone();
    const { duckGain, sub, cleanChord, chordGain } = nodes.current;
    const n = Tone.now();
    duckGain.gain.cancelScheduledValues(n);
    duckGain.gain.rampTo(0.0, 0.3);
    sub.triggerAttackRelease("C1", "2n", n + 0.34);
    setTimeout(() => {
      if (!enabledRef.current) return;
      cleanChord.triggerAttackRelease(["C3", "G3", "E4", "B4"], "2n");
      chordGain.gain.rampTo(0.10, 1.4);
      duckGain.gain.rampTo(1.0, 1.6);
      setTimeout(() => { chordGain.gain.rampTo(0.0, 3.5); }, 3000);
    }, 1500);
  }, []);

  // keep ref in sync so tick can call it without deps
  useEffect(() => { fireTransformRef.current = fireTransform; }, [fireTransform]);

  const enable = useCallback(async () => {
    if (!readyRef.current) {
      await build();
      intervalRef.current = setInterval(tick, 90);
    }
    enabledRef.current = true;
    nodes.current?.masterGain.gain.rampTo(1, 0.4);
  }, [build, tick]);

  const disable = useCallback(() => {
    enabledRef.current = false;
    nodes.current?.masterGain.gain.rampTo(0, 0.25);
  }, []);

  const plock = useCallback(async () => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    const now = performance.now();
    if (now - lastPlockRef.current < 220) return;
    lastPlockRef.current = now;
    // sparse: ~30 % of events produce no sound — keeps the texture
    // from feeling mechanical as the user trails the cursor.
    if (Math.random() < 0.30) return;
    const Tone = await getTone();
    const t = Math.max(Tone.now() + 0.001, lastPlockTimeRef.current + 0.001);
    lastPlockTimeRef.current = t;
    // Low D-minor tones match the ambient drone bed.
    // Varying between D3/F3/G3/A3/C4 keeps the whisper from being monotone
    // while still reading as atmosphere rather than melody.
    const notes = ["D3", "F3", "G3", "A3", "C4", "D4"];
    const note  = notes[Math.floor(Math.random() * notes.length)];
    nodes.current.plockPan.pan.value = (Math.random() * 2 - 1) * 0.35;
    nodes.current.plockSynth.triggerAttackRelease(note, "4n", t);
  }, []);

  const maybeZap = useCallback(async () => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    const progress = useScrollStore.getState().progress;
    if (progress < 0.36 || progress > 0.50) return;
    const now = performance.now();
    if (now - lastZapRef.current < 500 + Math.random() * 700) return;
    lastZapRef.current = now;
    const ns = ["E6", "A6", "B6", "D7", "G6"];
    nodes.current.zapPan.frequency.rampTo(2 + Math.random() * 6, 0.05);
    nodes.current.zapSynth.triggerAttackRelease(ns[Math.floor(Math.random() * ns.length)], "64n");
  }, []);

  const uiTick = useCallback((hi: boolean) => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    // Enterprise gets its own dry/metallic click fingerprint (blueprint
    // sec 3) instead of the generic triangle tick used in every other
    // chapter — same hover trigger, different instrument depending on
    // where the user actually is.
    const progress = useScrollStore.getState().progress;
    if (progress > 0.20 && progress < 0.36) {
      nodes.current.dryClick.triggerAttackRelease(hi ? "32n" : "16n", "+0");
      return;
    }
    nodes.current.tickSynth.triggerAttackRelease(hi ? "C7" : "G5", "64n");
  }, []);

  // DeFi pipeline step: a single ascending note per step (D4..C5), and a
  // resolved two-note "success" chime on the final step (Production) —
  // matches the blueprint's "click = send, success = ascending chime".
  const defiStep = useCallback(async (step: number, total: number) => {
    if (!readyRef.current || !enabledRef.current || !nodes.current) return;
    const Tone = await getTone();
    const scale = ["D4", "F4", "G4", "A4", "C5", "D5", "F5"];
    const note = scale[Math.min(step - 1, scale.length - 1)];
    const n = Tone.now();
    nodes.current.txSynth.triggerAttackRelease(note, "16n", n);
    if (step >= total) {
      nodes.current.txSynth.triggerAttackRelease(["C5", "G5"], "8n", n + 0.12);
    }
  }, []);

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    nodes.current?.masterGain.dispose();
  }, []);

  return { enable, disable, plock, maybeZap, uiTick, defiStep };
}
