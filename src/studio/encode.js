// 浏览器内导出：逐帧推进（与播放速度无关）→ WebCodecs → mp4 / webm；没有 WebCodecs 就按实时录制（MediaRecorder）。
import { Muxer as Mp4, ArrayBufferTarget as T4 } from 'mp4-muxer';
import { Muxer as Webm, ArrayBufferTarget as Tw } from 'webm-muxer';
const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const A_AAC = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 }, A_OPUS = { codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 };
const ok = async (C, cfg) => { try { return !!(await C.isConfigSupported(cfg)).supported; } catch { return false; } };
/** 选一套这台机器真能编的编码。返回 null = 只能实时录制 */
export async function pickCodec(w, h, fps, bitrate) {
  if (!window.VideoEncoder || !window.VideoFrame || !window.AudioEncoder) return null; const base = { width: w, height: h, framerate: fps, bitrate, latencyMode: 'quality' }, big = w * h > 2100000;
  const aac = await ok(AudioEncoder, A_AAC), opus = await ok(AudioEncoder, A_OPUS);
  for (const codec of big ? ['avc1.640033', 'avc1.4d0033'] : ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { const v = { ...base, codec, avc: { format: 'avc' } }; if ((aac || opus) && await ok(VideoEncoder, v)) return { ext: 'mp4', mime: 'video/mp4', v, a: aac ? A_AAC : A_OPUS, mv: 'avc', ma: aac ? 'aac' : 'opus' }; }
  if (opus) for (const [codec, mv] of [[big ? 'vp09.00.51.08' : 'vp09.00.40.08', 'V_VP9'], ['vp8', 'V_VP8']]) { const v = { ...base, codec }; if (await ok(VideoEncoder, v)) return { ext: 'webm', mime: 'video/webm', v, a: A_OPUS, mv, ma: 'A_OPUS' }; }
  return null;
}
/** edit.frame(T) 画到 canvas；pcm=AudioBuffer。signal.aborted 时抛 AbortError */
export async function encode({ edit, canvas, w, h, fps = 24, bitrate = 12e6, pcm, codec, onProgress, onFrame, signal }) {
  const mp4 = codec.ext === 'mp4', target = mp4 ? new T4() : new Tw(); const mux = mp4 ? new Mp4({ target, video: { codec: 'avc', width: w, height: h, frameRate: fps }, audio: { codec: codec.ma, numberOfChannels: 2, sampleRate: 48000 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' }) : new Webm({ target, video: { codec: codec.mv, width: w, height: h, frameRate: fps }, audio: { codec: 'A_OPUS', numberOfChannels: 2, sampleRate: 48000 }, firstTimestampBehavior: 'offset' });
  let err = null; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { err = e; } }); ve.configure(codec.v); const ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: (e) => { err = e; } }); ae.configure(codec.a);
  const chk = () => { if (err) throw err; if (signal?.aborted) throw new DOMException('cancelled', 'AbortError'); }, N = Math.max(1, Math.floor(edit.dur * fps)), L = pcm.getChannelData(0), R = pcm.getChannelData(1), B = 4800; let ap = 0; const audioTo = (sec) => { const end = Math.min(L.length, Math.ceil(sec * 48000)); while (ap < end) { const n = Math.min(B, L.length - ap), d = new Float32Array(n * 2); d.set(L.subarray(ap, ap + n), 0); d.set(R.subarray(ap, ap + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(ap / 48000 * 1e6), data: d }); ae.encode(a); a.close(); ap += n; } };
  const t0 = performance.now(); try {
    for (let i = 0; i < N; i++) {
      chk(); edit.frame(i / fps); const f = new VideoFrame(canvas, { timestamp: Math.round(i / fps * 1e6), duration: Math.round(1e6 / fps) }); ve.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close(); onFrame?.(i); audioTo((i + 1) / fps + .5);
      if (i % 3 === 0) { onProgress?.(i / N, (performance.now() - t0) / 1000 * (N / (i + 1) - 1)); await tick(); } while (ve.encodeQueueSize > 6) { chk(); await new Promise((r) => setTimeout(r, 4)); }
    }
    audioTo(edit.dur); await ve.flush(); await ae.flush(); chk(); mux.finalize(); onProgress?.(1, 0); return new Blob([target.buffer], { type: codec.mime });
  } finally { for (const e of [ve, ae]) if (e.state !== 'closed') try { e.close(); } catch { } }
}
/** 退路：实时录制，标签页要留在前台 */
export async function record({ edit, canvas, fps = 24, bitrate = 12e6, pcm, ctx, onProgress, onFrame, signal }) {
  if (!window.MediaRecorder || !canvas.captureStream) throw new Error('这个浏览器不能导出视频，换 Chrome、Edge 或新版 Safari 试试'); await ctx.resume(); const st = canvas.captureStream(fps), dst = ctx.createMediaStreamDestination(), src = ctx.createBufferSource(); src.buffer = pcm; src.connect(dst); dst.stream.getAudioTracks().forEach((t) => st.addTrack(t));
  const mt = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)), rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: bitrate }), parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data); edit.frame(0); const stop = new Promise((r) => { rec.onstop = r; });
  rec.start(1000); const t0 = ctx.currentTime + .05; src.start(t0); let dead = false; await new Promise((done) => { let last = -1; const f = () => { const t = Math.max(0, ctx.currentTime - t0); if (signal?.aborted) { dead = true; done(); return; } if (t >= edit.dur) { done(); return; } if (t - last >= .9 / fps) { last = t; edit.frame(t); onFrame?.(0); onProgress?.(t / edit.dur, edit.dur - t); } requestAnimationFrame(f); }; f(); });
  try { src.stop(); } catch { } rec.stop(); await stop; st.getTracks().forEach((t) => t.stop()); if (dead) throw new DOMException('cancelled', 'AbortError'); return new Blob(parts, { type: rec.mimeType.split(';')[0] });
}
