export function createAudio() {
  let ctx: AudioContext | null = null;
  let muted = false;
  let lastBoom = 0;

  function context() {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }

  function unlock() {
    context();
  }

  function setMuted(v: boolean) {
    muted = v;
  }

  function noise(seconds: number) {
    const c = context();
    const n = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function boom(intensity: number) {
    if (muted) return;
    const now = performance.now();
    if (now - lastBoom < 400) return;
    lastBoom = now;
    const c = context();
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    const filter = c.createBiquadFilter();
    o.type = "sine";
    o.frequency.setValueAtTime(70 + intensity * 30, t);
    o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22 * intensity, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    const src = c.createBufferSource();
    src.buffer = noise(0.8);
    filter.type = "lowpass";
    filter.frequency.value = 240;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.15 * intensity, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(c.destination);
    src.connect(filter).connect(ng).connect(c.destination);
    o.start(t);
    o.stop(t + 1.15);
    src.start(t);
    src.stop(t + 0.8);
  }

  function knock() {
    if (muted) return;
    const c = context();
    const t = c.currentTime;
    for (let i = 0; i < 3; i++) {
      const src = c.createBufferSource();
      src.buffer = noise(0.06);
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 180;
      const g = c.createGain();
      const st = t + i * 0.18;
      g.gain.setValueAtTime(0.2, st);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.07);
      src.connect(f).connect(g).connect(c.destination);
      src.start(st);
      src.stop(st + 0.08);
    }
  }

  function hum() {
    if (muted) return;
    const c = context();
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = 440;
    const o2 = c.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = 554;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g);
    o2.connect(g);
    g.connect(c.destination);
    o.start(t);
    o2.start(t);
    o.stop(t + 1.7);
    o2.stop(t + 1.7);
  }

  return { unlock, setMuted, boom, knock, hum };
}

export type Audio = ReturnType<typeof createAudio>;
