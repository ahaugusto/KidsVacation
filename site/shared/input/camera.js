// Camera service: owns the <video> element and the MediaStream.
export class Camera {
  constructor() { this.video = null; }

  get ready() { return !!this.video && this.video.readyState >= 2; }

  async start({ facing = 'user', width = 640, height = 480 } = {}) {
    this.stop();
    this.video ||= Object.assign(document.createElement('video'), { playsInline: true, muted: true });
    this.video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: width }, height: { ideal: height } }, audio: false });
    await this.video.play();
    return this.video;
  }

  stop() { this.video?.srcObject?.getTracks().forEach(t => t.stop()); }

  /** True once per new video frame (so we never run the detector twice on the same image). */
  hasNewFrame() {
    if (!this.ready || this.video.currentTime === this.lastT) return false;
    this.lastT = this.video.currentTime;
    return true;
  }

  get size() { return { vw: this.video?.videoWidth || 4, vh: this.video?.videoHeight || 3 }; }
}

/** Turns a getUserMedia error into a translated message key + argument. */
export function cameraErrorMessage(e, t) {
  return e && e.name === 'NotAllowedError' ? t('blocked') : t('camErr', e?.message || e);
}
