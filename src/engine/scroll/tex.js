// 长卷的贴图：按需装、按引用放。画是 sRGB 原样进出，不做色彩空间换算。
import * as THREE from 'three';
import { A, grab } from '../asset.js';
const cache = new Map();
export const tex = (path, { mirror = false, tile = false } = {}) => {
  let e = cache.get(path); if (e) { e.n++; return e.p; }
  e = { n: 1 }; cache.set(path, e);
  e.p = grab(path).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none' })).then((im) => { const t = new THREE.Texture(im); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if (mirror) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; if (tile) t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; t.userData.w = im.width; t.userData.h = im.height; e.t = t; if (e.n <= 0) { t.dispose(); cache.delete(path); } return t; }).catch((x) => { cache.delete(path); console.warn('art?', path, x?.message); return null; });
  return e.p;
};
export const untex = (path) => { const e = cache.get(path); if (!e || --e.n > 0) return; if (e.t) { e.t.dispose(); e.t.image?.close?.(); cache.delete(path); } };
let W = null; export const white = () => W ||= Object.assign(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), { needsUpdate: true });
let K = null; export const clear = () => K ||= Object.assign(new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1), { needsUpdate: true });
export { A };
