import * as THREE from "./assets/three/three.module.js";

const PALETTE = {
  navy: 0x092754,
  blue: 0x174798,
  enamel: 0xd2e4f3,
  metal: 0xa2b7c9,
  brass: 0xbca173,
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
    const paint = ink.createLinearGradient(0, 9, 0, 122);
    paint.addColorStop(0, "#fffdf5");
    paint.addColorStop(1, "#e9e5d4");
    ink.fillStyle = paint;
    ink.fill();
    ink.lineWidth = 4;
    ink.strokeStyle = "#536b81";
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

function studioReflection(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x9aafc6).multiplyScalar(0.34);
  const panels = [
    { size: [3.5, 6], position: [-4, 3, 4], color: 0xffefce, intensity: 3.4 },
    { size: [1.35, 5], position: [4, 2, -3], color: 0xc7e3ff, intensity: 2.9 },
    { size: [6, 2], position: [0, 5, 0], color: 0xf7fbff, intensity: 1.8 },
  ].map(({ size, position, color, intensity }) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    room.add(panel);
    return panel;
  });

  const generator = new THREE.PMREMGenerator(renderer);
  const reflection = generator.fromScene(room, 0.04, 0.1, 14);
  generator.dispose();
  for (const panel of panels) {
    panel.geometry.dispose();
    panel.material.dispose();
  }
  return reflection;
}

function acrylicMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 surfaceNormal;
      varying vec3 eye;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        surfaceNormal = normalize(normalMatrix * normal);
        eye = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      varying vec3 surfaceNormal;
      varying vec3 eye;
      void main() {
        vec3 n = normalize(surfaceNormal);
        float rim = pow(1.0 - clamp(dot(n, normalize(eye)), 0.0, 1.0), 3.1);
        float softbox = pow(max(dot(n, normalize(vec3(-0.48, 0.61, 0.61))), 0.0), 23.0);
        float glint = pow(max(dot(n, normalize(vec3(0.68, 0.27, 0.67))), 0.0), 55.0);
        vec3 tint = mix(vec3(0.35, 0.63, 0.84), vec3(0.98, 0.99, 1.0), clamp(softbox + glint + rim * 0.2, 0.0, 1.0));
        gl_FragColor = vec4(tint, 0.045 + rim * 0.27 + softbox * 0.43 + glint * 0.29);
        #include <colorspace_fragment>
      }
    `,
  });
}

function softenedBox(width, height, depth, bevel) {
  const x = width / 2 - bevel;
  const y = depth / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-x, -y);
  shape.lineTo(x, -y);
  shape.lineTo(x, y);
  shape.lineTo(-x, y);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.center();
  return geometry;
}

function taperedSupport() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, 0);
  shape.lineTo(0.18, 0);
  shape.lineTo(0.09, 1.35);
  shape.quadraticCurveTo(0.08, 1.44, 0, 1.44);
  shape.quadraticCurveTo(-0.08, 1.44, -0.09, 1.35);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -0.1);
  return geometry;
}

export function createLotteryScene(mount, samples, show) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 25);
  const cameraTarget = new THREE.Vector3(0, 1.34, 0.21);
  let studio = studioReflection(renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.89;
  scene.add(new THREE.HemisphereLight(0xeff8ff, 0x526b88, 1.35));

  const key = new THREE.DirectionalLight(0xffe8c7, 2.8);
  key.position.set(-3, 7.2, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, {
    left: -3,
    right: 3,
    top: 3,
    bottom: -3,
    near: 0.1,
    far: 14,
  });
  key.shadow.radius = 3.5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.018;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb4ddff, 1.05);
  rim.position.set(2.6, 3.6, -3.1);
  scene.add(rim);

  const enamel = new THREE.MeshPhysicalMaterial({
    color: PALETTE.enamel,
    roughness: 0.27,
    clearcoat: 0.75,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: PALETTE.metal,
    metalness: 0.82,
    roughness: 0.22,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: PALETTE.brass,
    metalness: 0.76,
    roughness: 0.31,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: PALETTE.navy,
    roughness: 0.34,
    metalness: 0.31,
  });
  const blue = new THREE.MeshPhysicalMaterial({
    color: PALETTE.blue,
    roughness: 0.24,
    clearcoat: 0.7,
    clearcoatRoughness: 0.26,
  });
  const paper = new THREE.MeshStandardMaterial({
    color: PALETTE.paper,
    roughness: 0.85,
  });
  const glass = acrylicMaterial();

  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const node = new THREE.Mesh(geometry, material);
    node.position.set(x, y, z);
    parent.add(node);
    node.castShadow = !material.transparent;
    node.receiveShadow = !material.transparent;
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

  const podiumShadow = mesh(
    scene,
    new THREE.PlaneGeometry(9, 8),
    new THREE.ShadowMaterial({ opacity: 0.12, depthWrite: false }),
    0,
    -0.012,
    0,
  );
  podiumShadow.rotation.x = -Math.PI / 2;
  podiumShadow.receiveShadow = true;
  const contact = mesh(
    scene,
    new THREE.PlaneGeometry(4.4, 3.45),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 uvOnFloor;
        void main() {
          uvOnFloor = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 uvOnFloor;
        void main() {
          vec2 point = (uvOnFloor - 0.5) * 2.0;
          float distanceToCenter = dot(point, point);
          float ink = exp(-2.1 * distanceToCenter) * (1.0 - smoothstep(0.50, 1.0, distanceToCenter));
          gl_FragColor = vec4(0.10, 0.19, 0.34, ink * 0.29);
        }
      `,
    }),
    0.14,
    -0.007,
    0.29,
  );
  contact.rotation.x = -Math.PI / 2;

  const bowlY = 1.7;
  const radius = 1.21;
  const bowl = new THREE.Group();
  bowl.position.y = bowlY;
  scene.add(bowl);
  mesh(bowl, new THREE.SphereGeometry(radius, 64, 45), glass).renderOrder = 8;

  const frame = new THREE.Group();
  bowl.add(frame);
  const ring = new THREE.TorusGeometry(radius * 0.994, 0.017, 10, 88);
  const hoop = mesh(frame, ring, steel);
  hoop.rotation.y = Math.PI / 2.1;
  const belt = mesh(frame, ring, steel);
  belt.rotation.x = Math.PI / 2;
  const rear = new THREE.Group();
  rear.position.z = -0.7;
  frame.add(rear);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI * 2) / 3 + 0.45;
    rear.add(blade);
    box(blade, 0.07, 0.83, 0.035, steel, 0, 0.43, 0);
  }
  mesh(rear, new THREE.SphereGeometry(0.11, 16, 12), brass);

  mesh(scene, softenedBox(3.06, 0.21, 2.24, 0.065), dark, 0, 0.135, 0.21);
  mesh(scene, softenedBox(3.13, 0.1, 2.29, 0.029), brass, 0, 0.255, 0.21);
  mesh(scene, softenedBox(3.08, 0.13, 2.24, 0.045), blue, 0, 0.318, 0.21);
  const screw = new THREE.CylinderGeometry(0.042, 0.042, 0.018, 14);
  const support = taperedSupport();
  for (const side of [-1, 1]) {
    for (const front of [-0.68, 1.14]) {
      mesh(scene, screw, brass, side * 1.39, 0.391, front);
    }
    const leg = mesh(scene, support, enamel, side * 1.24, 0.39, 0.04);
    leg.rotation.z = side * 0.045;
    const inset = box(
      scene,
      0.061,
      0.92,
      0.018,
      steel,
      side * 1.24,
      0.93,
      0.173,
    );
    inset.rotation.z = leg.rotation.z;
    const axle = mesh(
      scene,
      new THREE.CylinderGeometry(0.133, 0.133, 0.29, 23),
      brass,
      side * 1.22,
      bowlY,
      0,
    );
    axle.rotation.z = Math.PI / 2;
    const cap = mesh(
      scene,
      new THREE.CylinderGeometry(0.089, 0.089, 0.032, 19),
      dark,
      side * 1.379,
      bowlY,
      0,
    );
    cap.rotation.z = Math.PI / 2;
  }

  const crank = new THREE.Group();
  crank.position.set(1.41, bowlY, 0);
  scene.add(crank);
  const arm = mesh(
    crank,
    softenedBox(0.081, 0.36, 0.091, 0.025),
    steel,
    0,
    0.17,
    0,
  );
  arm.rotation.x = -0.09;
  const grip = mesh(
    crank,
    new THREE.CylinderGeometry(0.07, 0.087, 0.235, 18),
    dark,
    0.132,
    0.34,
    0,
  );
  grip.rotation.z = Math.PI / 2;
  const gripCap = mesh(
    crank,
    new THREE.CylinderGeometry(0.054, 0.054, 0.018, 18),
    brass,
    0.255,
    0.34,
    0,
  );
  gripCap.rotation.z = Math.PI / 2;

  const port = mesh(
    scene,
    new THREE.TorusGeometry(0.22, 0.035, 14, 56),
    brass,
    0,
    0.91,
    0.94,
  );
  port.rotation.x = -0.35;
  const collar = mesh(
    scene,
    new THREE.TorusGeometry(0.196, 0.015, 9, 48),
    dark,
    0,
    0.91,
    0.949,
  );
  collar.rotation.x = port.rotation.x;
  mesh(scene, softenedBox(0.87, 0.09, 0.5, 0.03), steel, 0, 0.425, 1.08);
  mesh(scene, softenedBox(0.74, 0.042, 0.41, 0.015), dark, 0, 0.477, 1.08);
  for (const side of [-1, 1]) {
    mesh(
      scene,
      softenedBox(0.045, 0.071, 0.42, 0.013),
      brass,
      side * 0.414,
      0.46,
      1.08,
    );
  }
  mesh(scene, softenedBox(0.85, 0.053, 0.043, 0.012), steel, 0, 0.47, 1.315);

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
  const tints = [0x67a2ce, 0x4b9e91, 0xd9a147, 0x748fca, 0xba6381];
  const caps = tints.map(
    (color) =>
      new THREE.MeshPhysicalMaterial({
        color,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        roughness: 0.12,
        clearcoat: 0.85,
        envMapIntensity: 0.85,
      }),
  );
  const cups = tints.map(
    (color) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.15,
        clearcoat: 0.94,
        clearcoatRoughness: 0.09,
      }),
  );

  function makeBall(parent, number, index) {
    const carrier = new THREE.Group();
    const lid = new THREE.Group();
    const cup = new THREE.Group();
    parent.add(carrier);
    carrier.add(lid, cup);
    const tint = index % caps.length;
    mesh(lid, topShape, caps[tint]).renderOrder = 3;
    mesh(cup, bottomShape, cups[tint]);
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
        toneMapped: false,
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
  const portPosition = new THREE.Vector3(0, 0.91, 0.95);
  const trayPosition = new THREE.Vector3(0.03, 0.68, 1.1);
  const insidePort = new THREE.Vector3(
    0,
    portPosition.y - bowlY,
    portPosition.z - 0.12,
  );
  let cameraDistance = 7;
  let available = true;
  let frameId = 0;
  let spinCount = 0;
  let currentPose = 0;

  function pose(time) {
    currentPose = time;
    const tumble = THREE.MathUtils.clamp(time / 0.66, 0, 1);
    const spin = THREE.MathUtils.smoothstep(tumble, 0, 1);
    const lift = Math.sin(Math.PI * tumble) ** 0.87;
    frame.rotation.z = (spinCount - 1 + spin) * Math.PI * 4;
    frame.rotation.y = lift * 0.37;
    crank.rotation.x = -frame.rotation.z;
    const picking = THREE.MathUtils.smoothstep(time, 0.51, 0.67);
    balls.forEach(({ carrier }, i) => {
      const rest = rests[i];
      const phase = i * 1.98 + tumble * (10.4 + i * 0.46);
      carrier.position.set(
        rest.x * (1 - lift * 0.51) + Math.cos(phase) * lift * 0.49,
        rest.y + lift * (0.89 + 0.39 * Math.sin(phase)),
        rest.z * (1 - lift * 0.45) + Math.sin(phase * 0.83) * lift * 0.38,
      );
      carrier.rotation.set(
        lift * Math.cos(phase),
        0.33 + lift * phase * 0.9,
        lift * Math.sin(phase),
      );
      if (i === 0) carrier.position.lerp(insidePort, picking);
    });
    const drop = THREE.MathUtils.clamp((time - 0.66) / 0.21, 0, 1);
    const settle = THREE.MathUtils.smoothstep(time, 0.85, 1);
    const bounce = Math.sin(drop * Math.PI * 2) ** 2 * (1 - drop) * 0.09;
    ticket.carrier.visible = time >= 0.66;
    balls[0].carrier.visible = !ticket.carrier.visible;
    ticket.carrier.position.lerpVectors(portPosition, trayPosition, drop);
    ticket.carrier.position.y =
      THREE.MathUtils.lerp(portPosition.y, trayPosition.y, drop ** 1.5) +
      bounce;
    ticket.carrier.rotation.y = (1 - drop) * 2.1 + 0.34;
    ticket.carrier.rotation.z = Math.sin(drop * Math.PI) * -1.45;
    ticket.lid.position.set(settle * -0.21, settle * -0.04, settle * -0.041);
    ticket.lid.rotation.z = settle * 0.77;
    ticket.cup.position.set(settle * 0.22, settle * -0.016, 0);
    ticket.cup.rotation.z = settle * -0.49;
    ticket.roll.position.set(0, settle * -0.13, settle * 0.04);

    const orbit = 0.34 + 0.105 * Math.sin(Math.PI * time) ** 2;
    camera.position.set(
      Math.sin(orbit) * cameraDistance,
      3.27 + 0.23 * Math.sin(Math.PI * time),
      Math.cos(orbit) * cameraDistance,
    );
    camera.lookAt(cameraTarget);
  }

  function paint() {
    if (available && mount.clientWidth && mount.clientHeight)
      renderer.render(scene, camera);
  }
  function resize() {
    if (!available || !mount.clientWidth || !mount.clientHeight) return;
    camera.aspect = mount.clientWidth / mount.clientHeight;
    cameraDistance = Math.max(6.98, 7.12 / camera.aspect);
    camera.updateProjectionMatrix();
    pose(currentPose);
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
    studio.dispose();
    studio = studioReflection(renderer);
    scene.environment = studio.texture;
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
