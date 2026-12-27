// 浏览器内导出：逐帧推进（与播放速度无关）→ WebCodecs → mp4 / webm；没有 WebCodecs 就按实时录制（MediaRecorder）。
import { Muxer as Mp4, ArrayBufferTarget as T4, FileSystemWritableFileStreamTarget as F4 } from 'mp4-muxer';
import { Muxer as Webm, ArrayBufferTarget as Tw, FileSystemWritableFileStreamTarget as Fw } from 'webm-muxer';
const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const A_AAC = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 }, A_OPUS = { codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 };
const ok = async (C, cfg) => { try { return !!(await C.isConfigSupported(cfg)).supported; } catch { return false; } };
/** 选一套这台机器真能编的编码。返回 null = 只能实时录制 */
export async function pickCodec(w, h, fps, bitrate, want = 'mp4') {
  if (!window.VideoEncoder || !window.VideoFrame || !window.AudioEncoder) return null; const base = { width: w, height: h, framerate: fps, bitrate, latencyMode: 'quality' }, big = w * h * fps > 2100000 * 31;
  const aac = await ok(AudioEncoder, A_AAC), opus = await ok(AudioEncoder, A_OPUS);
  if (want !== 'webm') for (const codec of big ? ['avc1.640033', 'avc1.640034', 'avc1.4d0033'] : ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { const v = { ...base, codec, avc: { format: 'avc' } }; if ((aac || opus) && await ok(VideoEncoder, v)) return { ext: 'mp4', mime: 'video/mp4', v, a: aac ? A_AAC : A_OPUS, mv: 'avc', ma: aac ? 'aac' : 'opus' }; }
  if (opus) for (const [codec, mv] of [[big ? 'vp09.00.51.08' : 'vp09.00.40.08', 'V_VP9'], ['vp8', 'V_VP8']]) { const v = { ...base, codec }; if (await ok(VideoEncoder, v)) return { ext: 'webm', mime: 'video/webm', v, a: A_OPUS, mv, ma: 'A_OPUS' }; }
  return want === 'webm' ? pickCodec(w, h, fps, bitrate) : null;
}
// 大文件边编边写进浏览器自己的私有磁盘（OPFS），不占内存；写不了就留在内存里
const TMP = 'eot-export'; async function disk() { try { const d = await navigator.storage.getDirectory(); const f = await d.getFileHandle(TMP, { create: true }); if (!f.createWritable) return null; return { f, s: await f.createWritable() }; } catch { return null; } }
export async function clearTemp() { try { await (await navigator.storage.getDirectory()).removeEntry(TMP); } catch { } }
const bail = () => new DOMException('cancelled', 'AbortError');
/** 一卷胶片：可以接着写好几段（一段 = 一部影片，或其中一场）。film.part({edit,pcm,from,to}) … film.finish() → Blob */
export async function openFilm({ canvas, w, h, fps = 24, bitrate = 12e6, codec, total, signal, onProgress, onFrame }) {
  const mp4 = codec.ext === 'mp4', big = total * bitrate / 8 > 3.5e8 ? await disk() : null, target = big ? new (mp4 ? F4 : Fw)(big.s, { chunked: true }) : mp4 ? new T4() : new Tw();
  const mux = mp4 ? new Mp4({ target, video: { codec: 'avc', width: w, height: h, frameRate: fps }, audio: { codec: codec.ma, numberOfChannels: 2, sampleRate: 48000 }, fastStart: big ? false : 'in-memory', firstTimestampBehavior: 'offset' }) : new Webm({ target, video: { codec: codec.mv, width: w, height: h, frameRate: fps }, audio: { codec: 'A_OPUS', numberOfChannels: 2, sampleRate: 48000 }, firstTimestampBehavior: 'offset' });
  let err = null, n = 0, ap = 0; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { err = e; } }), ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: (e) => { err = e; } }); ve.configure(codec.v); ae.configure(codec.a);
  const chk = () => { if (err) throw err; if (signal?.aborted) throw bail(); }, NT = Math.max(1, Math.round(total * fps)), t0 = performance.now(), B = 4800;
  const close = () => { for (const e of [ve, ae]) if (e.state !== 'closed') try { e.close(); } catch { } };
  return {
    async part({ edit, pcm, from = 0, to = edit.dur }) {
      const N = Math.max(1, Math.round((to - from) * fps)), L = pcm.getChannelData(0), R = pcm.getChannelData(1), a0 = Math.round(from * 48000), aN = Math.round(N / fps * 48000), base = ap, v0 = n; let q = 0;
      const audioTo = (sec) => { const end = Math.min(aN, Math.ceil(sec * 48000)); while (q < end) { const k = Math.min(B, aN - q), d = new Float32Array(k * 2), s = a0 + q, m = Math.max(0, Math.min(k, L.length - s)); if (m) { d.set(L.subarray(s, s + m), 0); d.set(R.subarray(s, s + m), k); } if (from > 0 && q < 1440) for (let i = 0; i < k && q + i < 1440; i++) { d[i] *= (q + i) / 1440; d[k + i] *= (q + i) / 1440; } if (to < edit.dur - .1 && aN - q < 9600 + B) for (let i = 0; i < k; i++) { const g = Math.min(1, (aN - q - i) / 9600); d[i] *= g; d[k + i] *= g; } const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round((base + q) / 48000 * 1e6), data: d }); ae.encode(a); a.close(); q += k; } };
      try { for (let i = 0; i < N; i++) {
        chk(); const T = from + i / fps, w8 = edit.prepare?.(T); if (w8) await w8; edit.frame(T); const f = new VideoFrame(canvas, { timestamp: Math.round((v0 + i) / fps * 1e6), duration: Math.round(1e6 / fps) }); ve.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close(); n++; onFrame?.(i); audioTo((i + 1) / fps + .5);
        if (i % 3 === 0) { onProgress?.(n / NT, (performance.now() - t0) / 1000 * (NT / n - 1)); await tick(); } while (ve.encodeQueueSize > 6) { chk(); await new Promise((r) => setTimeout(r, 4)); }
      } audioTo(1e9); ap = base + aN; } catch (e) { close(); big?.s.abort?.().catch(() => { }); throw e; }
    },
    async finish() { try { await ve.flush(); await ae.flush(); chk(); mux.finalize(); if (big) { await big.s.close(); const f = await big.f.getFile(); return new File([f], f.name, { type: codec.mime }); } return new Blob([target.buffer], { type: codec.mime }); } finally { close(); } },
  };
}
/** 只要声音：能编 AAC 就给 M4A，否则 WAV。next() 依次给出 {pcm, from, to}，没有了给 null */
export async function audioOnly(next, { signal } = {}) {
  const aac = window.AudioEncoder && await ok(AudioEncoder, A_AAC), out = []; let ap = 0, err = null, mux, ae; if (aac) { mux = new Mp4({ target: new T4(), audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 }, fastStart: 'in-memory' }); ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: (e) => { err = e; } }); ae.configure(A_AAC); }
  for (let p; (p = await next());) { if (signal?.aborted) throw bail(); const L = p.pcm.getChannelData(0), R = p.pcm.getChannelData(1), a = Math.round((p.from || 0) * 48000), z = Math.min(L.length, Math.round((p.to ?? 1e9) * 48000)); if (!aac) { const d = new Int16Array((z - a) * 2); for (let i = 0; i < z - a; i++) { d[i * 2] = L[a + i] * 32767; d[i * 2 + 1] = R[a + i] * 32767; } out.push(d); ap += z - a; continue; } for (let q = a; q < z; q += 4800) { const k = Math.min(4800, z - q), d = new Float32Array(k * 2); d.set(L.subarray(q, q + k), 0); d.set(R.subarray(q, q + k), k); const f = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(ap / 48000 * 1e6), data: d }); ae.encode(f); f.close(); ap += k; if (err) throw err; if (ae.encodeQueueSize > 40) await new Promise((r) => setTimeout(r, 4)); } }
  if (aac) { await ae.flush(); ae.close(); mux.finalize(); return { blob: new Blob([mux.target.buffer], { type: 'audio/mp4' }), ext: 'm4a' }; } const h = new DataView(new ArrayBuffer(44)), S = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))), n = ap * 4; S(0, 'RIFF'); h.setUint32(4, 36 + n, true); S(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true); h.setUint32(24, 48000, true); h.setUint32(28, 192000, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true); S(36, 'data'); h.setUint32(40, n, true); return { blob: new Blob([h, ...out], { type: 'audio/wav' }), ext: 'wav' };
}
/** 退路：实时录制，标签页要留在前台 */
export async function record({ edit, canvas, fps = 24, bitrate = 12e6, pcm, ctx, onProgress, onFrame, signal, from = 0, to = edit.dur }) {
  if (!window.MediaRecorder || !canvas.captureStream) throw new Error('这个浏览器不能导出视频，换 Chrome、Edge 或新版 Safari 试试'); await ctx.resume(); const st = canvas.captureStream(fps), dst = ctx.createMediaStreamDestination(), src = ctx.createBufferSource(); src.buffer = pcm; src.connect(dst); dst.stream.getAudioTracks().forEach((t) => st.addTrack(t));
  const mt = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)), rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: bitrate }), parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data); { const w8 = edit.prepare?.(from); if (w8) await w8; } edit.frame(from); const stop = new Promise((r) => { rec.onstop = r; });
  rec.start(1000); const t0 = ctx.currentTime + .05; src.start(t0, from); let dead = false; await new Promise((done) => { let last = -1; const f = () => { const t = Math.max(0, ctx.currentTime - t0); if (signal?.aborted) { dead = true; done(); return; } if (t >= to - from) { done(); return; } if (t - last >= .9 / fps) { last = t; if (!edit.prepare?.(from + t)) edit.frame(from + t); onFrame?.(0); onProgress?.(t / (to - from), to - from - t); } requestAnimationFrame(f); }; f(); });
  try { src.stop(); } catch { } rec.stop(); await stop; st.getTracks().forEach((t) => t.stop()); if (dead) throw new DOMException('cancelled', 'AbortError'); return new Blob(parts, { type: rec.mimeType.split(';')[0] });
}
