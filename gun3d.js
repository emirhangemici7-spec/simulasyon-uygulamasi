/* Nişan Lab 3B tabanca görüntüleyici (WebGL1, bağımlılık yok).
   Modeller: models/<ad>.json + models/<ad>.bin + models/tex/*.jpg */
(function () {
  "use strict";
  const m4 = {
    id() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    persp2(fx, fy, cx, cy, W, H, n, f) { // piksel odak (fx,fy) ve ana nokta (cx,cy)
      const o = new Float32Array(16); o[0] = 2 * fx / W; o[5] = 2 * fy / H; o[8] = 1 - 2 * cx / W; o[9] = 2 * cy / H - 1;
      o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    tr(x, y, z) { const o = m4.id(); o[12] = x; o[13] = y; o[14] = z; return o; },
    rx(a) { const o = m4.id(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
    ry(a) { const o = m4.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
    sc(s) { const o = m4.id(); o[0] = o[5] = o[10] = s; return o; }
  };
  const VS = `attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;uniform mat4 uMVP;uniform mat4 uM;varying vec3 vN;varying vec2 vT;varying vec3 vW;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vT=aT;gl_Position=uMVP*vec4(aP,1.);}`;
  const FS = `precision mediump float;varying vec3 vN;varying vec2 vT;varying vec3 vW;uniform sampler2D uTex;uniform float uHas;uniform vec3 uCol;uniform float uMet;uniform float uRou;uniform float uAlpha;uniform vec3 uEye;uniform float uDim;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 base=uCol;float a=1.;if(uHas>.5){vec4 t=texture2D(uTex,vT);base=t.rgb;a=t.a;}
base=pow(base,vec3(2.2));
vec3 L1=normalize(vec3(.4,.9,.5)),L2=normalize(vec3(-.6,.3,-.4)),v=normalize(uEye-vW);
float d=max(dot(n,L1),0.)*.9+max(dot(n,L2),0.)*.3+.22+.18*(n.y*.5+.5);
vec3 r=reflect(-v,n);float env=mix(.05,.9,smoothstep(-.4,.9,r.y));
float sp=pow(max(dot(r,L1),0.),mix(80.,6.,uRou))*(1.-uRou*.7);
vec3 col=base*d*(1.-uMet*.75)+mix(vec3(.04),base,uMet)*(env*(.3+.7*uMet)+sp*1.3);
col=pow(col*uDim,vec3(1./2.2));gl_FragColor=vec4(col,uAlpha>0.?min(a,uAlpha):a);}`;
  function sh(gl, t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function Renderer(canvas, opt) {
    const gl = canvas.getContext("webgl", Object.assign({ alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: false }, opt || {}));
    if (!gl) throw new Error("WebGL yok");
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const U = {}; ["uMVP", "uM", "uTex", "uHas", "uCol", "uMet", "uRou", "uAlpha", "uEye", "uDim"].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    const A = { p: gl.getAttribLocation(pr, "aP"), n: gl.getAttribLocation(pr, "aN"), t: gl.getAttribLocation(pr, "aT") };
    const white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    const R = { gl, canvas, models: {}, white };
    R.upload = function (md) {
      // her WebGL bağlamının kendi arabellekleri olur: model başına bağlam durumu
      md.ctx = md.ctx || new Map(); if (md.ctx.has(R)) return md.ctx.get(R);
      const st = {}; md.ctx.set(R, st);
      st.bufs = md.parts.map(p => {
        const mk = (tg, data) => { const b = gl.createBuffer(); gl.bindBuffer(tg, b); gl.bufferData(tg, data, gl.STATIC_DRAW); return b; };
        return { vp: mk(gl.ARRAY_BUFFER, p.P), vn: mk(gl.ARRAY_BUFFER, p.N), vt: mk(gl.ARRAY_BUFFER, p.T), ib: mk(gl.ELEMENT_ARRAY_BUFFER, p.I) };
      });
      st.texs = md.mats.map(m => {
        if (!m.img) return null; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        const pot = (m.img.width & (m.img.width - 1)) === 0; // WebGL1: yalnız 2'nin kuvvetinde mipmap
        if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
      });
      return st;
    };
    // M: model matrisi, V: görünüm, P: izdüşüm, eye: kamera dünya konumu
    R.draw = function (md, M, V, P, eye, o) {
      o = o || {}; const st = R.upload(md);
      const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h);
      if (o.clear !== false) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      gl.useProgram(pr); const MVP = m4.mul(P, m4.mul(V, M));
      gl.uniformMatrix4fv(U.uMVP, false, MVP); gl.uniformMatrix4fv(U.uM, false, M); gl.uniform3f(U.uEye, eye[0], eye[1], eye[2]); gl.uniform1f(U.uDim, o.dim == null ? 1 : o.dim);
      const order = md.parts.map((p, i) => i).sort((a, b) => (md.mats[md.parts[a].mat].alpha ? 1 : 0) - (md.mats[md.parts[b].mat].alpha ? 1 : 0));
      for (const i of order) {
        const p = md.parts[i], m = md.mats[p.mat], b = st.bufs[i];
        if (o.hide && o.hide(p.name)) continue;
        if (m.alpha) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); }
        const tx = st.texs[p.mat]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx || white); gl.uniform1i(U.uTex, 0); gl.uniform1f(U.uHas, tx ? 1 : 0);
        gl.uniform3fv(U.uCol, m.color || [.6, .6, .6]); gl.uniform1f(U.uMet, m.metal || 0); gl.uniform1f(U.uRou, m.rough == null ? .5 : m.rough); gl.uniform1f(U.uAlpha, m.alpha ? (m.a || .35) : 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vp); gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vn); gl.enableVertexAttribArray(A.n); gl.vertexAttribPointer(A.n, 3, gl.BYTE, true, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vt); gl.enableVertexAttribArray(A.t); gl.vertexAttribPointer(A.t, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.drawElements(gl.TRIANGLES, p.ni, p.i32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
      }
      gl.depthMask(true);
    };
    if (!gl.getExtension("OES_element_index_uint")) R.noU32 = true;
    return R;
  }
  async function load(name, base) {
    base = base || "models/";
    const [j, bin] = await Promise.all([fetch(base + name + ".json").then(r => r.json()), fetch(base + name + ".bin").then(r => r.arrayBuffer())]);
    const md = { name, mats: j.mats, sights: j.sights || null, optic: j.optic || [], labels: j.labels || [], parts: [] };
    for (const e of j.parts) {
      const P = new Float32Array(bin, e.pos, e.n * 3), N = new Int8Array(bin, e.nrm, e.n * 3), T = new Float32Array(bin, e.uv, e.n * 2);
      const I = e.i32 ? new Uint32Array(bin, e.idx, e.ni) : new Uint16Array(bin, e.idx, e.ni);
      md.parts.push({ name: e.name, mat: e.mat, n: e.n, ni: e.ni, i32: e.i32, P, N, T, I });
    }
    await Promise.all(md.mats.map(m => m.tex ? new Promise(res => { const im = new Image(); im.onload = () => { m.img = im; res(); }; im.onerror = () => res(); im.src = base + m.tex; }) : null));
    return md;
  }
  window.Gun3D = { m4, Renderer, load };
})();
