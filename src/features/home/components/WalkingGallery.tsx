import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import uavCover from "@/assets/uav_simulation.png";
import spectrafuseCover from "@/assets/spectrafuse.png";
import infraCover from "@/assets/infra_sight.png";
import healthCover from "@/assets/healthcare_portal.png";
import plateCover from "@/assets/number_plate.png";
import mouseCover from "@/assets/DD.png";
import midclgImg from "@/assets/midclg.jpeg";
import resqnowCover from "@/assets/resqnow-cover.jpg";
import disputeguardCover from "@/assets/disputeguard-cover.jpg";

interface GalleryItem {
  title: string;
  year: string;
  tag: string;
  summary: string;
  image: string;
  focusY?: number;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    title: "ResQNow",
    year: "2026",
    tag: "ServiceNow",
    summary:
      "Community disaster response & relief portal with geospatial deduplication and automated P1–P4 triage.",
    image: resqnowCover,
  },
  {
    title: "DisputeGuard",
    year: "2026",
    tag: "Now Assist",
    summary:
      "Banking card dispute & chargeback orchestration with explainable policy deadlines and PII-masked AI.",
    image: disputeguardCover,
  },
  {
    title: "UAV SIL Sim",
    year: "2026",
    tag: "Guidance",
    summary:
      "3D Software-in-the-Loop autonomous UAV path planner achieving sub-80ms Weighted A* & RRT* avoidance.",
    image: uavCover,
  },
  {
    title: "SpectraFuse",
    year: "2026",
    tag: "Multi-Spectral",
    summary:
      "Browser-side Visible, NIR & Thermal aerial image fusion via DWT/PCA with live TensorFlow.js detection.",
    image: spectrafuseCover,
  },
  {
    title: "MVGR Campus",
    year: "2023–27",
    tag: "BTech CSE",
    summary:
      "Computer Science & Engineering foundation in Operating Systems, DBMS, and AI/ML.",
    image: midclgImg,
    focusY: 0.72,
  },
  {
    title: "InfraSight",
    year: "2026",
    tag: "Anomaly AI",
    summary:
      "Autoencoder-driven IT infrastructure telemetry platform flagging failure patterns before outages strike.",
    image: infraCover,
  },
  {
    title: "Smart Healthcare",
    year: "2025",
    tag: "Web Portal",
    summary:
      "Client-first symptom guidance, risk routing, and geolocation provider finder built for accessibility.",
    image: healthCover,
  },
  {
    title: "ALPR Vision",
    year: "2025",
    tag: "Deep Learning",
    summary:
      "Two-stage CCTV license plate localization and CNN character extraction with SQLite logging.",
    image: plateCover,
  },
  {
    title: "Virtual Mouse",
    year: "2025",
    tag: "OpenCV",
    summary:
      "Contactless 21-landmark hand gesture OS cursor control powered by MediaPipe and OpenCV.",
    image: mouseCover,
  },
];

/* Card shaders: Rounded SDF mask + aspect cover with focusY + 24-tap horizontal motion blur */
const CARD_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const CARD_FRAG = `
uniform sampler2D uMap;
uniform float uBlur;
uniform float uTime;
uniform float uSeed;
uniform float uHovered;
uniform float uTexAspect;
uniform float uCardAspect;
uniform float uFocusY;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 coverUv(vec2 uv) {
  float ta = max(0.1, uTexAspect);
  float ca = max(0.1, uCardAspect);
  vec2 s = vec2(1.0);
  if (ta > ca) {
    s.x = ca / ta;
  } else {
    s.y = ta / ca;
  }
  vec2 offset = vec2(
    clamp(0.5 - s.x * 0.5, 0.0, 1.0 - s.x),
    clamp(uFocusY - s.y * 0.5, 0.0, 1.0 - s.y)
  );
  return uv * s + offset;
}

float roundedMask(vec2 uv, float radius) {
  vec2 p = (uv - 0.5) * vec2(uCardAspect, 1.0);
  vec2 halfSize = vec2(uCardAspect * 0.5, 0.5) - vec2(radius);
  vec2 q = abs(p) - halfSize;
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  return 1.0 - smoothstep(-0.004, 0.006, dist);
}

void main() {
  float mask = roundedMask(vUv, 0.055);
  if (mask < 0.01) discard;

  vec2 baseUv = coverUv(vUv);
  float b = uBlur;
  vec4 col;

  if (abs(b) < 0.001) {
    col = texture2D(uMap, baseUv);
  } else {
    float band = vnoise(vec2(vUv.y * 4.5 + uSeed, uTime * 1.4 + uSeed));
    float amt = b * (0.45 + 0.85 * band);
    vec4 acc = vec4(0.0);
    const int TAPS = 24;
    for (int i = 0; i < TAPS; i++) {
      float t = (float(i) / float(TAPS - 1)) - 0.5;
      vec2 uv = clamp(baseUv + vec2(amt * t, 0.0), vec2(0.002), vec2(0.998));
      acc += texture2D(uMap, uv);
    }
    col = acc / float(TAPS);
  }

  float borderMask = roundedMask(vUv, 0.055) - roundedMask(vUv, 0.052);
  vec3 edgeCol = uHovered > 0.5 ? vec3(0.824, 1.0, 0.0) : vec3(0.07, 0.07, 0.06);
  col.rgb = mix(col.rgb, edgeCol, clamp(borderMask * (uHovered > 0.5 ? 0.9 : 0.14), 0.0, 1.0));

  gl_FragColor = vec4(col.rgb, col.a * mask);
}`;

function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, "rgba(13, 14, 13, 0.34)");
  grad.addColorStop(0.55, "rgba(13, 14, 13, 0.12)");
  grad.addColorStop(1, "rgba(13, 14, 13, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Removes forward/lateral root motion from Bip01.position tracks while keeping
 * natural vertical bounce so the character strides cleanly in place at screen center.
 */
function makeInPlace(clip: THREE.AnimationClip): THREE.AnimationClip {
  const cloned = clip.clone();
  for (const track of cloned.tracks) {
    if (
      track instanceof THREE.VectorKeyframeTrack &&
      track.name.endsWith(".position") &&
      /Bip01\.position$/i.test(track.name)
    ) {
      const vals = track.values;
      if (vals.length >= 3) {
        const x0 = vals[0];
        const z0 = vals[2];
        for (let i = 0; i < vals.length; i += 3) {
          vals[i] = x0;
          vals[i + 2] = z0;
        }
      }
    }
  }
  return cloned;
}

const WalkingGallery = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const hoveredIdxRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20, 1, 10, 10000);

    // Cinema-grade RoomEnvironment IBL for realistic wool suit, skin, and leather reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Soft editorial 3-point studio lighting + subtle crisp #D2FF00 back edge accent
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc9cbd0, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
    keyLight.position.set(-460, 760, 820);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe4ecff, 1.25);
    fillLight.position.set(560, 320, 520);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf6f9ff, 1.85);
    rimLight.position.set(340, 560, -680);
    scene.add(rimLight);

    const limeRim = new THREE.DirectionalLight(0xd2ff00, 0.55);
    limeRim.position.set(-640, 180, -620);
    scene.add(limeRim);

    // Load gallery card textures
    const texLoader = new THREE.TextureLoader();
    const cardTextures = GALLERY_ITEMS.map((item) => {
      const t = texLoader.load(item.image);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      return t;
    });

    // Soft radial floor contact shadow + subtle #D2FF00 paddock halo ring under shoes
    const shadowTex = createShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    });
    const shadowGeo = new THREE.PlaneGeometry(1, 0.34);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);

    const ringGeo = new THREE.RingGeometry(0.44, 0.474, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc2ec00,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);

    // Container holding the real rigged 80-bone obsidian sculpture + shadow + lime ring
    const charContainer = new THREE.Group();
    const charModelPivot = new THREE.Group();
    charContainer.add(shadowMesh, ringMesh, charModelPivot);
    scene.add(charContainer);

    let mixer: THREE.AnimationMixer | null = null;
    let idleAction: THREE.AnimationAction | null = null;
    let walkAction: THREE.AnimationAction | null = null;
    let runAction: THREE.AnimationAction | null = null;
    let loadedModelRoot: THREE.Object3D | null = null;
    let modelNormScale = 1;
    let modelBaseYOffset = 0;
    let disposed = false;

    // Pooled gallery card meshes
    interface CardMesh {
      mesh: THREE.Mesh;
      mat: THREE.ShaderMaterial;
      itemIndex: number;
    }
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);
    let cards: CardMesh[] = [];

    let W = 1280;
    let H = 600;
    let S = 1;
    let cw = 320;
    let ch = 200;
    let gap = 24;
    let pitch = cw + gap;
    let camDist = 1500;
    let cardBaseY = -120;
    let charZ = 240;
    let targetCharH = 380;

    const applyCharacterTransform = () => {
      const depthScale = (camDist - charZ) / camDist;
      const screenH = Math.min(H * 0.74, 410 * S);
      targetCharH = screenH * depthScale;
      charContainer.position.set(0, (-H / 2 + Math.round(38 * S)) * depthScale, charZ);
      if (loadedModelRoot) {
        const s = targetCharH * modelNormScale;
        charModelPivot.scale.set(s, s, s);
        loadedModelRoot.position.y = modelBaseYOffset;
      }
      shadowMesh.position.set(0, 1, 0);
      shadowMesh.scale.set(targetCharH * 0.44, 1, targetCharH * 0.44);
      ringMesh.position.set(0, 1.5, 0);
      ringMesh.scale.set(targetCharH * 0.36, 1, targetCharH * 0.2);
    };

    const rebuildLayout = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(320, rect.width);
      H = Math.max(400, rect.height);
      renderer.setSize(W, H, false);

      const fovRad = (20 * Math.PI) / 180;
      camDist = (H / 2) / Math.tan(fovRad / 2);
      camera.aspect = W / H;
      camera.far = camDist * 3.5;
      camera.position.set(0, 0, camDist);
      camera.updateProjectionMatrix();

      S = Math.max(0.48, Math.min(W / 1440, H / 620));
      cw = Math.round(350 * S);
      ch = Math.round(cw * (270 / 432));
      gap = Math.round(24 * S);
      pitch = cw + gap;

      // Gallery strip sits behind the character's waist/legs
      const bottomPad = Math.round(92 * S);
      cardBaseY = -H / 2 + bottomPad + ch / 2;

      // Character stands cleanly in front of the cards with generous top headroom
      charZ = 260 * S;
      applyCharacterTransform();

      for (const c of cards) {
        c.mesh.geometry.dispose();
        c.mat.dispose();
        cardGroup.remove(c.mesh);
      }

      const poolCount = Math.max(GALLERY_ITEMS.length, Math.ceil(W / pitch) + 3);
      cards = [];
      for (let i = 0; i < poolCount; i++) {
        const itemIndex = i % GALLERY_ITEMS.length;
        const geo = new THREE.PlaneGeometry(cw, ch);
        const mat = new THREE.ShaderMaterial({
          vertexShader: CARD_VERT,
          fragmentShader: CARD_FRAG,
          transparent: true,
          uniforms: {
            uMap: { value: cardTextures[itemIndex] },
            uBlur: { value: 0 },
            uTime: { value: 0 },
            uSeed: { value: (i * 1.37) % 10 },
            uHovered: { value: 0 },
            uTexAspect: { value: 1.6 },
            uCardAspect: { value: 432 / 270 },
            uFocusY: { value: GALLERY_ITEMS[itemIndex].focusY ?? 0.5 },
          },
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(0, cardBaseY, 0);
        cardGroup.add(mesh);
        cards.push({ mesh, mat, itemIndex });
      }
    };

    rebuildLayout();

    // Load MIT-licensed rigged 80-bone Businessman + Idle / Walk / Run mocap GLBs
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);

    Promise.all([
      gltfLoader.loadAsync("/models/businessman.glb"),
      gltfLoader.loadAsync("/models/idle.glb"),
      gltfLoader.loadAsync("/models/walk.glb"),
      gltfLoader.loadAsync("/models/run.glb"),
      texLoader.loadAsync("/models/sculpt_head.webp"),
      texLoader.loadAsync("/models/sculpt_body.webp"),
    ])
      .then(([charGltf, idleGltf, walkGltf, runGltf, sculptHeadTex, sculptBodyTex]) => {
        if (disposed) return;

        // glTF UV convention requires flipY = false
        sculptHeadTex.flipY = false;
        sculptHeadTex.colorSpace = THREE.SRGBColorSpace;
        sculptBodyTex.flipY = false;
        sculptBodyTex.colorSpace = THREE.SRGBColorSpace;

        // Restyle into a matte-obsidian & satin-graphite sculpture with subtle bearded Nitish relief
        const createdMaterials: THREE.Material[] = [];
        const root = charGltf.scene;
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.frustumCulled = false;
            const origMats = Array.isArray(obj.material) ? obj.material : [obj.material];
            const nextMats = origMats.map((orig) => {
              const std = orig instanceof THREE.MeshStandardMaterial ? orig : null;
              const name = (orig.name || "").toLowerCase();

              if (name.includes("opacity")) {
                // Smooth solid matte hair silhouette (fixes patchy alpha-card peeling)
                const hairSculpt = new THREE.MeshPhysicalMaterial({
                  color: new THREE.Color(0x14161a),
                  map: std?.map ?? null,
                  alphaTest: 0.18,
                  transparent: true,
                  opacity: 0.96,
                  depthWrite: true,
                  side: THREE.DoubleSide,
                  metalness: 0.14,
                  roughness: 0.66,
                  envMapIntensity: 0.65,
                });
                createdMaterials.push(hairSculpt);
                return hairSculpt;
              }

              const isHead = name.includes("head");
              const sculpt = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(0xffffff),
                map: isHead ? sculptHeadTex : sculptBodyTex,
                normalMap: std?.normalMap ?? null,
                normalScale: std?.normalScale
                  ? std.normalScale.clone().multiplyScalar(1.1)
                  : new THREE.Vector2(1, 1),
                metalness: isHead ? 0.28 : 0.22,
                roughness: isHead ? 0.52 : 0.6,
                clearcoat: isHead ? 0.14 : 0.06,
                clearcoatRoughness: isHead ? 0.42 : 0.52,
                envMapIntensity: isHead ? 1.0 : 0.9,
              });
              createdMaterials.push(sculpt);
              return sculpt;
            });
            obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
          }
        });
        void createdMaterials;

        // Attach Nitish's signature round glasses + fuller swept hair crest
        // strictly in Bip01 Head's verified local basis:
        // local +X = UP, local +Y = FORWARD, local +Z = LEFT (eye distance = 0.0638m)
        // GLTFLoader sanitizes spaces in bone names ("Bip01 Head" -> "Bip01Head")
        let headBone: THREE.Object3D | null = null;
        root.traverse((obj) => {
          if (!headBone && /bip01[\s_]*head$/i.test(obj.name)) {
            headBone = obj;
          }
        });
        if (headBone) {
          const targetHead: THREE.Object3D = headBone;
          const faceFrame = new THREE.Group();
          const basis = new THREE.Matrix4().makeBasis(
            new THREE.Vector3(0, 0, 1), // frame +X (right)   -> head +Z (character left)
            new THREE.Vector3(1, 0, 0), // frame +Y (up)      -> head +X (head up)
            new THREE.Vector3(0, 1, 0)  // frame +Z (forward) -> head +Y (face forward)
          );
          faceFrame.quaternion.setFromRotationMatrix(basis);
          // Exact verified midpoint between Bip01 LEye & Bip01 REye in Head local space
          faceFrame.position.set(0.1108, 0.0699, 0);

          const frameMat = new THREE.MeshStandardMaterial({
            color: 0x0f1114,
            metalness: 0.9,
            roughness: 0.22,
            envMapIntensity: 1.5,
          });
          const silverRimMat = new THREE.MeshStandardMaterial({
            color: 0xbec5cf,
            metalness: 0.92,
            roughness: 0.18,
            envMapIntensity: 1.6,
          });
          const lensMat = new THREE.MeshPhysicalMaterial({
            color: 0xeaf4ff,
            transparent: true,
            opacity: 0.22,
            roughness: 0.05,
            metalness: 0.05,
            clearcoat: 1.0,
            side: THREE.DoubleSide,
          });
          const voltDotMat = new THREE.MeshStandardMaterial({
            color: 0xd2ff00,
            emissive: 0xd2ff00,
            emissiveIntensity: 0.55,
            roughness: 0.3,
          });

          const glasses = new THREE.Group();
          glasses.position.set(0, -0.002, 0.036); // slightly ahead of eyes on nose bridge
          const lensR = 0.022;
          const eyeHalf = 0.032;

          const rimGeo = new THREE.TorusGeometry(lensR, 0.0028, 12, 28);
          const lensGeo = new THREE.CircleGeometry(lensR * 0.94, 24);
          const templeGeo = new THREE.BoxGeometry(0.0026, 0.0028, 0.105);
          const dotGeo = new THREE.SphereGeometry(0.0024, 8, 8);

          [-1, 1].forEach((side) => {
            const rim = new THREE.Mesh(rimGeo, silverRimMat);
            rim.position.set(side * eyeHalf, 0, 0);
            const innerRim = new THREE.Mesh(
              new THREE.TorusGeometry(lensR * 1.04, 0.0014, 8, 28),
              frameMat
            );
            innerRim.position.set(side * eyeHalf, 0, -0.001);
            const lens = new THREE.Mesh(lensGeo, lensMat);
            lens.position.set(side * eyeHalf, 0, 0.001);
            const temple = new THREE.Mesh(templeGeo, frameMat);
            temple.position.set(side * (eyeHalf + lensR * 0.98), 0.002, -0.052);
            const hingeDot = new THREE.Mesh(dotGeo, voltDotMat);
            hingeDot.position.set(side * (eyeHalf + lensR * 1.02), 0.002, -0.002);
            glasses.add(rim, innerRim, lens, temple, hingeDot);
          });

          // Crisp nose bridge connecting round lenses
          const bridge = new THREE.Mesh(
            new THREE.CylinderGeometry(0.0022, 0.0022, 0.022, 10),
            silverRimMat
          );
          bridge.rotation.z = Math.PI / 2;
          bridge.position.set(0, 0.005, 0.001);
          glasses.add(bridge);

          // Subtle fuller matte-obsidian swept hair volume matching Nitish's hair silhouette
          const hairSculptMat = new THREE.MeshStandardMaterial({
            color: 0x111316,
            roughness: 0.72,
            metalness: 0.12,
            envMapIntensity: 0.65,
          });
          const quiffGeo = new THREE.CapsuleGeometry(0.03, 0.072, 10, 18);
          quiffGeo.rotateZ(Math.PI / 2 - 0.14);
          quiffGeo.scale(1.05, 0.68, 1.05);
          const quiff = new THREE.Mesh(quiffGeo, hairSculptMat);
          quiff.position.set(0.004, 0.088, -0.026);
          quiff.rotation.x = -0.18;

          faceFrame.add(glasses, quiff);
          targetHead.add(faceFrame);
        }

        // Compute normalized scale so height = 1.0 and shoe soles rest at y = 0
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        modelNormScale = size.y > 0.001 ? 1 / size.y : 1;
        modelBaseYOffset = -box.min.y;

        loadedModelRoot = root;
        charModelPivot.add(root);
        applyCharacterTransform();

        // Bind real motion-capture animations to the 80-bone skeleton
        mixer = new THREE.AnimationMixer(root);

        if (idleGltf.animations[0]) {
          idleAction = mixer.clipAction(makeInPlace(idleGltf.animations[0]));
          idleAction.setLoop(THREE.LoopRepeat, Infinity);
          idleAction.enabled = true;
          idleAction.setEffectiveWeight(0);
          idleAction.play();
        }
        if (walkGltf.animations[0]) {
          walkAction = mixer.clipAction(makeInPlace(walkGltf.animations[0]));
          walkAction.setLoop(THREE.LoopRepeat, Infinity);
          walkAction.enabled = true;
          walkAction.setEffectiveWeight(1);
          walkAction.play();
        }
        if (runGltf.animations[0]) {
          runAction = mixer.clipAction(makeInPlace(runGltf.animations[0]));
          runAction.setLoop(THREE.LoopRepeat, Infinity);
          runAction.enabled = true;
          runAction.setEffectiveWeight(0);
          runAction.play();
        }

        // Advance one pose immediately so the very first visible frame is grounded in mid-stride
        mixer.update(0.15);
        setModelReady(true);
      })
      .catch((err) => {
        console.error("Failed to load 3D Walking Gallery character:", err);
      });

    // Scroll & motion state machine
    let scrollOffset = 0;
    let sv = 0;
    let baseDrift = 96;
    let dir: 1 | -1 = 1;
    let yaw = Math.PI * 0.44;
    let idleWeight = 0;
    let walkWeight = 1;
    let runWeight = 0;
    let lastWindowScrollY = window.scrollY;
    let lastScrollActivity = 0;
    let ptrX = -9999;
    let ptrY = -9999;
    let ptrInside = false;
    let dragging = false;
    let dragLastX = 0;

    const onWindowScroll = () => {
      const now = performance.now();
      const sy = window.scrollY;
      const dy = sy - lastWindowScrollY;
      lastWindowScrollY = sy;

      const rect = stage.getBoundingClientRect();
      const inView = rect.bottom > -200 && rect.top < window.innerHeight + 200;
      if (!inView || Math.abs(dy) < 0.2) return;

      sv = THREE.MathUtils.clamp(sv + dy * 14, -4800, 4800);
      lastScrollActivity = now;
    };

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > absY && absX > 1) {
        e.preventDefault();
        sv = THREE.MathUtils.clamp(sv + e.deltaX * 9, -4800, 4800);
        lastScrollActivity = performance.now();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptrX = e.clientX - rect.left;
      ptrY = e.clientY - rect.top;
      ptrInside = ptrX >= 0 && ptrX <= rect.width && ptrY >= 0 && ptrY <= rect.height;

      if (dragging) {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        sv = THREE.MathUtils.clamp(sv - dx * 22, -4800, 4800);
        lastScrollActivity = performance.now();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      dragging = true;
      dragLastX = e.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerLeave = () => {
      ptrInside = false;
      dragging = false;
      if (hoveredIdxRef.current !== null) {
        hoveredIdxRef.current = null;
        setHoveredIdx(null);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches.length) return;
      dragLastX = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const cx = e.touches[0].clientX;
      const dx = cx - dragLastX;
      if (Math.abs(dx) > 4) {
        dragLastX = cx;
        sv = THREE.MathUtils.clamp(sv - dx * 18, -4200, 4200);
        lastScrollActivity = performance.now();
      }
    };

    window.addEventListener("scroll", onWindowScroll, { passive: true });
    window.addEventListener("resize", rebuildLayout);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointerleave", onPointerLeave);
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Exponential scroll velocity decay matching walking-gallery feel
      sv *= Math.exp(-3.2 * dt);
      if (Math.abs(sv) < 0.8) sv = 0;

      // Card hover hit-test
      let hitCardIdx: number | null = null;
      if (ptrInside && Math.abs(sv) < 110 && !dragging) {
        const cardScreenTop = H / 2 - (cardBaseY + ch / 2);
        const cardScreenBottom = H / 2 - (cardBaseY - ch / 2);
        if (ptrY >= cardScreenTop && ptrY <= cardScreenBottom) {
          const ptrWorldX = ptrX - W / 2;
          for (const c of cards) {
            if (Math.abs(ptrWorldX - c.mesh.position.x) <= cw / 2) {
              hitCardIdx = c.itemIndex;
              break;
            }
          }
        }
      }

      if (hitCardIdx !== hoveredIdxRef.current) {
        hoveredIdxRef.current = hitCardIdx;
        setHoveredIdx(hitCardIdx);
      }

      const isHovering = hitCardIdx !== null;
      stage.style.cursor = isHovering ? "pointer" : dragging ? "grabbing" : "grab";

      // Direction tracking: turn smoothly left in real 3D on scroll UP
      if (sv < -8) dir = -1;
      else if (sv > 8) dir = 1;
      else if (Math.abs(sv) < 4 && !isHovering && now - lastScrollActivity > 2600) {
        dir = 1;
      }

      const targetDrift = isHovering ? 0 : dir * 96 * (W / 1440);
      baseDrift += (targetDrift - baseDrift) * (1 - Math.exp(-6 * dt));

      const totalVel = baseDrift + sv;
      scrollOffset += totalVel * dt;

      // Update pooled gallery cards + horizontal motion blur shader
      const totalSpan = cards.length * pitch;
      const halfSpan = totalSpan / 2;
      const blurAmount = THREE.MathUtils.clamp(sv / 9500, -0.22, 0.22);

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        let x = ((i * pitch - scrollOffset) % totalSpan + totalSpan) % totalSpan;
        if (x > halfSpan) x -= totalSpan;
        const isCardHovered = c.itemIndex === hitCardIdx;
        c.mesh.position.set(x, cardBaseY + (isCardHovered ? 6 : 0), isCardHovered ? 12 : 0);
        c.mat.uniforms.uBlur.value = blurAmount;
        c.mat.uniforms.uTime.value = now * 0.001;
        c.mat.uniforms.uHovered.value = isCardHovered ? 1.0 : 0.0;
        const img = cardTextures[c.itemIndex]?.image as HTMLImageElement | undefined;
        if (img && img.width && img.height) {
          c.mat.uniforms.uTexAspect.value = img.width / img.height;
        }
      }

      // Real 3D character yaw rotation: Right (+80°), Hover Front (0°), Left (-80°)
      const targetYaw = isHovering ? 0 : dir > 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
      yaw += (targetYaw - yaw) * (1 - Math.exp(-8.2 * dt));
      charModelPivot.rotation.y = yaw;

      // Smooth natural human locomotion:
      // Idle (hover) <-> Confident Walk <-> Brisk Athletic Power-Stride (no goofy cartoon run!)
      const speedAbs = Math.abs(sv);
      const fastFactor = isHovering
        ? 0
        : THREE.MathUtils.clamp((speedAbs - 120) / 520, 0, 1);
      // Mix only a subtle 24% of the run clip for longer stride without exaggerated cartoon arms/knees
      const tRun = fastFactor * 0.24;
      const tIdle = isHovering ? 1 : 0;
      const tWalk = Math.max(0, 1 - tIdle - tRun);

      const blendRate = 1 - Math.exp(-7.0 * dt);
      idleWeight += (tIdle - idleWeight) * blendRate;
      walkWeight += (tWalk - walkWeight) * blendRate;
      runWeight += (tRun - runWeight) * blendRate;

      const sumW = idleWeight + walkWeight + runWeight || 1;
      if (idleAction) idleAction.setEffectiveWeight(idleWeight / sumW);
      if (walkAction) {
        walkAction.setEffectiveWeight(walkWeight / sumW);
        walkAction.timeScale = THREE.MathUtils.clamp(
          0.92 + Math.abs(totalVel) / 360,
          0.85,
          1.78
        );
      }
      if (runAction) {
        runAction.setEffectiveWeight(runWeight / sumW);
        runAction.timeScale = THREE.MathUtils.clamp(
          0.78 + speedAbs / 900,
          0.78,
          1.22
        );
      }

      // Natural human forward lean in character local space (+X pitch leans torso cleanly into direction of travel)
      if (loadedModelRoot) {
        const targetLean = fastFactor * 0.14;
        loadedModelRoot.rotation.x +=
          (targetLean - loadedModelRoot.rotation.x) * (1 - Math.exp(-7.5 * dt));
      }

      if (mixer) {
        mixer.update(dt);
      }

      // Dynamic floor shadow & #D2FF00 volt ring breathe with sprint speed and hover
      const shadowScale = THREE.MathUtils.lerp(1.0, 0.9, fastFactor);
      shadowMesh.scale.set(
        targetCharH * 0.44 * shadowScale,
        1,
        targetCharH * 0.44 * shadowScale
      );
      const ringPulse = 1 + Math.sin(now * 0.004) * 0.035;
      const ringExpand = THREE.MathUtils.lerp(1.0, 1.18, idleWeight) * ringPulse;
      ringMesh.scale.set(
        targetCharH * 0.36 * ringExpand,
        1,
        targetCharH * 0.2 * ringExpand
      );
      ringMat.opacity = THREE.MathUtils.lerp(0.62, 0.92, Math.max(fastFactor, idleWeight));

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onWindowScroll);
      window.removeEventListener("resize", rebuildLayout);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      if (mixer) mixer.stopAllAction();
      for (const c of cards) {
        c.mesh.geometry.dispose();
        c.mat.dispose();
      }
      cardTextures.forEach((t) => t.dispose());
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const activeItem = hoveredIdx !== null ? GALLERY_ITEMS[hoveredIdx] : null;

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[520px] sm:h-[580px] md:h-[640px] overflow-hidden select-none bg-transparent"
    >
      {/* Layer 1 (z-1): Giant Ghost Background Project Title with Per-Letter Stagger */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[20%] md:top-[17%] z-[1] flex justify-center items-center px-6 overflow-hidden"
      >
        {activeItem && (
          <div
            key={activeItem.title}
            className="font-display font-black uppercase text-[clamp(3.2rem,12vw,10.5rem)] leading-[0.88] tracking-[-0.055em] text-ink/[0.08] whitespace-nowrap flex"
          >
            {activeItem.title.split("").map((char, idx) => (
              <span
                key={idx}
                className="inline-block animate-in fade-in slide-in-from-bottom-12 duration-500 fill-mode-both"
                style={{
                  animationDelay: `${idx * 30}ms`,
                }}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Layer 2 (z-2): Transparent Three.js WebGL Stage (Motion-Blurred Rounded Cards + 80-Bone 3D Character) */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-[2] w-full h-full"
      />

      {/* Layer 3 (z-3): Left-side Hover Project Details + Bottom-right Hint */}
      <div className="section-container relative z-[3] h-full pointer-events-none flex flex-col justify-between py-6 md:py-8">
        <div className="max-w-[260px] sm:max-w-[300px] pt-2">
          <div
            className={`transition-all duration-300 ease-out ${
              activeItem
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-2"
            }`}
          >
            {activeItem && (
              <>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.025em] text-ink">
                    {activeItem.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-volt text-obsidian font-mono text-[10px] font-bold">
                    {String((hoveredIdx ?? 0) + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-muted">
                  {activeItem.year} · {activeItem.tag}
                </p>
                <p className="mt-2.5 text-[12.5px] sm:text-[13px] leading-relaxed text-ink-muted">
                  {activeItem.summary}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          {!modelReady && (
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-muted/70 bg-paper/75 backdrop-blur-sm px-2.5 py-1 rounded-full border border-ink/10">
              Loading 3D rig…
            </span>
          )}
          <span className="font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.18em] text-ink-muted/80 bg-paper/75 backdrop-blur-sm px-2.5 py-1 rounded-full border border-ink/10">
            {activeItem ? activeItem.title : "Scroll to walk · Hover card to inspect"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WalkingGallery;
