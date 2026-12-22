// Orbe de cristal con niebla que cambia según el estado. WebGL puro, sin librerías.
(() => {
  const hero = document.querySelector(".hero"), cv = document.getElementById("orb"), st = document.getElementById("st");
  const S = [ // nombre, tono CSS, deep, bright, rim, velocidad, texto
    { tone: "#8fb4ff", deep: [.16,.3,.95], bright: [.8,.9,1], rim: [.5,.7,1], speed: .1, txt: "Esperando tu idea" },
    { tone: "#a78bff", deep: [.5,.18,1], bright: [.35,.85,1], rim: [.62,.5,1], speed: .75, txt: "Diseñando tu marca y tu web" },
    { tone: "#ffb44d", deep: [1,.4,.06], bright: [1,.88,.45], rim: [1,.7,.3], speed: .22, txt: "¿Aprobás el diseño?" },
    { tone: "#5df0a8", deep: [.05,.75,.45], bright: [.8,1,.82], rim: [.4,1,.7], speed: .08, txt: "Listo para publicar" },
  ];
  const energyOf = (i, t) => i === 0 ? .14 : i === 1 ? .62 + .16 * Math.sin(3.1 * t) : i === 2 ? .5 + .5 * Math.sin(2.4 * t) ** 2 : .26;
  const plan = [[0, 2400], [1, 6000], [2, 3500], [3, 3500]];
  let cur = 0;
  const setState = i => { cur = i; st.textContent = S[i].txt; hero.style.setProperty("--tone", S[i].tone); document.body.style.setProperty("--tone", S[i].tone); };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { hero.classList.add("nogl"); setState(2); return; }

  const vs = "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}";
  const fs = `precision highp float;
uniform vec2 ctr,ptr;uniform float R,phase,energy,light,time;uniform vec3 deep,bright,rim;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .55*vn(p)+.3*vn(p*2.1)+.15*vn(p*4.3);}
void main(){
 vec2 p=(gl_FragCoord.xy-ctr)/R;float r=length(p);
 vec3 bg=rim*exp(-max(r-1.,0.)*4.4)*.32;
 vec2 q=(p-vec2(0.,-1.26))/vec2(1.05,.16);bg+=deep*.28*exp(-dot(q,q)*1.6);
 vec3 ball=vec3(0);
 if(r<1.){
  float z=sqrt(1.-r*r);vec3 n=vec3(p,z);vec3 rd=refract(vec3(0,0,-1),n,1./1.4);float L=2.*dot(-rd,n);
  vec3 o=vec3(p,z),acc=vec3(0);
  for(int i=0;i<10;i++){
   vec3 s=o+rd*L*(float(i)+.5)/10.;
   float a=phase*.7+s.y*(.6+energy);float ca=cos(a),sa=sin(a);
   vec3 w=vec3(ca*s.x+sa*s.z,s.y,-sa*s.x+ca*s.z);w.xy+=ptr*.35;
   vec3 pp=w*2.1;
   float d=fbm(pp+1.6*vec3(fbm(pp+vec3(3.1,0,phase*.2)),fbm(pp+vec3(0,7.7,0)),0.));
   float dens=smoothstep(.4,.78,d)*smoothstep(1.02,.35,length(s));
   acc+=mix(deep,bright,smoothstep(.45,.9,d))*dens*.2;
   float nn=vn(pp*1.6+vec3(0,0,phase*.5));
   acc+=bright*pow(1.-abs(2.*nn-1.),10.)*(.5+energy*2.2)*.1*smoothstep(1.,.4,length(s));
  }
  acc=1.-exp(-acc*1.3);
  float e=1.-z;vec3 edge=vec3(pow(e,2.1),pow(e,2.6),pow(e,3.3))*rim;
  vec2 hp=p-vec2(-.4,.47)-ptr*.12;float c=cos(.349),sn=sin(.349);hp=vec2(c*hp.x+sn*hp.y,-sn*hp.x+c*hp.y);
  float hl=(1.-smoothstep(.5,1.,abs(hp.x)/.16))*(1.-smoothstep(.5,1.,abs(hp.y)/.09));
  vec2 ep=p-vec2(.42,-.5)+ptr*.08;float echo=exp(-dot(ep,ep)*60.)*.18;
  ball=acc+edge*.9+vec3(hl*.85+echo);
 }
 float aa=2./R;vec3 col=mix(bg,ball,1.-smoothstep(1.-aa,1.,r))*light;
 col=pow(max(col,0.),vec3(1./2.2))+(h(vec3(gl_FragCoord.xy,time))-.5)*.018;
 gl_FragColor=vec4(col+vec3(4./255.,4./255.,6./255.)*(1.-light*.5),1);
}`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  let pr;
  try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); }
  catch (e) { console.warn(e); hero.classList.add("nogl"); setState(2); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["ctr","ptr","R","phase","energy","light","time","deep","bright","rim"].forEach(n => U[n] = gl.getUniformLocation(pr, n));

  let scale = 1, W = 0, H = 0;
  const resize = () => { const d = Math.min(devicePixelRatio || 1, 2) * scale; W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl.viewport(0, 0, cv.width, cv.height); };
  addEventListener("resize", resize); resize();

  const col = { deep: [...S[0].deep], bright: [...S[0].bright], rim: [...S[0].rim] };
  let speed = S[0].speed, energy = .14, phase = 0, light = 0, kick = 0, t = 0;
  const pt = [0, 0], ptT = [0, 0];
  hero.addEventListener("pointermove", e => { const b = hero.getBoundingClientRect(); ptT[0] = (e.clientX - b.left) / b.width * 2 - 1; ptT[1] = -((e.clientY - b.top) / b.height * 2 - 1); });
  cv.addEventListener("pointerdown", () => { kick = 1; });
  window.orbKick = v => { kick = Math.max(kick, v); };

  window.orbGeom = () => ({ x: W / 2, y: H * .47, R: Math.min(W * 1.5, H) / 3.3 });
  const draw = () => {
    const d = cv.width / W, R = Math.min(W * 1.5, H) / 3.3 * d * (.8 + .2 * Math.min(light, 1));
    gl.uniform2f(U.ctr, cv.width / 2 + pt[0] * .012 * cv.width, cv.height * (1 - .47) + pt[1] * .012 * cv.height);
    gl.uniform2f(U.ptr, pt[0], pt[1]); gl.uniform1f(U.R, R); gl.uniform1f(U.phase, phase);
    gl.uniform1f(U.energy, energy + kick * .7); gl.uniform1f(U.light, Math.min(light, 1)); gl.uniform1f(U.time, t % 100);
    gl.uniform3fv(U.deep, col.deep); gl.uniform3fv(U.bright, col.bright); gl.uniform3fv(U.rim, col.rim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  if (reduce) { // un cuadro quieto por estado, sin reproducción automática
    setState(2); light = 1; phase = 3; energy = energyOf(2, 0);
    Object.assign(col, { deep: S[2].deep, bright: S[2].bright, rim: S[2].rim }); draw(); return;
  }

  let step = 0, stepT = 0; setState(0);
  let last = performance.now(), slow = 0, raf;
  const frame = now => {
    const dt = Math.min((now - last) / 1000, .1); last = now; t += dt;
    stepT += dt * 1000; if (stepT > plan[step][1]) { stepT = 0; step = (step + 1) % plan.length; setState(plan[step][0]); }
    const s = S[cur], k = 1 - Math.exp(-3.2 * dt);
    for (const c of ["deep", "bright", "rim"]) for (let i = 0; i < 3; i++) col[c][i] += (s[c][i] - col[c][i]) * k;
    speed += (s.speed - speed) * k;
    energy += (energyOf(cur, t) - energy) * (1 - Math.exp(-5 * dt));
    kick *= Math.exp(-2.2 * dt);
    phase += dt * (speed + kick * 1.6);
    light = Math.min(light + dt * 1.7, 1);
    const kp = 1 - Math.exp(-4 * dt); pt[0] += (ptT[0] - pt[0]) * kp; pt[1] += (ptT[1] - pt[1]) * kp;
    draw();
    // si va lento, bajar resolución por pasos antes de perder cuadros
    if (dt > 1 / 40) { if (++slow > 30 && scale > .5) { scale -= .15; resize(); slow = 0; } } else slow = Math.max(0, slow - 1);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame); } });
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(hero);
})();
