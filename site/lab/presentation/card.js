// The discovery card: a picture of what the magnifier saw, the name, a tag and the explanation.
// It is plain HTML (crisp text at any size, readable by screen readers), placed on the side of
// the screen away from the thing, so the child can keep exploring while it is open.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class DiscoveryCard {
  constructor(root = document.body) {
    root.insertAdjacentHTML('beforeend', `<aside class="lab-card" hidden aria-live="polite">
      <button class="lab-x" type="button">×</button>
      <canvas width="360" height="240"></canvas>
      <h2></h2><p class="lab-tag"></p><p class="lab-text"></p><p class="lab-note"></p><p class="lab-src"></p>
    </aside>`);
    this.el = root.querySelector('.lab-card');
    this.canvas = this.el.querySelector('canvas');
    this.el.querySelector('.lab-x').addEventListener('click', e => { e.stopPropagation(); this.hide(); });
    this.el.addEventListener('pointerdown', e => e.stopPropagation());
    this.timer = 0;
  }

  get open() { return !this.el.hidden; }

  /**
   * @param {{title, tag, text, note, sourceLabel, sources: [name, url][], closeLabel, side: 'left'|'right', inset?: number, picture: (ctx, w, h) => void, color}} o
   * `inset` keeps a left-side card clear of the round buttons along the left edge.
   */
  show(o) {
    const q = s => this.el.querySelector(s);
    q('h2').textContent = o.title;
    q('.lab-tag').textContent = o.tag || ''; q('.lab-tag').hidden = !o.tag;
    q('.lab-text').textContent = o.text;
    q('.lab-note').textContent = o.note || ''; q('.lab-note').hidden = !o.note;
    q('.lab-src').innerHTML = `${esc(o.sourceLabel)}: ` + (o.sources || []).map(([n, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join(', ');
    q('.lab-x').setAttribute('aria-label', o.closeLabel);
    this.el.style.setProperty('--c', o.color || '#3a4a8a');
    this.el.classList.toggle('left', o.side === 'left');
    this.el.style.left = o.side === 'left' ? Math.max(14, o.inset || 0) + 'px' : '';
    const c = this.canvas.getContext('2d'), { width: w, height: h } = this.canvas;
    c.clearRect(0, 0, w, h); o.picture?.(c, w, h);
    this.el.hidden = false;
    this.el.classList.remove('pop'); void this.el.offsetWidth; this.el.classList.add('pop');
    this.timer = o.seconds || 30;
  }

  hide() { this.el.hidden = true; this.timer = 0; }

  update(dt) { if (this.timer > 0 && (this.timer -= dt) <= 0) this.hide(); }
}
