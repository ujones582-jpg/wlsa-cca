import * as THREE from "./assets/three/three.module.js";

const PALETTE = {
  navy: 0x092754,
  blue: 0x174798,
  enamel: 0xe9f2fb,
  metal: 0x83a5ca,
  paper: 0xffedc4,
};

function paintedNumber() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function write(number) {
    ink.clearRect(0, 0, 128, 128);
    ink.beginPath();
    ink.arc(64, 64, 59, 0, Math.PI * 2);
    ink.fillStyle = "#fdfcf4";
    ink.fill();
    ink.lineWidth = 4;
    ink.strokeStyle = "#325d8c";
    ink.stroke();
    ink.fillStyle = "#092754";
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.font = "bold 72px Arial, sans-serif";
    ink.fillText(number, 64, 65, 103);
    texture.needsUpdate = true;
  }

  return { texture, write };
}

export function createLotteryScene(mount, samples, show) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.set(2.8, 3.25, 8);
  camera.lookAt(0, 1.52, 0);
  scene.add(new THREE.HemisphereLight(0xf8fcff, 0x6389ac, 2.3));
  const key = new THREE.DirectionalLight(0xfff3d7, 2.8);
  key.position.set(-3.5, 7, 4);
  scene.add(key);

  const enamel = new THREE.MeshStandardMaterial({
    color: PALETTE.enamel,
    roughness: 0.32,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: PALETTE.metal,
    metalness: 0.3,
    roughness: 0.24,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: PALETTE.navy,
    roughness: 0.42,
  });
  const blue = new THREE.MeshStandardMaterial({
    color: PALETTE.blue,
    roughness: 0.38,
  });
  const paper = new THREE.MeshStandardMaterial({
    color: PALETTE.paper,
    roughness: 0.82,
  });
  const glass = new THREE.MeshPhongMaterial({
    color: 0xa2d0f0,
    opacity: 0.18,
    transparent: true,
    depthWrite: false,
    shininess: 100,
  });

  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const node = new THREE.Mesh(geometry, material);
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function box(parent, width, height, depth, material, x, y, z) {
    return mesh(
      parent,
      new THREE.BoxGeometry(width, height, depth),
      material,
      x,
      y,
      z,
    );
  }

  const bowlY = 1.68;
  const radius = 1.21;
  const bowl = new THREE.Group();
  bowl.position.y = bowlY;
  scene.add(bowl);
  mesh(bowl, new THREE.SphereGeometry(radius, 48, 34), glass).renderOrder = 8;

  const frame = new THREE.Group();
  bowl.add(frame);
  const frameRing = new THREE.TorusGeometry(radius * 0.984, 0.023, 8, 64);
  mesh(frame, frameRing, steel).rotation.y = Math.PI / 3;
  mesh(frame, frameRing, steel).rotation.y = -Math.PI / 3;
  const horizontalRim = mesh(frame, frameRing, steel);
  horizontalRim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI * 2) / 3 + 0.45;
    frame.add(blade);
    box(blade, 0.045, 1.0, 0.026, steel, 0, 0.52, -0.56);
  }

  box(scene, 3.05, 0.17, 2.12, dark, 0, 0.11, 0.18);
  box(scene, 3.11, 0.1, 2.19, blue, 0, 0.245, 0.18);
  for (const side of [-1, 1]) {
    box(scene, 0.23, 1.41, 0.3, enamel, side * 1.28, 0.98, 0).rotation.z =
      side * 0.13;
    const axle = mesh(
      scene,
      new THREE.CylinderGeometry(0.1, 0.1, 0.25, 18),
      steel,
      side * 1.24,
      bowlY,
      0,
    );
    axle.rotation.z = Math.PI / 2;
  }

  const crank = new THREE.Group();
  crank.position.set(1.38, bowlY, 0);
  scene.add(crank);
  box(crank, 0.09, 0.34, 0.09, steel, 0, 0.15, 0);
  const grip = mesh(
    crank,
    new THREE.CylinderGeometry(0.07, 0.07, 0.25, 16),
    dark,
    0.12,
    0.32,
    0,
  );
  grip.rotation.z = Math.PI / 2;

  const port = mesh(
    scene,
    new THREE.TorusGeometry(0.244, 0.037, 11, 44),
    steel,
    0,
    0.9,
    0.87,
  );
  port.rotation.x = -0.42;
  box(scene, 0.93, 0.08, 0.51, enamel, 0, 0.31, 1.05);
  box(scene, 0.97, 0.09, 0.055, steel, 0, 0.36, 1.31);

  const ballRadius = 0.178;
  const topShape = new THREE.SphereGeometry(
    ballRadius,
    24,
    15,
    0,
    2 * Math.PI,
    0,
    Math.PI / 2,
  );
  const bottomShape = new THREE.SphereGeometry(
    ballRadius,
    24,
    15,
    0,
    2 * Math.PI,
    Math.PI / 2,
    Math.PI / 2,
  );
  const seamShape = new THREE.TorusGeometry(ballRadius, 0.011, 8, 28);
  const slipShape = new THREE.CylinderGeometry(0.047, 0.047, 0.229, 20);
  const bandShape = new THREE.CylinderGeometry(0.049, 0.049, 0.044, 20);
  const stampShape = new THREE.PlaneGeometry(0.231, 0.231);
  const tints = [0x77b1dc, 0x98cbbf, 0xe8c87d, 0x9baee1, 0xcda5aa];
  const shellMats = tints.map(
    (color) =>
      new THREE.MeshPhongMaterial({
        color,
        shininess: 100,
        transparent: true,
        opacity: 0.49,
        depthWrite: false,
      }),
  );

  function makeBall(parent, number, index) {
    const carrier = new THREE.Group();
    const lid = new THREE.Group();
    const cup = new THREE.Group();
    parent.add(carrier);
    carrier.add(lid, cup);
    const shell = shellMats[index % shellMats.length];
    mesh(lid, topShape, shell).renderOrder = 3;
    mesh(cup, bottomShape, shell).renderOrder = 3;
    mesh(cup, seamShape, steel).rotation.x = Math.PI / 2;

    const roll = new THREE.Group();
    roll.rotation.z = Math.PI / 2 + 0.18;
    carrier.add(roll);
    mesh(roll, slipShape, paper);
    mesh(roll, bandShape, blue);

    const numberPaint = paintedNumber();
    numberPaint.write(number);
    const stamp = mesh(
      lid,
      stampShape,
      new THREE.MeshBasicMaterial({
        map: numberPaint.texture,
        transparent: true,
        depthWrite: false,
      }),
      0,
      0.011,
      ballRadius + 0.008,
    );
    stamp.renderOrder = 5;
    return { carrier, lid, cup, roll, write: numberPaint.write };
  }

  const rests = [
    [-0.46, -0.67, 0.54],
    [-0.13, -0.8, 0.58],
    [0.2, -0.82, 0.53],
    [0.53, -0.67, 0.48],
    [-0.68, -0.49, 0.23],
    [-0.37, -0.49, 0.28],
    [-0.04, -0.56, 0.22],
    [0.29, -0.57, 0.22],
    [0.65, -0.44, 0.16],
    [-0.42, -0.55, -0.12],
    [0, -0.66, -0.1],
    [0.36, -0.57, -0.12],
  ].map((pos) => new THREE.Vector3(...pos));
  const balls = samples.map((n, i) => makeBall(bowl, n, i));
  const ticket = makeBall(scene, samples[0], 2);
  const portPosition = new THREE.Vector3(0, 0.9, 0.88);
  const trayPosition = new THREE.Vector3(0, 0.49, 1.08);
  let available = true;
  let frameId = 0;
  let spinCount = 0;

  function pose(time) {
    const tumble = Math.min(1, time / 0.71);
    const lift = Math.sin(Math.PI * tumble) ** 0.75;
    frame.rotation.z = (spinCount - 1 + 1 - (1 - tumble) ** 3) * Math.PI * 2;
    frame.rotation.y = lift * 0.86;
    crank.rotation.x = -frame.rotation.z;
    balls.forEach(({ carrier }, i) => {
      const rest = rests[i];
      const phase = i * 1.98 + tumble * (9 + i * 0.46);
      carrier.position.set(
        rest.x * (1 - lift * 0.51) + Math.cos(phase) * lift * 0.49,
        rest.y + lift * (0.91 + 0.43 * Math.sin(phase)),
        rest.z * (1 - lift * 0.45) + Math.sin(phase * 0.83) * lift * 0.38,
      );
      carrier.rotation.set(
        lift * Math.cos(phase),
        0.18 + lift * phase * 0.9,
        lift * Math.sin(phase),
      );
    });
    const exit = THREE.MathUtils.clamp((time - 0.66) / 0.21, 0, 1);
    const open = THREE.MathUtils.smoothstep(time, 0.83, 1);
    ticket.carrier.visible = time >= 0.66;
    balls[0].carrier.visible = !ticket.carrier.visible;
    ticket.carrier.position.lerpVectors(portPosition, trayPosition, exit);
    ticket.carrier.rotation.y = (1 - exit) * Math.PI + 0.2;
    ticket.lid.position.set(open * -0.23, open * 0.13, open * -0.045);
    ticket.lid.rotation.z = open * 0.64;
    ticket.cup.position.x = open * 0.23;
    ticket.cup.rotation.z = open * -0.4;
    ticket.roll.position.y = open * 0.075;
  }

  function paint() {
    if (available && mount.clientWidth && mount.clientHeight)
      renderer.render(scene, camera);
  }
  function resize() {
    if (!available || !mount.clientWidth || !mount.clientHeight) return;
    const aspect = mount.clientWidth / mount.clientHeight;
    const halfHeight = Math.max(1.64, 1.78 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mount.clientWidth, mount.clientHeight, false);
    paint();
  }

  mount.append(canvas);
  new ResizeObserver(resize).observe(mount);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    available = false;
    window.cancelAnimationFrame(frameId);
    pose(1);
    show(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    available = true;
    show(true);
    resize();
  });
  pose(0);
  show(true);
  resize();

  return {
    get available() {
      return available;
    },
    spin(numbers, duration) {
      spinCount++;
      balls.forEach((ball, i) => ball.write(numbers[i]));
      ticket.write(numbers[0]);
      if (!available || duration <= 0) {
        pose(1);
        paint();
        return;
      }
      const started = performance.now();
      function step(now) {
        const time = Math.min(1, (now - started) / duration);
        pose(time);
        paint();
        if (time < 1) frameId = requestAnimationFrame(step);
      }
      window.cancelAnimationFrame(frameId);
      pose(0);
      paint();
      frameId = requestAnimationFrame(step);
    },
  };
}
