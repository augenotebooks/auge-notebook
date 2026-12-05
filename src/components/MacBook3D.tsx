import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type MacBookViewPreset = 'hero' | 'side' | 'keyboard' | 'rear';

interface MacBook3DProps {
  className?: string;
  interactive?: boolean;
  viewPreset?: MacBookViewPreset;
  viewNonce?: number;
  lidOpen?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/image_1c16017f.png';

const PRESET_ANGLES: Record<
  MacBookViewPreset,
  { yaw: number; pitch: number; z: number }
> = {
  hero: { yaw: -0.32, pitch: 0.13, z: 0 },
  side: { yaw: -1.42, pitch: 0.08, z: 0.18 },
  keyboard: { yaw: 0.0, pitch: 0.62, z: 0.14 },
  rear: { yaw: Math.PI - 0.34, pitch: 0.1, z: 0 },
};

const _targetPointer = new THREE.Vector2(0, 0);

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 5);
}

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Generates an ultra-crisp 2048x1320 (4K-density) pure OLED black display texture
 * featuring the user's official 2D AUGE logo centered cleanly, and returns a
 * separate crisp lid-emblem texture for the rear aluminum shell.
 */
function createAugeScreenAndLidTextures(
  maxAnisotropy: number,
  onLidTextureReady: (lidTex: THREE.CanvasTexture, aspect: number) => void,
  isDisposed: () => boolean
): THREE.CanvasTexture {
  const w = 2048;
  const h = 1320;
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = w;
  screenCanvas.height = h;
  const ctx = screenCanvas.getContext('2d');

  // Immediate deep pure black OLED screen frame before PNG paints
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
  }

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAnisotropy;
  screenTex.minFilter = THREE.LinearMipmapLinearFilter;
  screenTex.magFilter = THREE.LinearFilter;
  screenTex.generateMipmaps = true;
  screenTex.needsUpdate = true;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (isDisposed()) return;
    const aspect = img.naturalWidth / Math.max(img.naturalHeight, 1);

    // 1. Paint official 2D logo centered on pure black OLED background
    if (ctx) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      const drawH = h * 0.62;
      const drawW = drawH * aspect;
      const drawX = (w - drawW) / 2;
      const drawY = (h - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      screenTex.needsUpdate = true;
    }

    // 2. Paint ultra-crisp 2D logo badge texture for the aluminum rear lid
    const lidW = 1024;
    const lidH = Math.round(lidW / aspect);
    const lidCanvas = document.createElement('canvas');
    lidCanvas.width = lidW;
    lidCanvas.height = lidH;
    const lCtx = lidCanvas.getContext('2d');
    if (lCtx) {
      lCtx.clearRect(0, 0, lidW, lidH);
      lCtx.filter = 'contrast(1.08) saturate(1.12)';
      lCtx.drawImage(img, 0, 0, lidW, lidH);
      lCtx.filter = 'none';
    }
    const lidTex = new THREE.CanvasTexture(lidCanvas);
    lidTex.colorSpace = THREE.SRGBColorSpace;
    lidTex.anisotropy = maxAnisotropy;
    lidTex.minFilter = THREE.LinearMipmapLinearFilter;
    lidTex.magFilter = THREE.LinearFilter;
    lidTex.needsUpdate = true;

    onLidTextureReady(lidTex, aspect);
  };
  img.src = OFFICIAL_LOGO_SRC;

  return screenTex;
}

function buildMacBookAssembly(
  maxAnisotropy: number,
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  },
  isDisposed: () => boolean
): {
  macbookRoot: THREE.Group;
  lidPivotGroup: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
} {
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };

  const macbookRoot = new THREE.Group();

  // Machined Anodized Space Black / Slate Aluminum Materials
  const aluminumBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4b5565,
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 0.3,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.05,
    })
  );

  const darkTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x151820,
      metalness: 0.45,
      roughness: 0.5,
      envMapIntensity: 0.55,
    })
  );

  const trackpadGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x303746,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 0.45,
      envMapIntensity: 0.75,
    })
  );

  const keycapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101319,
      metalness: 0.16,
      roughness: 0.52,
    })
  );

  const keyBacklightMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.42,
    })
  );

  const displayGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x050608,
      metalness: 0.18,
      roughness: 0.3,
      envMapIntensity: 0.18,
    })
  );

  // Dimensions (MacBook Pro unibody proportions)
  const W = 3.2;
  const D = 2.2;
  const baseThickness = 0.088;
  const cornerR = 0.125;

  // 1. CNC Aluminum Unibody Lower Chassis
  const baseShape = createRoundedRectShape(W, D, cornerR);
  const baseGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseShape, {
      depth: baseThickness,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 5,
      curveSegments: 28,
    })
  );
  baseGeo.rotateX(Math.PI / 2);

  const baseMesh = new THREE.Mesh(baseGeo, aluminumBodyMat);
  baseMesh.position.y = baseThickness * 0.5;
  macbookRoot.add(baseMesh);

  // Ergonomic front thumb-opening cutout notch
  const scoopGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.032, 0.085));
  const scoopMesh = new THREE.Mesh(scoopGeo, darkTrimMat);
  scoopMesh.position.set(0, baseThickness * 0.46, D / 2 - 0.02);
  macbookRoot.add(scoopMesh);

  // Four underside rubber feet
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.014, 24));
  const footPositions: [number, number][] = [
    [-W * 0.39, -D * 0.37],
    [W * 0.39, -D * 0.37],
    [-W * 0.39, D * 0.37],
    [W * 0.39, D * 0.37],
  ];
  footPositions.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, darkTrimMat);
    foot.position.set(fx, -baseThickness * 0.5 - 0.018, fz);
    macbookRoot.add(foot);
  });

  // Side I/O Hardware (MagSafe 3 + Thunderbolt 4 + HDMI/SD detail pills)
  const usbcGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.022, 0.085));
  [-0.54, -0.37, -0.2].forEach((pz) => {
    const leftPort = new THREE.Mesh(usbcGeo, darkTrimMat);
    leftPort.position.set(-W / 2 - 0.008, 0.004, pz);
    macbookRoot.add(leftPort);
  });
  [-0.46, -0.26].forEach((pz) => {
    const rightPort = new THREE.Mesh(usbcGeo, darkTrimMat);
    rightPort.position.set(W / 2 + 0.008, 0.004, pz);
    macbookRoot.add(rightPort);
  });

  // Recessed Keyboard Well & Ambient Backlight
  const kbWellW = 2.44;
  const kbWellD = 0.93;
  const kbWellZ = -0.28;
  const kbWellGeo = trackGeo(new THREE.BoxGeometry(kbWellW, 0.012, kbWellD));
  const kbWell = new THREE.Mesh(kbWellGeo, darkTrimMat);
  kbWell.position.set(0, baseThickness * 0.5 + 0.012, kbWellZ);
  macbookRoot.add(kbWell);

  const kbGlowGeo = trackGeo(
    new THREE.PlaneGeometry(kbWellW - 0.04, kbWellD - 0.04)
  );
  kbGlowGeo.rotateX(-Math.PI / 2);
  const kbGlow = new THREE.Mesh(kbGlowGeo, keyBacklightMat);
  kbGlow.position.set(0, baseThickness * 0.5 + 0.019, kbWellZ);
  macbookRoot.add(kbGlow);

  // Sculpted 6-Row Keyboard Keycaps (InstancedMesh)
  const keyUnitGeo = trackGeo(new THREE.BoxGeometry(1, 0.018, 1));
  const keySpecs: { x: number; z: number; w: number; d: number }[] = [];
  const startX = -1.15;
  const rowZPositions = [-0.66, -0.51, -0.36, -0.21, -0.06, 0.09];

  rowZPositions.forEach((rz, rowIdx) => {
    if (rowIdx === 5) {
      const bottomWidths = [0.16, 0.16, 0.16, 0.21, 0.78, 0.21, 0.16, 0.15, 0.15, 0.15];
      let cx = startX;
      bottomWidths.forEach((bw) => {
        keySpecs.push({ x: cx + bw / 2, z: rz, w: bw - 0.018, d: 0.125 });
        cx += bw;
      });
    } else {
      const count = 14;
      const stepX = 2.3 / count;
      for (let c = 0; c < count; c++) {
        keySpecs.push({
          x: startX + c * stepX + stepX / 2,
          z: rz,
          w: stepX - 0.02,
          d: rowIdx === 0 ? 0.095 : 0.12,
        });
      }
    }
  });

  const keysInstanced = new THREE.InstancedMesh(
    keyUnitGeo,
    keycapMat,
    keySpecs.length
  );
  const dummy = new THREE.Object3D();
  keySpecs.forEach((k, idx) => {
    dummy.position.set(k.x, baseThickness * 0.5 + 0.025, k.z);
    dummy.scale.set(k.w, 1, k.d);
    dummy.updateMatrix();
    keysInstanced.setMatrixAt(idx, dummy.matrix);
  });
  keysInstanced.instanceMatrix.needsUpdate = true;
  macbookRoot.add(keysInstanced);

  // Speaker Grilles
  const spkGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.008, kbWellD));
  [-1.39, 1.39].forEach((sx) => {
    const spk = new THREE.Mesh(spkGeo, darkTrimMat);
    spk.position.set(sx, baseThickness * 0.5 + 0.014, kbWellZ);
    macbookRoot.add(spk);
  });

  // Force Touch Glass Trackpad
  const tpShape = createRoundedRectShape(1.2, 0.75, 0.04);
  const tpGeo = trackGeo(
    new THREE.ExtrudeGeometry(tpShape, {
      depth: 0.006,
      bevelEnabled: false,
      curveSegments: 16,
    })
  );
  tpGeo.rotateX(Math.PI / 2);
  const trackpad = new THREE.Mesh(tpGeo, trackpadGlassMat);
  trackpad.position.set(0, baseThickness * 0.5 + 0.017, 0.61);
  macbookRoot.add(trackpad);

  // 2. Clutch Hinge & Articulated Lid Assembly
  const hingeCylinderGeo = trackGeo(
    new THREE.CylinderGeometry(0.036, 0.036, 2.26, 32)
  );
  hingeCylinderGeo.rotateZ(Math.PI / 2);
  const hingeBarrel = new THREE.Mesh(hingeCylinderGeo, darkTrimMat);
  hingeBarrel.position.set(0, baseThickness * 0.5 + 0.012, -D / 2 + 0.055);
  macbookRoot.add(hingeBarrel);

  const lidPivotGroup = new THREE.Group();
  lidPivotGroup.position.set(0, baseThickness * 0.5 + 0.018, -D / 2 + 0.055);
  macbookRoot.add(lidPivotGroup);

  const lidH = 2.08;
  const lidThickness = 0.036;

  const lidShape = createRoundedRectShape(W, lidH, cornerR);
  const lidGeo = trackGeo(
    new THREE.ExtrudeGeometry(lidShape, {
      depth: lidThickness,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 4,
      curveSegments: 28,
    })
  );
  const lidShell = new THREE.Mesh(lidGeo, aluminumBodyMat);
  lidShell.position.set(0, lidH / 2 + 0.02, -lidThickness / 2);
  lidPivotGroup.add(lidShell);

  // Load Official 2D Logo for BOTH Black Display Screen and Rear Aluminum Lid
  const screenTex = createAugeScreenAndLidTextures(
    maxAnisotropy,
    (lidTex, aspect) => {
      disposables.textures.push(lidTex);

      const emblemH = 0.72;
      const emblemW = emblemH * aspect;
      const emblemGeo = trackGeo(new THREE.PlaneGeometry(emblemW, emblemH));
      emblemGeo.rotateY(Math.PI);

      const emblemMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: lidTex,
          transparent: true,
          alphaTest: 0.05,
        })
      );

      const lidLogoMesh = new THREE.Mesh(emblemGeo, emblemMat);
      lidLogoMesh.position.set(0, lidH / 2 + 0.06, -lidThickness / 2 - 0.014);
      lidPivotGroup.add(lidLogoMesh);
    },
    isDisposed
  );
  disposables.textures.push(screenTex);

  // Black Display Bezel Glass Frame
  const bezelShape = createRoundedRectShape(W - 0.05, lidH - 0.05, cornerR * 0.78);
  const bezelGeo = trackGeo(new THREE.ShapeGeometry(bezelShape, 24));
  const bezelMesh = new THREE.Mesh(bezelGeo, displayGlassMat);
  bezelMesh.position.set(0, lidH / 2 + 0.02, lidThickness / 2 + 0.011);
  lidPivotGroup.add(bezelMesh);

  // Ultra-Sharp 4K Black Screen Showing Official 2D AUGE Logo
  const screenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.98,
      roughness: 0.5,
      metalness: 0.0,
      envMapIntensity: 0.02,
    })
  );

  const screenW = W - 0.16;
  const screenH = lidH - 0.17;
  const screenGeo = trackGeo(new THREE.PlaneGeometry(screenW, screenH));
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, lidH / 2 + 0.035, lidThickness / 2 + 0.014);
  lidPivotGroup.add(screenMesh);

  // Camera Notch + Sapphire Webcam Dot
  const notchGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.062, 0.008));
  const notchMesh = new THREE.Mesh(notchGeo, displayGlassMat);
  notchMesh.position.set(
    0,
    lidH / 2 + screenH / 2 + 0.008,
    lidThickness / 2 + 0.017
  );
  lidPivotGroup.add(notchMesh);

  const camGeo = trackGeo(new THREE.CircleGeometry(0.012, 20));
  const camMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const camDot = new THREE.Mesh(camGeo, camMat);
  camDot.position.set(
    0,
    lidH / 2 + screenH / 2 + 0.008,
    lidThickness / 2 + 0.022
  );
  lidPivotGroup.add(camDot);

  macbookRoot.position.set(0, -0.78, 0);

  return { macbookRoot, lidPivotGroup, screenMat };
}

export function MacBook3D({
  className = 'h-[360px] w-full max-w-[460px] sm:h-[440px] sm:max-w-[720px] md:h-[500px] md:max-w-[860px]',
  interactive = true,
  viewPreset = 'hero',
  viewNonce = 0,
  lidOpen = true,
  scrollProgressRef,
}: MacBook3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const presetRef = useRef<MacBookViewPreset>(viewPreset);
  const lidOpenRef = useRef<boolean>(lidOpen);
  const userOrbitedRef = useRef<boolean>(false);

  useEffect(() => {
    presetRef.current = viewPreset;
    userOrbitedRef.current = false;
  }, [viewPreset, viewNonce]);

  useEffect(() => {
    lidOpenRef.current = lidOpen;
  }, [lidOpen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 340);
    const height = Math.max(container.clientHeight, 300);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    // Calibrated close framing makes the 3D MacBook bold and large without clipping at 360° angles
    camera.position.set(0, 1.05, 6.0);
    camera.lookAt(0, 0.14, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 2), 2.5)
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const envScene = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(envScene, 0.03);
    scene.environment = envTarget.texture;
    envScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0b1526, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(3.8, 5.5, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.85);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    fillLight.position.set(2.5, -2.5, 3.5);
    scene.add(fillLight);

    const disposables: {
      geometries: THREE.BufferGeometry[];
      materials: THREE.Material[];
      textures: THREE.Texture[];
    } = { geometries: [], materials: [], textures: [] };

    let disposed = false;

    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    const { macbookRoot, lidPivotGroup, screenMat } = buildMacBookAssembly(
      renderer.capabilities.getMaxAnisotropy(),
      disposables,
      () => disposed
    );
    stagePivot.add(macbookRoot);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = new THREE.Vector2(0, 0);
    const dampedRot = new THREE.Vector2(0.13, -0.32);
    let dampedZ = prefersReducedMotion ? 0 : -1.4;
    let dampedScale = prefersReducedMotion ? 1.08 : 0.94;
    let dampedScroll = 0;
    let dampedLidAngle = 0.85;
    let manualYaw = PRESET_ANGLES.hero.yaw;
    let manualPitch = PRESET_ANGLES.hero.pitch;
    let dragYawVelocity = 0;
    let isDragging = false;
    let isHovering = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      isHovering = true;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      _targetPointer.set(
        THREE.MathUtils.clamp(nx, -1, 1),
        THREE.MathUtils.clamp(ny, -1, 1)
      );

      if (isDragging) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        userOrbitedRef.current = true;
        manualYaw += dx * 0.011;
        dragYawVelocity = dx * 0.011;
        manualPitch = THREE.MathUtils.clamp(
          manualPitch + dy * 0.008,
          -0.25,
          0.95
        );
        lastClientX = e.clientX;
        lastClientY = e.clientY;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      dragYawVelocity = 0;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handlePointerLeave = () => {
      isDragging = false;
      isHovering = false;
      _targetPointer.set(0, 0);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };

    if (interactive) {
      container.addEventListener('pointermove', handlePointerMove, {
        passive: true,
      });
      container.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointerup', handlePointerUp);
      container.addEventListener('pointerleave', handlePointerLeave);
    }
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = Math.max(container.clientWidth, 260);
      const nextH = Math.max(container.clientHeight, 240);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const rawScroll = THREE.MathUtils.clamp(
        scrollProgressRef?.current ?? 0,
        0,
        1
      );
      dampedScroll = THREE.MathUtils.damp(dampedScroll, rawScroll, 6.5, dt);

      const introEase = prefersReducedMotion
        ? 1
        : easeOutQuint(Math.min(elapsed / 1.45, 1));

      const targetLid = lidOpenRef.current ? -0.28 : 1.54;
      dampedLidAngle = THREE.MathUtils.damp(
        dampedLidAngle,
        THREE.MathUtils.lerp(0.85, targetLid, introEase),
        6.5,
        dt
      );
      lidPivotGroup.rotation.x = dampedLidAngle;
      screenMat.emissiveIntensity = lidOpenRef.current
        ? 0.28 + introEase * 0.72
        : 0.04;

      pointer.x = THREE.MathUtils.damp(pointer.x, _targetPointer.x, 6, dt);
      pointer.y = THREE.MathUtils.damp(pointer.y, _targetPointer.y, 6, dt);

      if (!isDragging) {
        manualYaw += dragYawVelocity;
        dragYawVelocity = THREE.MathUtils.damp(dragYawVelocity, 0, 5.5, dt);
      }

      const preset = PRESET_ANGLES[presetRef.current];
      if (!userOrbitedRef.current) {
        manualYaw = THREE.MathUtils.damp(manualYaw, preset.yaw, 5.5, dt);
        manualPitch = THREE.MathUtils.damp(manualPitch, preset.pitch, 5.5, dt);
      }

      const idleScale =
        isHovering || userOrbitedRef.current || prefersReducedMotion ? 0 : 1;
      const calmYawDrift = Math.sin(elapsed * 0.65) * 0.09 * idleScale;
      const calmFloatY = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * 1.4) * 0.05;

      const scrollYaw = dampedScroll * 0.65;
      const scrollPitch = dampedScroll * -0.14;

      const targetYaw =
        manualYaw + calmYawDrift + scrollYaw + pointer.x * 0.22;
      const targetPitch = manualPitch + scrollPitch + pointer.y * 0.14;

      dampedRot.x = THREE.MathUtils.damp(dampedRot.x, targetPitch, 7, dt);
      dampedRot.y = THREE.MathUtils.damp(dampedRot.y, targetYaw, 7, dt);

      const targetZ =
        (1 - introEase) * -1.4 + preset.z + dampedScroll * -0.55;
      const targetScale =
        (0.94 + introEase * 0.14) * (1 - dampedScroll * 0.08);

      dampedZ = THREE.MathUtils.damp(dampedZ, targetZ, 6, dt);
      dampedScale = THREE.MathUtils.damp(dampedScale, targetScale, 6, dt);

      stagePivot.rotation.x = dampedRot.x;
      stagePivot.rotation.y = dampedRot.y;
      stagePivot.rotation.z = 0;
      stagePivot.position.set(0, calmFloatY + dampedScroll * 0.1, dampedZ);
      stagePivot.scale.setScalar(dampedScale);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      if (interactive) {
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerup', handlePointerUp);
        container.removeEventListener('pointerleave', handlePointerLeave);
      }
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive, scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="MacBook 3D interativo em 4K com logo oficial AUGE"
      className={`select-none touch-pan-y cursor-grab active:cursor-grabbing ${className}`}
    />
  );
}
