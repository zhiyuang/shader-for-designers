import * as T from 'three';

// Local file previews need embedded images for WebGL. Hosted pages reuse the DOM images.
declare const localArt: Record<string, string> | null;

async function artwork(img: HTMLImageElement) {
  if (localArt) {
    const name = img.src.split('/').pop()!;
    img = new Image();
    img.src = localArt[name];
  }
  await img.decode();
  return img;
}

const W = 1.22,
  H = 1.52;

function lines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
) {
  const words = text.includes(' ') && !/[\u3400-\u9fff]/.test(text) ? text.split(/(?<=\s)/) : [...text];
  let line = '';
  for (const word of words) {
    if (line && ctx.measureText(line + word).width > width) {
      ctx.fillText(line.trim(), x, y);
      y += lineHeight;
      line = '';
    }
    line += word;
  }
  ctx.fillText(line.trim(), x, y);
}

async function printSpread(entry: Element, index: number) {
  const book = entry.querySelector<HTMLImageElement>('.book')!;
  const img = await artwork(book);
  return [false, true].map((right) => {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 900;
    const c = canvas.getContext('2d')!;
    if (right) {
      // Extend the paper color on either side of the narrower 2:3 jacket.
      c.fillStyle = getComputedStyle(book).backgroundColor;
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(img, 60, 0, 600, 900);
    } else {
      c.scale(1.125, 1.125);
      c.fillStyle = '#fffaf0';
      c.fillRect(0, 0, 640, 800);
      c.fillStyle = '#272621';
      c.font = '600 25px system-ui';
      c.fillText(entry.querySelector('.label')!.textContent!, 50, 76);
      c.fillRect(50, 100, 540, 2);
      c.font = 'bold 60px Georgia, "Songti SC", serif';
      lines(c, entry.querySelector('h2')!.textContent!, 50, 199, 530, 76);
      c.font = '34px system-ui';
      lines(c, entry.querySelector('p')!.textContent!, 50, 500, 525, 49);
      c.font = '20px monospace';
      c.fillText(String(index * 2 + 1).padStart(2, '0'), 50, 754);
    }
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  });
}

// Bend a single leaf along a circular arc. Preserve its length and keep the
// bound edge fixed. A small twist lets the lower corner lead the upper one.
function flexibleLeaf(thickness: number) {
  const geometry = new T.BoxGeometry(W, H, thickness, 48, 12);
  const points = geometry.getAttribute('position');
  const flat = points.clone();
  function bend(turn: number) {
    const amount = Math.sin(Math.PI * turn);
    const curvature = 1.65 * amount / W;
    for (let j = 0; j < points.count; j++) {
      const x = flat.getX(j) + W / 2, y = flat.getY(j), z = flat.getZ(j);
      const start = amount * (.64 - .42 * y / H);
      const angle = start - curvature * x;
      points.setXYZ(j,
        (Math.sin(start) - Math.sin(angle)) / curvature - W / 2 - z * Math.sin(angle),
        y,
        (Math.cos(angle) - Math.cos(start)) / curvature + z * Math.cos(angle),
      );
    }
    points.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  return { geometry, bend };
}

export async function create(stage: HTMLElement, entries: Element[], lost: () => void) {
  const spreads = await Promise.all(entries.map(printSpread));
  const coverArt = await artwork(stage.querySelector<HTMLImageElement>('.folio-poster')!);
  const coverTexture = new T.Texture(coverArt);
  coverTexture.colorSpace = T.SRGBColorSpace;
  coverTexture.needsUpdate = true;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(28, 1, 0.1, 30);
  camera.position.set(0.05, -2.0, 5.8);
  camera.lookAt(0, 0.08, 0.25);
  scene.add(new T.AmbientLight(0xffffff, 1.64));
  const light = new T.DirectionalLight(0xfff5e5, 1.85);
  light.position.set(-2, 2, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.008;
  Object.assign(light.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 10 });
  scene.add(light);
  const binding = new T.Group();
  scene.add(binding);
  // Each printed leaf is a solid rectangle, bound along its left edge.
  // BoxGeometry gives it two independently printed faces and four stock edges.
  const thickness = 0.012,
    paper = 0xfff3db;
  const last = entries.length - 1;
  const boards: { i: number; hinge: T.Group; board: T.Mesh<T.BoxGeometry>; offset: number }[] = [];
  const stock = new T.MeshStandardMaterial({ color: paper, roughness: 1 });
  let depth = 0;
  // Adjacent spreads share a double-sided leaf. The first
  // left-hand page and last right-hand page are printed on the inside covers.
  for (let i = -1; i <= last; i++) {
    const cover = i === -1 || i === last;
    const gauge = cover ? 0.026 : thickness;
    const face = (tex: T.Texture) => new T.MeshStandardMaterial({ map: tex, roughness: 0.96 });
    const recto = i === -1 ? coverTexture : spreads[i][1];
    const verso = i === last ? new T.MeshStandardMaterial({ color: 0x192d88 }) : face(spreads[i + 1][0]);
    const board = new T.Mesh(new T.BoxGeometry(W, H, gauge), [
      stock,
      stock,
      stock,
      stock,
      face(recto),
      verso,
    ]);
    board.position.x = W / 2;
    board.castShadow = board.receiveShadow = true;
    const hinge = new T.Group();
    hinge.add(board);
    binding.add(hinge);
    boards.push({ i, hinge, board, offset: depth + gauge / 2 });
    depth += gauge;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: 0.15 }));
  floor.position.z = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);
  // Soft rectangular footprint for the cover hold. Bake the penumbra once,
  // then blend into the directional shadow map as the rigid boards open.
  const mask = document.createElement('canvas');
  mask.width = 384;
  mask.height = 460;
  const ctx = mask.getContext('2d')!;
  ctx.shadowColor = 'rgba(39,41,79,.58)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetX = 500;
  ctx.fillStyle = '#292b50';
  ctx.beginPath();
  ctx.roundRect(30 - 500, 30, 324, 400, 13);
  ctx.fill();
  const shadowTex = new T.CanvasTexture(mask);
  shadowTex.colorSpace = T.SRGBColorSpace;
  const softShadow = new T.Mesh(
    new T.PlaneGeometry(W * 1.15, H * 1.15),
    new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  softShadow.renderOrder = 1;
  scene.add(softShadow);
  function render() {
    renderer.render(scene, camera);
  }
  const canvas = renderer.domElement;
  canvas.className = 'folio-canvas';
  const comparison = stage.closest('#book')?.querySelector<HTMLCanvasElement>('.soft-page');
  const preview = comparison?.getContext('2d');
  const leaf = preview ? flexibleLeaf(thickness) : null;
  stage.append(canvas);
  stage.classList.add('has-3d');
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1.32, 1.06 * camera.aspect);
    camera.updateProjectionMatrix();
    if (preview) {
      preview.canvas.width = canvas.width;
      preview.canvas.height = canvas.height;
      pose(elapsed);
    } else render();
  }
  let frame = 0,
    active = true,
    running = false,
    elapsed = 0,
    previous: number | null = null;
  // Hold the cover, open, leaf through all spreads, then close for the loop.
  const hold = 1450,
    opening = 620,
    closing = 540,
    dwell = 1150,
    flip = 1040;
  const pages = (entries.length - 1) * (dwell + flip) + dwell;
  const total = hold + opening + pages + closing;
  const ease = (f: number) => f * f * (3 - 2 * f);
  function pose(ms: number) {
    const time = ms % total;
    const local = time - hold - opening;
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    // Reference: the closed book pivots to a narrow fore-edge before the
    // leaves separate. On return the boards meet edge-on and reveal the jacket.
    const openingT = clamp(1 + local / opening),
      closingT = clamp((local - pages) / closing);
    const ramp = (v: number, a: number, b: number) => ease(clamp((v - a) / (b - a)));
    const fan = ramp(openingT, 0.51, 1) * (1 - ramp(closingT, 0, 0.53));
    const yaw = Math.PI * 0.5 * ramp(openingT, 0.06, 0.55) * (1 - ramp(closingT, 0.5, 1));
    const edgeBeat = Math.sin(Math.PI * openingT) ** 2 + Math.sin(Math.PI * closingT) ** 2;
    const index = Math.min(entries.length - 1, Math.max(0, Math.floor(local / (dwell + flip))));
    const phase = local - index * (dwell + flip) - dwell;
    const turn = index === entries.length - 1 ? 0 : ease(clamp((phase - 120) / 750));
    // Resting inner faces form a V. Successive cards fan toward the table
    // on both sides, even while the active card is turning.
    function restAngle(i: number, spread: number) {
      const left = i < spread,
        depth = left ? spread - i - 1 : i - spread;
      const a = T.MathUtils.degToRad([47, 34, 21, 10, 4][Math.min(depth, 4)]);
      return left ? Math.PI - a : a;
    }
    for (const { i, hinge, offset } of boards) {
      const angle = T.MathUtils.lerp(restAngle(i, index), restAngle(i, index + 1), turn);
      // In binding space the boards lie flush until the fore-edge is seen.
      hinge.rotation.y = -(angle - yaw) * fan;
      // Lay hinges across the open spine in scene space. In binding space,
      // an X offset alone points toward the camera once yaw reaches 90°,
      // pushing the last printed board through every earlier spread.
      const across = (offset - depth / 2) * fan;
      hinge.position.x = Math.cos(yaw) * across;
      hinge.position.z = (depth / 2 - offset) * (1 - fan) - Math.sin(yaw) * across;
    }
    binding.rotation.y = -yaw;
    binding.position.x = -W * 0.5 * (1 - fan) * Math.cos(yaw);
    binding.position.z = -W * 0.5 * (1 - fan) * Math.sin(yaw);
    floor.position.z = -0.2 + binding.position.z;
    const coverHold = 1 - ramp(openingT, 0, 0.5) + ramp(closingT, 0.54, 1);
    // Looking almost straight down, the cover stays square to the table.
    // A small lift and an upper-left key leave space for a lower-right shadow.
    binding.position.z += 0.1 * coverHold;
    binding.position.x -= 0.045 * coverHold;
    binding.position.y = 0.065 * edgeBeat + 0.066 * coverHold;
    // Keep the open book's shadow inside the illustrated page margins.
    light.position.set(-0.75 - 0.55 * coverHold, 0.8 + 2.6 * coverHold, 4);
    floor.material.opacity = 0.15 * (1 - coverHold);
    softShadow.position.set(0.045, -0.18, -0.19);
    softShadow.material.opacity = 0.76 * coverHold;
    softShadow.visible = coverHold > 0;
    binding.scale.setScalar(1 + 0.05 * edgeBeat);
    binding.rotation.z = (-0.026 + 0.014 * fan) * (1 - coverHold);
    camera.position.x = 0.05 * (1 - coverHold);
    camera.position.y = -1.05 * (1 - coverHold);
    camera.lookAt(0, 0.04 * (1 - coverHold), 0.32);
    // The article compares both versions at exactly the same camera and time.
    if (preview && leaf) {
      const board = boards[index + 1].board;
      const rigid = board.geometry;
      if (turn > 0 && turn < 1) {
        leaf.bend(turn);
        board.geometry = leaf.geometry;
      }
      render();
      preview.clearRect(0, 0, canvas.width, canvas.height);
      preview.drawImage(canvas, 0, 0);
      board.geometry = rigid;
      if (turn === 0 || turn === 1) return;
    }
    render();
  }
  function tick(now: number) {
    if (!active || !running) return;
    if (previous !== null) elapsed += Math.min(100, now - previous) * (preview ? .55 : 1);
    previous = now;
    pose(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function setPlaying(on: boolean) {
    if (!active || running === on) return;
    running = on;
    previous = null;
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(tick);
  }
  function dispose() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frame);
    ro.disconnect();
    canvas.remove();
    stage.classList.remove('has-3d');
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.geometry.dispose();
      const materials: T.Material[] = Array.isArray(o.material) ? o.material : [o.material];
      new Set(materials).forEach((m) => m.dispose());
    });
    spreads.flat().forEach((t) => t.dispose());
    coverTexture.dispose();
    leaf?.geometry.dispose();
    shadowTex.dispose();
    light.shadow.dispose();
    renderer.dispose();
  }
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      dispose();
      lost();
    },
    { once: true },
  );
  if (preview) elapsed = hold + opening + dwell + 120 + 750 * .4;
  resize();
  if (!preview) pose(0);
  function seek(ms: number) {
    elapsed = ms;
    previous = null;
    pose(ms);
  }
  return { setPlaying, dispose, seek, duration: total, get time() { return elapsed % total; } };
}
