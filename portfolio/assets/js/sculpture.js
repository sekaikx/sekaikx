// Parametric curves swept with a circular section. All coordinates are local.
(() => {
  const canvas = document.querySelector(".sculpture");
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return;
  const vertex = `
    attribute vec3 point, normal, tangent;
    attribute float phase;
    uniform vec2 turn;
    uniform vec2 fit;
    varying vec3 N,T;
    varying float P,Z;
    void main() {
      float a=cos(turn.x), b=sin(turn.x), c=cos(turn.y), d=sin(turn.y);
      mat3 R=mat3(a,0.,b, 0.,1.,0., -b,0.,a)*mat3(1.,0.,0., 0.,c,d, 0.,-d,c);
      vec3 p=R*point;
      N=R*normal; T=R*tangent; P=phase; Z=p.z;
      gl_Position=vec4(p.xy*fit,-p.z*.25,1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 N,T;
    varying float P,Z;
    void main() {
      float rib=sin(P);
      vec3 n=normalize(N + T*(.44*rib));
      float light=dot(n,normalize(vec3(-.36,.78,.63)));
      float gloss=pow(max(0.,dot(n,normalize(vec3(-.34,.44,.84)))),10.);
      float strip=pow(max(0.,dot(n,normalize(vec3(.7,.15,.68)))),14.);
      float edge=pow(1.-abs(n.z),3.);
      vec3 col=mix(vec3(.014,.022,.26),vec3(.075,.23,1.),smoothstep(-.58,.86,light));
      col+=vec3(.54,.68,.94)*gloss*.81+vec3(.31,.53,1.)*strip*.66;
      col+=vec3(.14,.32,.92)*edge;
      col*=.78+.22*cos(P);
      col*=.7+.3*smoothstep(-1.2,.75,Z);
      gl_FragColor=vec4(col,1.);
    }`;
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const { sin, cos, PI } = Math;
  const shapes = [
    [
      "Trefoil",
      (t) => [
        (sin(t) + 2 * sin(2 * t)) * 0.58,
        (cos(t) - 2 * cos(2 * t)) * 0.58,
        -0.65 * sin(3 * t),
      ],
      0.44,
      210,
    ],
    [
      "Orbit",
      (t) => [1.36 * cos(t), 1.36 * sin(t), 0.83 * sin(4 * t)],
      0.45,
      164,
    ],
    [
      "Figure eight",
      (t) => [1.56 * sin(t), 0.96 * sin(2 * t), 0.72 * cos(t)],
      0.47,
      146,
    ],
  ];
  const cross = ([x, y, z], [a, b, c]) => [
    y * c - z * b,
    z * a - x * c,
    x * b - y * a,
  ];
  const unit = (v) => v.map((x) => x / Math.hypot(...v));
  const vb = gl.createBuffer(),
    ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  for (const [key, offset] of [
    ["point", 0],
    ["normal", 3],
    ["tangent", 6],
    ["phase", 9],
  ]) {
    const loc = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(
      loc,
      key === "phase" ? 1 : 3,
      gl.FLOAT,
      false,
      40,
      offset * 4,
    );
  }
  let index = 0,
    count = 0,
    angle = 0,
    tilt = 0;
  const turn = gl.getUniformLocation(program, "turn"),
    fit = gl.getUniformLocation(program, "fit");
  function build() {
    const [label, fn, radius, ribs] = shapes[index];
    const vertices = [],
      indices = [],
      steps = 480,
      sides = 56;
    for (let i = 0; i <= steps; i++) {
      const t = (2 * PI * i) / steps,
        v = fn(t),
        next = fn(t + 0.001),
        prev = fn(t - 0.001);
      const tangent = unit(next.map((x, k) => x - prev[k]));
      const u = unit(cross(tangent, [0, 0, 1])),
        w = cross(tangent, u);
      for (let j = 0; j < sides; j++) {
        const p = (2 * PI * j) / sides,
          n = u.map((x, k) => x * cos(p) + w[k] * sin(p));
        vertices.push(
          ...v.map((x, k) => x + n[k] * radius),
          ...n,
          ...tangent,
          t * ribs,
        );
        if (i === steps) continue;
        const a = i * sides + j,
          b = i * sides + ((j + 1) % sides);
        indices.push(a, b, b + sides, a, b + sides, a + sides);
      }
    }
    count = indices.length;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    document.querySelector(".form-label").textContent =
      "0" + (index + 1) + " / " + label;
    angle = 0.34;
    tilt = -0.35;
  }
  gl.enable(gl.DEPTH_TEST);
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(turn, angle, tilt);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function size() {
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * d;
    canvas.height = canvas.clientHeight * d;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width, canvas.height) / 2.24;
    gl.uniform2f(fit, scale / canvas.width, scale / canvas.height);
    draw();
  }
  build();
  size();
  canvas.parentNode.classList.add("ready");
  new ResizeObserver(size).observe(canvas);
  let drag = null;
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, angle, tilt];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    angle = drag[2] + (e.clientX - drag[0]) * 0.011;
    tilt = drag[3] + (e.clientY - drag[1]) * 0.011;
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
      return;
    e.preventDefault();
    angle += e.key === "ArrowLeft" ? -0.18 : e.key === "ArrowRight" ? 0.18 : 0;
    tilt += e.key === "ArrowUp" ? -0.18 : e.key === "ArrowDown" ? 0.18 : 0;
    draw();
  };
  document.querySelectorAll("[data-step]").forEach(
    (button) =>
      (button.onclick = () => {
        index =
          (index + Number(button.dataset.step) + shapes.length) % shapes.length;
        build();
        draw();
      }),
  );
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    running = !reduce.matches,
    frame = 0,
    last = 0;
  const play = document.querySelector(".play");
  function animate(t) {
    if (t - last >= 42) {
      if (!drag) angle += Math.min(t - last, 70) * 0.00019;
      last = t;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    play.setAttribute(
      "aria-label",
      running ? "Pause rotation" : "Play rotation",
    );
    play.classList.toggle("paused", !running);
    if (visible && running && !document.hidden)
      frame = requestAnimationFrame(animate);
  }
  play.onclick = () => {
    running = !running;
    sync();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  reduce.onchange = () => {
    running = !reduce.matches;
    sync();
  };
})();
