const AudioSys = (() => {
  let ctx = null;
  let muted = true;
  let unlocked = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function unlock() {
    unlocked = true;
    ensure();
  }

  function setMuted(value) {
    muted = !!value;
    if (!muted) unlock();
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, dur, type, gain, when = 0, slide = 0) {
    if (muted || !unlocked) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, when = 0) {
    if (muted || !unlocked) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + when;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    const f = ac.createBiquadFilter();
    src.buffer = buffer;
    f.type = "bandpass";
    f.frequency.value = 900;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(ac.destination);
    src.start(t);
  }

  return {
    unlock,
    setMuted,
    isMuted,
    unscrew() {
      tone(420, 0.16, "triangle", 0.05, 0, 180);
      tone(640, 0.12, "sine", 0.03, 0.04, 80);
      noise(0.08, 0.03);
    },
    land() {
      tone(520, 0.09, "sine", 0.05);
      tone(780, 0.08, "triangle", 0.03, 0.03);
    },
    tray() {
      tone(300, 0.1, "sine", 0.04);
    },
    box() {
      tone(523, 0.12, "sine", 0.05);
      tone(659, 0.12, "sine", 0.045, 0.08);
      tone(784, 0.18, "triangle", 0.05, 0.16);
    },
    fall() {
      noise(0.18, 0.04);
      tone(180, 0.2, "sine", 0.03, 0, -60);
    },
    blocked() {
      tone(160, 0.08, "square", 0.02);
    },
    win() {
      tone(523, 0.14, "sine", 0.05);
      tone(659, 0.14, "sine", 0.05, 0.12);
      tone(784, 0.14, "sine", 0.05, 0.24);
      tone(1046, 0.28, "triangle", 0.055, 0.36);
    },
    tap() {
      tone(480, 0.05, "sine", 0.025);
    },
  };
})();

export default AudioSys;
