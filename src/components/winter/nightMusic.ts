// A slow, endless night track composed in the browser with the Web Audio API: warm pad chords
// that fade into each other, with sparse bell notes echoing through a delay and a reverb.
// Nothing is downloaded, so there's no audio file and no licensing to worry about.

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// Am9 → Fmaj7 → Cmaj7 → G6, voiced low and close so it stays soft.
const CHORDS = [
  [45, 52, 55, 59, 60],
  [41, 48, 52, 57, 64],
  [48, 55, 59, 64],
  [43, 50, 59, 64],
];
const CHORD_SECONDS = 8;
const BELL_NOTES = [69, 72, 74, 76, 79, 81]; // A minor pentatonic, so any note fits any chord

// Decaying noise works as the impulse of a large, dark room.
const makeImpulse = (ctx: AudioContext, seconds: number) => {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  return buffer;
};

export interface NightMusic {
  start: () => void;
  stop: () => void;
}

export const createNightMusic = (ctx: AudioContext): NightMusic => {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(ctx, 4.5);
  const wet = ctx.createGain();
  wet.gain.value = 0.6;
  reverb.connect(wet).connect(master);

  const bus = ctx.createGain();
  bus.gain.value = 0.7;
  bus.connect(master);
  bus.connect(reverb);

  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.value = 900;
  padFilter.connect(bus);

  const delay = ctx.createDelay(2);
  delay.delayTime.value = 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.35;
  delay.connect(feedback).connect(delay);
  delay.connect(bus);

  let timer: ReturnType<typeof setInterval> | undefined;
  let stopTimer: ReturnType<typeof setTimeout> | undefined;
  let chordIndex = 0;
  let nextChord = 0;
  let nextBell = 0;

  const pad = (midi: number, at: number) => {
    const end = at + CHORD_SECONDS + 4;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(0.035, at + 3);
    env.gain.setValueAtTime(0.035, at + CHORD_SECONDS);
    env.gain.linearRampToValueAtTime(0, end);
    env.connect(padFilter);

    for (const [type, detune] of [["sine", 0], ["triangle", 7]] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = hz(midi);
      osc.detune.value = detune;
      osc.connect(env);
      osc.start(at);
      osc.stop(end);
    }
  };

  const bell = (midi: number, at: number) => {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(0.05, at + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 3);
    env.connect(bus);
    env.connect(delay);

    for (const [multiple, level] of [[1, 1], [2, 0.2]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = hz(midi) * multiple;
      gain.gain.value = level;
      osc.connect(gain).connect(env);
      osc.start(at);
      osc.stop(at + 3.1);
    }
  };

  // Look a second ahead and queue whatever falls in that window, so timing stays sample-exact.
  const schedule = () => {
    const horizon = ctx.currentTime + 1;
    while (nextChord < horizon) {
      for (const note of CHORDS[chordIndex % CHORDS.length]) pad(note, nextChord);
      chordIndex++;
      nextChord += CHORD_SECONDS;
    }
    while (nextBell < horizon) {
      if (Math.random() > 0.3) bell(BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)], nextBell);
      nextBell += 1.2 + Math.random() * 2.3;
    }
  };

  return {
    start() {
      clearTimeout(stopTimer);
      if (!timer) {
        nextChord = ctx.currentTime + 0.1;
        nextBell = ctx.currentTime + 2;
        schedule();
        timer = setInterval(schedule, 250);
      }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2);
    },
    stop() {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
      // Keep scheduling through the fade, then let the queued notes run out silently.
      stopTimer = setTimeout(() => {
        clearInterval(timer);
        timer = undefined;
      }, 1600);
    },
  };
};
