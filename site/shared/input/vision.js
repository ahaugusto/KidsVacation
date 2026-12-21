// Facade over MediaPipe Tasks Vision. Loads the library and each model only once, on demand,
// and falls back from GPU to CPU. The version is pinned here and nowhere else (see ADR-0003).
export const MP_VERSION = '1.2.3';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`;
const MODELS = {
  pose: { task: 'PoseLandmarker', url: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task', opts: { numPoses: 1 } },
  hands: { task: 'HandLandmarker', url: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task', opts: { numHands: 2 } },
  // face mesh + blendshapes (jawOpen, cheekPuff...): used by the diving game to see the breath
  face: { task: 'FaceLandmarker', url: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task', opts: { numFaces: 1, outputFaceBlendshapes: true } }
};

export class Vision {
  #lib; #files; #models = {};

  has(kind) { return !!this.#models[kind]; }
  get(kind) { return this.#models[kind]; }

  async load(kind, extra = {}) {
    if (this.#models[kind]) return this.#models[kind];
    const m = MODELS[kind]; if (!m) throw new Error(`Unknown model "${kind}"`);
    this.#lib ||= await import(`${CDN}/vision_bundle.mjs`);
    this.#files ||= await this.#lib.FilesetResolver.forVisionTasks(`${CDN}/wasm`);
    const Task = this.#lib[m.task];
    const options = delegate => ({ baseOptions: { modelAssetPath: m.url, delegate }, runningMode: 'VIDEO', ...m.opts, ...extra });
    try { this.#models[kind] = await Task.createFromOptions(this.#files, options('GPU')); }
    catch { this.#models[kind] = await Task.createFromOptions(this.#files, options('CPU')); }
    return this.#models[kind];
  }
}
