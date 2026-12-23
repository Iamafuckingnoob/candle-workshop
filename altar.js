/* The living photograph.
   Takes a real photo of lit candles and a list of where each flame sits in it,
   then relights the photo flame by flame. Nothing is drawn on top: every pixel
   comes from the photo, brightened or darkened by the candles near it.

   flames: [x, y, height, candle] in the photo's own pixels.
     x, y    the bottom of the flame, where it meets the wick
     height  how tall the flame is
     candle  which candle it belongs to (a mirror reflection shares its number)

   If the browser has no WebGL, or the visitor asked for less motion, the plain
   photo stays and nothing here runs. */
'use strict';
(() => {
  const VERT = 'attribute vec2 a;varying vec2 v;uniform vec4 crop;void main(){v=crop.xy+(a*vec2(.5,-.5)+.5)*crop.zw;gl_Position=vec4(a,0.,1.);}';
  const FRAG = n => `
precision highp float;
#define N ${n}
varying vec2 v;
uniform sampler2D photo;
uniform vec2 size;
uniform vec4 f[N];
uniform float t;
uniform float ambient;
void main(){
  vec2 p=v*size, q=p;
  float num=0., den=0., keep=1.;
  for(int i=0;i<N;i++){
    vec4 c=f[i];
    float k=float(i);
    vec2 d=p-c.xy;
    vec2 m=d+vec2(0.,c.z*.5);
    float w=c.z*c.z/(dot(m,m)+c.z*c.z*.5);
    num+=w*c.w; den+=w;
    vec2 r=vec2(d.x,-d.y)/c.z;
    float zone=smoothstep(.62,.12,abs(r.x))*smoothstep(-.12,.12,r.y)*smoothstep(1.9,1.05,r.y);
    if(zone>0.){
      float s=sin(t*2.1+k*1.7)*.5+sin(t*4.7+k*3.1)*.3+sin(t*8.9+k*5.3)*.2;
      float g=sin(t*3.3+k*2.3)*.6+sin(t*7.1+k*4.1)*.4;
      float up=max(r.y,0.);
      q.x-=s*c.z*.15*zone*up*up;
      q.y+=g*c.z*.10*zone*up;
      float core=smoothstep(.5,.1,abs(r.x))*smoothstep(-.18,.06,r.y)*smoothstep(1.55,1.,r.y);
      keep*=1.-core*(1.-min(c.w,1.));
    }
  }
  vec3 col=texture2D(photo,q/size).rgb;
  float L=num/den;
  float light=ambient+(1.-ambient)*L;
  float grey=dot(col,vec3(.3,.59,.11));
  col=mix(vec3(grey)*vec3(.72,.8,1.),col,clamp(L*1.6+.25,0.,1.));
  gl_FragColor=vec4(col*light*mix(.12,1.,keep),1.);
}`;

  class LivingPhoto {
    constructor(box, {flames, delay = 250, gap = 130, startLit = false, onChange}) {
      this.box = box;
      this.img = box.querySelector('img');
      this.flames = flames;
      this.count = 1 + Math.max(...flames.map(f => f[3]));
      this.target = new Array(this.count).fill(startLit ? 1 : 0);
      this.level = new Array(this.count).fill(startLit ? 1 : 0);
      this.kick = new Array(this.count).fill(0);
      this.delay = delay; this.gap = gap; this.onChange = onChange;
      this.visible = false; this.started = startLit; this.last = 0;
      /* How many pixels to draw. Modest phones start at half. */
      const modest = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
      this.budget = modest ? 5.5e5 : 1.1e6; this.slow = 0;
    }

    start() {
      const canvas = this.canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      /* Weak devices keep the plain lit photo. Three checks, cheapest first:
         1. the browser says it would draw on the processor (failIfMajorPerformanceCaveat);
         2. the graphics driver's own name says it is a software one;
         3. further down, real draws are timed (see fastEnough).
         One verdict is shared by both photographs.
         Only on localhost are the checks skipped, so the page can be tested on a machine without a graphics chip. */
      const testing = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      if (LivingPhoto.verdict === 'plain') return false;
      const gl = this.gl = canvas.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !testing});
      if (!gl) return this.giveUp();
      if (!testing) {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return this.giveUp();
      }
      const build = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, build(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, build(gl.FRAGMENT_SHADER, FRAG(this.flames.length)));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return this.giveUp();
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.img); } catch { return this.giveUp(); }
      this.u = Object.fromEntries(['crop', 'size', 'f', 't', 'ambient'].map(n => [n, gl.getUniformLocation(prog, n)]));
      this.w = +this.img.getAttribute('width'); this.h = +this.img.getAttribute('height');
      gl.uniform2f(this.u.size, this.w, this.h);
      gl.uniform1f(this.u.ambient, .07);
      this.data = new Float32Array(this.flames.length * 4);
      if (LivingPhoto.verdict > 0) this.budget = Math.min(this.budget, LivingPhoto.verdict);
      else if (!testing && !this.fastEnough()) return this.giveUp();
      LivingPhoto.verdict = this.budget;
      this.img.after(canvas);
      this.resize();
      this.sizer = new ResizeObserver(() => this.resize()); this.sizer.observe(this.box);
      this.watcher = new IntersectionObserver(e => { this.visible = e[e.length - 1].isIntersecting; if (this.visible) { if (!this.started) this.light(); this.loop(); } }, {threshold: .08});
      this.watcher.observe(this.box);
      canvas.addEventListener('webglcontextlost', () => { this.dead = true; canvas.remove(); this.box.classList.remove('is-live'); });
      this.draw(0);
      this.box.classList.add('is-live');
      return true;
    }

    /* Leave the plain photo, and let the graphics context go. */
    giveUp() {
      LivingPhoto.verdict = 'plain';
      this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return false;
    }

    /* Time real draws before anything is shown. Two small squares are drawn and read back
       (reading a pixel makes the device finish the work). The difference between them gives
       the cost of each pixel, without the fixed cost of talking to the graphics chip.
       A frame has to fit in about 12 ms: if the full size cannot, the smallest size is tried,
       and if that cannot either, the photo stays plain. */
    fastEnough() {
      const gl = this.gl, c = this.canvas, px = new Uint8Array(4);
      const time = side => {
        c.width = c.height = side; gl.viewport(0, 0, side, side);
        gl.uniform4fv(this.u.crop, [0, 0, 1, 1]);
        let best = Infinity;
        this.level.fill(1);
        for (let i = 0; i < 3; i++) {
          const t = performance.now();
          this.draw(i);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          best = Math.min(best, performance.now() - t);
        }
        this.level.fill(this.started ? 1 : 0);
        return best;
      };
      time(16);                                   /* the first draw also builds the shader: not counted */
      const small = time(32), large = time(192);
      if (large > 40) return false;               /* 37,000 pixels took longer than two whole frames */
      const perPixel = Math.max(0, large - small) / (192 * 192 - 32 * 32);
      if (perPixel * this.budget <= 12) return true;
      this.budget = 2.5e5;
      return perPixel * this.budget <= 12;
    }

    /* Match the browser's own object-fit: cover, so the canvas sits exactly on the photo. */
    resize() {
      const b = this.box.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      let s = dpr; const px = b.width * b.height * s * s; if (px > this.budget) s *= Math.sqrt(this.budget / px);
      this.canvas.width = Math.round(b.width * s); this.canvas.height = Math.round(b.height * s);
      const pos = getComputedStyle(this.img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const scale = Math.max(b.width / this.w, b.height / this.h);
      const cw = b.width / scale / this.w, ch = b.height / scale / this.h;
      this.crop = [(1 - cw) * pos[0], (1 - ch) * (pos[1] ?? .5), cw, ch];
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      this.gl.uniform4fv(this.u.crop, this.crop);
      if (!this.running) this.draw(this.time || 0);
    }

    light() {
      this.started = true;
      for (let i = 0; i < this.count; i++) setTimeout(() => this.set(i, 1), this.delay + i * this.gap);
    }
    set(i, on) { this.target[i] = on; if (on) this.kick[i] = 1; this.loop(); this.onChange?.(this.lit()); }
    lit() { return this.target.filter(Boolean).length; }
    all(on) { this.target.forEach((_, i) => setTimeout(() => this.set(i, on ? 1 : 0), i * 45)); }

    /* Which candle was tapped, if any. */
    at(clientX, clientY) {
      const b = this.box.getBoundingClientRect();
      const x = (this.crop[0] + (clientX - b.left) / b.width * this.crop[2]) * this.w;
      const y = (this.crop[1] + (clientY - b.top) / b.height * this.crop[3]) * this.h;
      const reach = 26 * (this.crop[2] * this.w / b.width);
      let best = -1, dist = Infinity;
      for (const [fx, fy, h, c] of this.flames) {
        const d = Math.hypot(x - fx, (y - (fy - h * .1)) * .7);
        if (d < Math.max(reach, h * .7) && d < dist) { dist = d; best = c; }
      }
      return best;
    }

    draw(time) {
      const gl = this.gl;
      this.time = time;
      this.flames.forEach(([x, y, h, c], i) => {
        const s = Math.sin(time * 3.1 + i * 2.7) * .6 + Math.sin(time * 7.7 + i * 1.3) * .4;
        this.data.set([x, y, h, this.level[c] * (1 + s * .07) + this.kick[c] * .5 * this.level[c]], i * 4);
      });
      gl.uniform4fv(this.u.f, this.data);
      gl.uniform1f(this.u.t, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* If a phone struggles, draw fewer pixels. If it still struggles, keep the
       altar lit but still, and only move when a candle is tapped. */
    ease(gap) {
      /* A frame should take about 33 ms. A late one counts once, a badly stalled one counts
         three times, a good one takes one back. Five against it and the quality steps down. */
      this.slow = Math.max(0, this.slow + (gap > 250 ? 3 : gap > 60 ? 1 : -1));
      if (this.slow < 5) return;
      this.slow = 0;
      if (this.budget > 2.5e5) { this.budget /= 2; this.resize(); } else this.resting = true;
    }

    /* About 30 frames a second is plenty for a candle, and kinder to a phone. */
    loop() {
      if (this.running || this.dead) return;
      this.running = true; this.last = 0;
      let settled = false;
      const step = now => {
        if (this.dead || !this.visible || document.hidden || (this.resting && settled)) { this.running = false; return; }
        requestAnimationFrame(step);
        const gap = now - this.last;
        if (gap < 31) return;
        if (this.last) this.ease(gap);
        const dt = Math.min(.1, gap / 1000); this.last = now;
        for (let i = 0; i < this.count; i++) {
          this.level[i] += (this.target[i] - this.level[i]) * Math.min(1, dt * (this.target[i] ? 5 : 9));
          this.kick[i] *= Math.pow(.02, dt);
        }
        this.draw(now / 1000);
        settled = this.target.every((v, i) => Math.abs(v - this.level[i]) < .01 && this.kick[i] < .02);
      };
      requestAnimationFrame(step);
    }
  }

  window.LivingPhoto = LivingPhoto;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dispatchEvent(new Event('candles-wake')); });
})();
