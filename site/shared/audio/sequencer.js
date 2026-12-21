// Look-ahead music scheduler (the "two clocks" technique): a timer wakes every 40 ms and
// schedules the notes of the next 200 ms on the audio clock, so music never stutters.
// Strategy pattern: the song is any object with { stepSeconds(): number, play(engine, step, t0, dur) }.
export class Sequencer {
  constructor(engine, song, { lookahead = 0.2, interval = 40, isMuted = () => false } = {}) {
    Object.assign(this, { engine, song, lookahead, isMuted });
    this.on = false; this.step = 0; this.next = 0;
    this.timer = setInterval(() => this.tick(), interval);
  }

  start() { this.on = true; }
  stop() { this.on = false; }
  setSong(song) { this.song = song; this.step = 0; }

  tick() {
    const e = this.engine;
    if (!e.ready || !this.on || this.isMuted() || e.vol.music <= 0) { this.next = 0; return; }
    const now = e.ctx.currentTime;
    if (this.next < now) this.next = now + 0.05;
    while (this.next < now + this.lookahead) {
      const dur = this.song.stepSeconds();
      this.song.play(e, this.step, this.next, dur);
      this.next += dur; this.step++;
    }
  }

  dispose() { clearInterval(this.timer); }
}
