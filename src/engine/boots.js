// 靴子不许从长袍里戳出来。袍子先画，画到的像素记下“这是谁的袍子”（模板缓冲）；靴子和小腿后画，本人袍子已经画过的地方就不画。
// 这样靴子只会从下摆底下露出来。墨线是后期照深度描的，靴子没画、深度也没写，线自然跟着没有；影子那一趟照旧。
// 只记袍子朝外的一面：从底下看得见里子的时候，里子前面的靴子照画。没有模板缓冲的画布上等于没开，照老样子画。
import * as THREE from 'three';
const LEG = /^(foot|toe|shin)_/, ALL = 0xffffffff; let N = 0;
/** 下摆够不够长，盖不盖得住小腿（米）：短衣、甲、露小腿的不管 */
export const HEM = .31;
/** 模型取来时做一次：脚、脚趾、小腿的三角形分出去，另成一块网格，骨架和顶点共用 */
export function splitBoots(root) {
  const L = []; root.traverse((o) => { if (o.isSkinnedMesh && o.geometry.userData.hem?.B?.y <= HEM && o.geometry.index) L.push(o); }); const robe = L[0]; if (robe) root.traverse((o) => { if (o.isSkinnedMesh && !L.includes(o) && o.geometry.index && !o.geometry.userData.hem && !o.morphTargetDictionary && !o.userData.boots) L.push(o); }); /* 靴子和袍子不在一块网格里的（丝绸人），照样分出来，记在袍子名下 */
  if (L.length) root.updateMatrixWorld(true); const v = new THREE.Vector3(), X = new THREE.Matrix4();
  for (const o of L) {
    const G = o.geometry, I = G.index.array, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nm = o.skeleton.bones.map((b) => LEG.test(b.name)), n = G.attributes.position.count, leg = new Uint8Array(n), h = G.userData.hem, low = h ? Math.min(...['B', 'L', 'R'].map((k) => h[k]?.y ?? 9)) - .03 : -9; X.copy(o.skeleton.boneInverses[0]).premultiply(o.skeleton.bones[0].matrixWorld).multiply(o.bindMatrix);
    for (let i = 0; i < n; i++) { let b = -1, k = 0; for (let c = 0; c < 4; c++) { const v = W.getComponent(i, c); if (v > b) { b = v; k = J.getComponent(i, c); } } leg[i] = nm[k] || v.fromBufferAttribute(G.attributes.position, i).applyMatrix4(X).y < low /* 比下摆还低的只能是鞋，不管骨头权重怎么写的 */ ? 1 : 0; }
    const A = [], B = []; for (let t = 0; t < I.length; t += 3) (leg[I[t]] + leg[I[t + 1]] + leg[I[t + 2]] > 1 ? B : A).push(I[t], I[t + 1], I[t + 2]); if (!B.length || !A.length) continue;
    const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.morphAttributes = G.morphAttributes; g.morphTargetsRelative = G.morphTargetsRelative; g.boundingSphere = G.boundingSphere; g.boundingBox = G.boundingBox; const T = I.constructor; g.setIndex(new THREE.BufferAttribute(new T(B), 1)); G.setIndex(new THREE.BufferAttribute(new T(A), 1));
    const m = new THREE.SkinnedMesh(g, o.material); m.name = o.name + '_boots'; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.bind(o.skeleton, o.bindMatrix); m.bindMode = o.bindMode; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.frustumCulled = false; m.renderOrder = .5; m.userData.boots = robe.name; m.userData.apart = o !== robe; o.parent.add(m);
  }
}
/** 每个人各自挂上：on() 说这会儿管不管（坐、跪、躺的时候脚本来就在袍子前头，不管） */
export function wearBoots(root, on = () => true) {
  const M = new Map(); root.traverse((o) => { if (o.isSkinnedMesh) M.set(o.name, o); }); let id = 0;
  for (const b of M.values()) {
    const o = M.get(b.userData.boots); if (!o) continue; id ||= N++ % 255 + 1; const ref = id; if (!b.userData.apart) { b.skeleton = o.skeleton; b.morphTargetInfluences = o.morphTargetInfluences; b.morphTargetDictionary = o.morphTargetDictionary; }
    // 正反面写不写要分开：掩码分开在网页里是违规的，只能分开“画过以后怎么办”。三家自己记着上一次的设定，先按它的记法设一遍，它就不会再来改
    const K = THREE.KeepStencilOp, R = THREE.ReplaceStencilOp, back = (r, gl, op) => gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, op);
    const was = o.onBeforeRender, then = o.onAfterRender; o.onBeforeRender = (r, s, c, g, m, q) => { was.call(o, r, s, c, g, m, q); if (!on()) return; m.stencilWrite = true; m.stencilRef = ref; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilFail = m.stencilZFail = K; m.stencilZPass = R; m.stencilWriteMask = m.stencilFuncMask = ALL; const gl = r?.getContext?.(), S = r?.state?.buffers?.stencil; if (gl?.stencilOpSeparate && S) { S.setOp(K, K, R); back(r, gl, gl.KEEP); } };
    o.onAfterRender = (r, s, c, g, m, q) => { then.call(o, r, s, c, g, m, q); if (!m.stencilWrite) return; m.stencilWrite = false; const gl = r?.getContext?.(); if (gl?.stencilOpSeparate) back(r, gl, gl.REPLACE); };
    b.onBeforeRender = (r, s, c, g, m) => { if (!on()) return; m.stencilWrite = true; m.stencilRef = ref; m.stencilFunc = THREE.NotEqualStencilFunc; m.stencilZPass = THREE.KeepStencilOp; m.stencilWriteMask = m.stencilFuncMask = ALL; }; b.onAfterRender = (r, s, c, g, m) => { m.stencilWrite = false; };
  }
  return id;
}
