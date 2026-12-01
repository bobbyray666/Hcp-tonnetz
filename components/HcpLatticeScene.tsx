'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AdjacentCellOption,
  HarmonicMode,
  HcpCell,
  LatticeGraph,
  VertexNoteInfo,
  coordKey,
  getCellNotes,
  midiToPitchClass,
  pitchSemitones,
  toCartesian,
} from '@/lib/hcp';
import { triggerCellJumpHaptic } from '@/lib/haptics';
import { ActiveSongNodeVisual } from '@/lib/songs';
import { WATERMARK_DISPLAY_TEXT } from '@/lib/watermark';

const LATTICE_SCALE = 1.75;

// Pre-allocated module-scope scratch objects (zero GC inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecMid = new THREE.Vector3();
const _vecDir = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _upVec = new THREE.Vector3(0, 1, 0);
const _color = new THREE.Color();

export interface HcpLatticeSceneProps {
  graph: LatticeGraph;
  currentCell: HcpCell;
  adjacentOptions: readonly AdjacentCellOption[];
  trailCells: readonly HcpCell[];
  bridgeCells: readonly HcpCell[];
  retainedPitchClasses: ReadonlySet<number>;
  activeMidiVertexKeys: ReadonlySet<string>;
  activePluckedVertexKey: string | null;
  scaleHighlightPcs: ReadonlySet<number>;
  activeSongNodes: readonly ActiveSongNodeVisual[];
  mode: HarmonicMode;
  transposeSemitones: number;
  showAxisGuides: boolean;
  hoveredAdjacentId: string | null;
  hapticsEnabled: boolean;
  autoRotateCamera: boolean;
  followActiveCell: boolean;
  resetCameraSignal: number;
  focusCellSignal: number;
  zoomDeltaSignal: { readonly seq: number; readonly factor: number } | null;
  pulseSignal: number;
  onSelectAdjacentCell: (cell: HcpCell, source?: '3d-click' | 'ui') => void;
  onHoverAdjacentCell: (option: AdjacentCellOption | null) => void;
  onPluckVertex: (note: VertexNoteInfo) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

function toScenePos(
  coord: readonly [number, number, number],
  out: THREE.Vector3
): THREE.Vector3 {
  const [x, y, z] = toCartesian(coord[0], coord[1], coord[2]);
  return out.set(x * LATTICE_SCALE, y * LATTICE_SCALE, z * LATTICE_SCALE);
}

function cartesianToScenePos(
  cart: readonly [number, number, number],
  out: THREE.Vector3
): THREE.Vector3 {
  return out.set(
    cart[0] * LATTICE_SCALE,
    cart[1] * LATTICE_SCALE,
    cart[2] * LATTICE_SCALE
  );
}

function buildCellFaceGeometry(cell: HcpCell): THREE.BufferGeometry {
  const positions: number[] = [];
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();

  for (const [i0, i1, i2] of cell.faces) {
    toScenePos(cell.vertices[i0], p0);
    toScenePos(cell.vertices[i1], p1);
    toScenePos(cell.vertices[i2], p2);
    positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geo.computeVertexNormals();
  return geo;
}

function buildCellEdgeLineGeometry(cell: HcpCell): THREE.BufferGeometry {
  const positions: number[] = [];
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();

  for (const [i, j] of cell.edges) {
    toScenePos(cell.vertices[i], pA);
    toScenePos(cell.vertices[j], pB);
    positions.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  return geo;
}

function createStageGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Subtle radial falloff glow
    const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.48);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.06)');
    grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric precision rings
    const radii = [110, 210, 310, 410, 470];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 2 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = idx === 2 ? 1.5 : 1;
      ctx.stroke();
    });

    // 12 radial pitch-class spokes
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 110, cy + Math.sin(ang) * 110);
      ctx.lineTo(cx + Math.cos(ang) * 470, cy + Math.sin(ang) * 470);
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createNoteLabelTexture(
  label: string,
  accentHex: string,
  isRetained: boolean,
  isMidiActive: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 160;
  const height = 76;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const r = 12;
    const x = 6;
    const y = 6;
    const w = width - 12;
    const h = height - 12;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = isMidiActive
      ? 'rgba(14, 116, 144, 0.94)'
      : 'rgba(9, 13, 22, 0.90)';
    ctx.fill();

    ctx.lineWidth = isMidiActive ? 3 : 2;
    ctx.strokeStyle = isMidiActive
      ? '#67E8F9'
      : isRetained
        ? '#34D399'
        : accentHex;
    ctx.stroke();

    ctx.font = '600 32px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(label, width / 2, height / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function disposeGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if ('map' in m && m.map) (m.map as THREE.Texture).dispose();
          m.dispose();
        });
      } else if (mat) {
        if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
        mat.dispose();
      }
    });
  }
}

export default function HcpLatticeScene({
  graph,
  currentCell,
  adjacentOptions,
  trailCells,
  bridgeCells,
  retainedPitchClasses,
  activeMidiVertexKeys,
  activePluckedVertexKey,
  scaleHighlightPcs,
  activeSongNodes,
  mode,
  transposeSemitones,
  showAxisGuides,
  hoveredAdjacentId,
  hapticsEnabled,
  autoRotateCamera,
  followActiveCell,
  resetCameraSignal,
  focusCellSignal,
  zoomDeltaSignal,
  pulseSignal,
  onSelectAdjacentCell,
  onHoverAdjacentCell,
  onPluckVertex,
  onCanvasReady,
}: HcpLatticeSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const onCanvasReadyRef = useRef(onCanvasReady);
  useEffect(() => {
    onCanvasReadyRef.current = onCanvasReady;
  }, [onCanvasReady]);

  // Store latest props & callbacks in refs so the WebGLRenderer mounts once and never resets
  const propsRef = useRef({
    graph,
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    scaleHighlightPcs,
    activeSongNodes,
    mode,
    transposeSemitones,
    showAxisGuides,
    hoveredAdjacentId,
    hapticsEnabled,
    autoRotateCamera,
    followActiveCell,
    onSelectAdjacentCell,
    onHoverAdjacentCell,
    onPluckVertex,
  });

  useEffect(() => {
    propsRef.current = {
      graph,
      currentCell,
      adjacentOptions,
      trailCells,
      bridgeCells,
      retainedPitchClasses,
      activeMidiVertexKeys,
      activePluckedVertexKey,
      scaleHighlightPcs,
      activeSongNodes,
      mode,
      transposeSemitones,
      showAxisGuides,
      hoveredAdjacentId,
      hapticsEnabled,
      autoRotateCamera,
      followActiveCell,
      onSelectAdjacentCell,
      onHoverAdjacentCell,
      onPluckVertex,
    };
  }, [
    graph,
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    scaleHighlightPcs,
    activeSongNodes,
    mode,
    transposeSemitones,
    showAxisGuides,
    hoveredAdjacentId,
    hapticsEnabled,
    autoRotateCamera,
    followActiveCell,
    onSelectAdjacentCell,
    onHoverAdjacentCell,
    onPluckVertex,
  ]);

  const sceneApiRef = useRef<{
    rebuildLatticeBackdrop: () => void;
    rebuildDynamicGroups: () => void;
    updateHoverStyling: (hoveredId: string | null) => void;
    triggerPulse: () => void;
    resetCamera: () => void;
    focusActiveCell: () => void;
    setAutoRotate: (enabled: boolean) => void;
    zoomBy: (factor: number) => void;
    requestRender: () => void;
  } | null>(null);

  // One-time WebGL & Three.js scene initialization
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL via GPU renderer string (never user agent)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      queueMicrotask(() => {
        setWebglError('WebGL is unavailable in this browser context.');
      });
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.userSelect = 'none';
    renderer.domElement.setAttribute('data-testid', 'hcp-webgl-canvas');
    container.appendChild(renderer.domElement);
    onCanvasReadyRef.current?.(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090f);
    scene.fog = new THREE.FogExp2(0x07090f, 0.036);

    // Studio environment map via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Camera positioned for dramatic 3D perspective over the HCP crystal
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(3.9, 3.3, 6.4);
    const defaultTarget = new THREE.Vector3(0.45, 0.25, 0.05);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.15;
    controls.panSpeed = 0.9;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.minDistance = 2.0;
    controls.maxDistance = 30.0;
    controls.autoRotate = propsRef.current.autoRotateCamera;
    controls.autoRotateSpeed = 0.75;
    controls.update();

    // 3-point warm/cool studio lighting rig + active cell accent point light
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b1120, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.35);
    keyLight.position.set(7, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-8, 4, -7);
    scene.add(rimLight);

    const cellAccentLight = new THREE.PointLight(0x22d3ee, 2.2, 8, 1.5);
    scene.add(cellAccentLight);

    // Subtle grounded architectural coordinate stage below lattice
    const stageTexture = createStageGridTexture(maxAnisotropy);
    const stageMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 13.5),
      new THREE.MeshBasicMaterial({
        map: stageTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    stageMesh.rotation.x = -Math.PI / 2;
    stageMesh.position.set(0.3, -3.75, 0);
    scene.add(stageMesh);

    // Dynamic lattice backdrop & axis guides (rebuilt cleanly only when graph span or axis guide toggle changes)
    const latticeBackdropGroup = new THREE.Group();
    const axisGuidesGroup = new THREE.Group();
    scene.add(latticeBackdropGroup);
    scene.add(axisGuidesGroup);

    const nodeGeo = new THREE.SphereGeometry(0.084, 18, 14);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.52,
      emissive: 0x1e293b,
      emissiveIntensity: 0.72,
    });
    const latticeEdgesMat = new THREE.LineBasicMaterial({
      color: 0x4b6282,
      transparent: true,
      opacity: 0.32,
    });
    let nodeInstances: THREE.InstancedMesh | null = null;

    function rebuildLatticeBackdrop() {
      const {
        graph: curGraph,
        showAxisGuides: showGuides,
        scaleHighlightPcs: scalePcs,
        mode: curMode,
        transposeSemitones: curTranspose,
      } = propsRef.current;

      disposeGroupChildren(latticeBackdropGroup);
      disposeGroupChildren(axisGuidesGroup);
      nodeInstances = null;

      // 1. Merged lattice edges
      const edgePositions = new Float32Array(curGraph.edges.length * 6);
      for (let i = 0; i < curGraph.edges.length; i++) {
        const [idxA, idxB] = curGraph.edges[i];
        const pA = curGraph.cartesianPositions[idxA];
        const pB = curGraph.cartesianPositions[idxB];
        edgePositions[i * 6 + 0] = pA[0] * LATTICE_SCALE;
        edgePositions[i * 6 + 1] = pA[1] * LATTICE_SCALE;
        edgePositions[i * 6 + 2] = pA[2] * LATTICE_SCALE;
        edgePositions[i * 6 + 3] = pB[0] * LATTICE_SCALE;
        edgePositions[i * 6 + 4] = pB[1] * LATTICE_SCALE;
        edgePositions[i * 6 + 5] = pB[2] * LATTICE_SCALE;
      }
      const edgesGeo = new THREE.BufferGeometry();
      edgesGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(edgePositions, 3)
      );
      latticeBackdropGroup.add(new THREE.LineSegments(edgesGeo, latticeEdgesMat));

      // 2. InstancedMesh for all lattice nodes in current span (colored by Scale Overlay if active)
      const inst = new THREE.InstancedMesh(
        nodeGeo,
        nodeMat,
        curGraph.nodes.length
      );
      const hasScaleFilter = scalePcs.size > 0;
      for (let i = 0; i < curGraph.nodes.length; i++) {
        const coord = curGraph.nodes[i];
        const pc = midiToPitchClass(
          60 + pitchSemitones(coord[0], coord[1], coord[2], curMode) + curTranspose
        );
        const inScale = hasScaleFilter && scalePcs.has(pc);
        cartesianToScenePos(curGraph.cartesianPositions[i], _vecA);
        _quat.identity();
        const s = hasScaleFilter ? (inScale ? 1.24 : 0.72) : 1.0;
        _scale.set(s, s, s);
        _mat4.compose(_vecA, _quat, _scale);
        inst.setMatrixAt(i, _mat4);
        inst.setColorAt(
          i,
          _color.setHex(
            hasScaleFilter ? (inScale ? 0x34d399 : 0x334155) : 0x64748b
          )
        );
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      latticeBackdropGroup.add(inst);
      nodeInstances = inst;

      // 3. Optional Musical Dimension Axis Guides (+Fifths X, +Thirds Y, +Octave/Mode Z)
      if (showGuides) {
        const axes: {
          dir: [number, number, number];
          color: number;
          css: string;
          label: string;
        }[] = [
          { dir: [4.2, 0, 0], color: 0x38bdf8, css: '#38BDF8', label: 'X · Fifths' },
          { dir: [0, 3.8, 0], color: 0x34d399, css: '#34D399', label: 'Y · Thirds' },
          { dir: [0, 0, 3.2], color: 0xfbbf24, css: '#FBBF24', label: 'Z · Layers' },
        ];
        const originPt = new THREE.Vector3(-3.6, -2.9, -2.2);
        for (const ax of axes) {
          const endPt = originPt
            .clone()
            .add(new THREE.Vector3(ax.dir[0], ax.dir[1], ax.dir[2]));
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            originPt.clone(),
            endPt,
          ]);
          const lineMat = new THREE.LineBasicMaterial({
            color: ax.color,
            transparent: true,
            opacity: 0.55,
          });
          axisGuidesGroup.add(new THREE.Line(lineGeo, lineMat));

          const tex = createNoteLabelTexture(
            ax.label,
            ax.css,
            false,
            false,
            maxAnisotropy
          );
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: tex,
              transparent: true,
              depthTest: false,
              depthWrite: false,
            })
          );
          spr.position.copy(endPt).add(new THREE.Vector3(0, 0.22, 0));
          spr.scale.set(0.86, 0.34, 1);
          spr.renderOrder = 9;
          axisGuidesGroup.add(spr);
        }
      }
    }

    // Dynamic groups
    const activeCellGroup = new THREE.Group();
    const adjacentGroup = new THREE.Group();
    const trailGroup = new THREE.Group();
    const bridgeGroup = new THREE.Group();
    const songNotesGroup = new THREE.Group();
    scene.add(trailGroup);
    scene.add(bridgeGroup);
    scene.add(adjacentGroup);
    scene.add(activeCellGroup);
    scene.add(songNotesGroup);

    // Shared reusable primitives for active beacons, struts & enlarged touch/mouse hit spheres
    const strutGeo = new THREE.CylinderGeometry(0.03, 0.03, 1, 10);
    const beaconCoreGeo = new THREE.SphereGeometry(0.125, 22, 16);
    const beaconHitGeo = new THREE.SphereGeometry(0.28, 10, 8);
    const adjOrbGeo = new THREE.SphereGeometry(0.078, 12, 10);
    const adjOrbHitGeo = new THREE.SphereGeometry(0.22, 10, 8);
    const invisibleHitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const beaconCollarGeo = new THREE.TorusGeometry(0.178, 0.018, 10, 28);
    const beaconHaloGeo = new THREE.TorusGeometry(0.24, 0.011, 8, 28);

    // Raycasting state for clickable adjacent cells & active vertices
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let adjacentHitMeshes: THREE.Mesh[] = [];
    let activeVertexHitMeshes: THREE.Mesh[] = [];
    const adjacentVisualsById = new Map<
      string,
      {
        faceMat: THREE.MeshStandardMaterial;
        edgeMat: THREE.LineBasicMaterial;
        orbMat: THREE.MeshBasicMaterial;
        cellType: 'tetrahedron' | 'octahedron';
      }
    >();

    // On-demand render scheduler with software-WebGL afterDraw pacing
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let pulseAmount = 0;
    let cameraResetActive = false;
    let cameraGoalActive = false;
    const cameraPosGoal = new THREE.Vector3();
    const cameraTargetGoal = new THREE.Vector3();
    let lastFrameTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const startPoll = performance.now();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          const timedOut = performance.now() - startPoll > 180;
          if (state === gl.UNSIGNALED && !timedOut) {
            timeoutId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 60);
          }
        };
        timeoutId = window.setTimeout(poll, 8);
      } else {
        timeoutId = window.setTimeout(cb, 60);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        let needsMoreFrames = false;

        // Smooth camera reset or active-cell focus easing
        if (cameraResetActive) {
          const factor = isSoftwareGl ? 1 : 1 - Math.exp(-7 * dt);
          camera.position.lerp(defaultCamPos, factor);
          controls.target.lerp(defaultTarget, factor);
          if (
            camera.position.distanceTo(defaultCamPos) < 0.02 &&
            controls.target.distanceTo(defaultTarget) < 0.02
          ) {
            camera.position.copy(defaultCamPos);
            controls.target.copy(defaultTarget);
            cameraResetActive = false;
          } else {
            needsMoreFrames = true;
          }
        } else if (cameraGoalActive) {
          const factor = isSoftwareGl ? 1 : 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(cameraPosGoal, factor);
          controls.target.lerp(cameraTargetGoal, factor);
          if (
            camera.position.distanceTo(cameraPosGoal) < 0.02 &&
            controls.target.distanceTo(cameraTargetGoal) < 0.02
          ) {
            camera.position.copy(cameraPosGoal);
            controls.target.copy(cameraTargetGoal);
            cameraGoalActive = false;
          } else {
            needsMoreFrames = true;
          }
        }

        // Smooth chord trigger resonance pulse on the active polyhedral cell
        if (pulseAmount > 0.005) {
          const damp = isSoftwareGl ? 0 : Math.exp(-9 * dt);
          pulseAmount *= damp;
          const s = 1 + pulseAmount * 0.045;
          activeCellGroup.scale.setScalar(s);
          if (pulseAmount > 0.005) {
            needsMoreFrames = true;
          } else {
            pulseAmount = 0;
            activeCellGroup.scale.setScalar(1);
          }
        }

        const controlsMoved = controls.update();
        if ((controlsMoved || controls.autoRotate) && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel automatic camera glide if user grabs OrbitControls
    const onControlsStart = () => {
      cameraResetActive = false;
      cameraGoalActive = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Update hover highlight styling without rebuilding all geometries
    function updateHoverStyling(hoveredId: string | null) {
      adjacentVisualsById.forEach((vis, id) => {
        const isHovered = id === hoveredId;
        const isTet = vis.cellType === 'tetrahedron';
        vis.faceMat.opacity = isHovered ? 0.30 : 0.075;
        vis.faceMat.emissiveIntensity = isHovered ? 0.58 : 0.14;
        vis.edgeMat.opacity = isHovered ? 0.98 : 0.34;
        vis.edgeMat.color.setHex(
          isHovered ? (isTet ? 0x67e8f9 : 0xfde047) : isTet ? 0x0ea5e9 : 0xd946ef
        );
        vis.orbMat.opacity = isHovered ? 0.96 : 0.52;
        vis.orbMat.color.setHex(
          isHovered ? (isTet ? 0xa5f3fc : 0xfef08a) : isTet ? 0x22d3ee : 0xe879f9
        );
      });
      requestRender();
    }

    // Rebuild dynamic scene meshes when active cell, trail, bridge, mode, or MIDI state updates
    function rebuildDynamicGroups() {
      const {
        graph: curGraph,
        currentCell: curCell,
        adjacentOptions: curAdj,
        trailCells: curTrail,
        bridgeCells: curBridge,
        retainedPitchClasses: curRetained,
        activeMidiVertexKeys: curMidiKeys,
        activePluckedVertexKey: curPluckedKey,
        activeSongNodes: curSongNodes,
        mode: curMode,
        transposeSemitones: curTranspose,
        hoveredAdjacentId: curHoveredId,
      } = propsRef.current;

      disposeGroupChildren(activeCellGroup);
      disposeGroupChildren(adjacentGroup);
      disposeGroupChildren(trailGroup);
      disposeGroupChildren(bridgeGroup);
      disposeGroupChildren(songNotesGroup);
      adjacentHitMeshes = [];
      activeVertexHitMeshes = [];
      adjacentVisualsById.clear();

      const songNodeByKey = new Map<string, ActiveSongNodeVisual>();
      for (const sn of curSongNodes) {
        const existing = songNodeByKey.get(sn.key);
        // Prioritize melody > bass > chord when multiple notes share a vertex
        if (
          !existing ||
          sn.role === 'melody' ||
          (sn.role === 'bass' && existing.role === 'chord')
        ) {
          songNodeByKey.set(sn.key, sn);
        }
      }

      const isTet = curCell.type === 'tetrahedron';
      const primaryHex = isTet ? 0x06b6d4 : 0xf59e0b;
      const emissiveHex = isTet ? 0x22d3ee : 0xd946ef;
      const labelAccent = isTet ? '#22D3EE' : '#F59E0B';

      // Position active accent point light at current cell centroid
      cartesianToScenePos(curCell.centroid, _vecMid);
      cellAccentLight.position.copy(_vecMid);
      cellAccentLight.color.setHex(isTet ? 0x22d3ee : 0xf59e0b);

      // Update instanced lattice spheres coloring & subtle scale emphasis
      const activeVertKeys = new Set(curCell.vertices.map(coordKey));
      const adjVertKeys = new Set<string>();
      for (const opt of curAdj) {
        for (const v of opt.cell.vertices) adjVertKeys.add(coordKey(v));
      }

      if (nodeInstances && nodeInstances.count === curGraph.nodes.length) {
        for (let i = 0; i < curGraph.nodes.length; i++) {
          const key = coordKey(curGraph.nodes[i]);
          cartesianToScenePos(curGraph.cartesianPositions[i], _vecA);
          _quat.identity();

          if (activeVertKeys.has(key)) {
            // Hidden behind composite active beacon so there's no Z-overlap
            _scale.set(0.01, 0.01, 0.01);
            _color.setHex(primaryHex);
          } else if (curMidiKeys.has(key) || songNodeByKey.has(key)) {
            const sn = songNodeByKey.get(key);
            _scale.set(1.65, 1.65, 1.65);
            _color.setHex(
              sn?.role === 'bass'
                ? 0xfbbf24
                : sn?.role === 'melody'
                  ? 0xe879f9
                  : 0x67e8f9
            );
          } else if (adjVertKeys.has(key)) {
            _scale.set(1.18, 1.18, 1.18);
            _color.setHex(0x94a3b8);
          } else {
            _scale.set(0.82, 0.82, 0.82);
            _color.setHex(0x3b4d6b);
          }

          _mat4.compose(_vecA, _quat, _scale);
          nodeInstances.setMatrixAt(i, _mat4);
          nodeInstances.setColorAt(i, _color);
        }
        nodeInstances.instanceMatrix.needsUpdate = true;
        if (nodeInstances.instanceColor) {
          nodeInstances.instanceColor.needsUpdate = true;
        }
      }

      // 1. ACTIVE POLYHEDRAL CELL: Translucent crystal faces + glowing tubular edges + 3-part vertex beacons + note labels
      const activeFaceGeo = buildCellFaceGeometry(curCell);
      const activeFaceMat = new THREE.MeshPhysicalMaterial({
        color: primaryHex,
        emissive: emissiveHex,
        emissiveIntensity: isTet ? 0.28 : 0.34,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: isSoftwareGl ? 0.34 : 0.38,
        transmission: isSoftwareGl ? 0 : 0.36,
        ior: 1.48,
        thickness: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const activeFaceMesh = new THREE.Mesh(activeFaceGeo, activeFaceMat);
      activeFaceMesh.renderOrder = 4;
      activeCellGroup.add(activeFaceMesh);

      // Glowing physical cylindrical edge struts for crisp 3D silhouette
      const strutMat = new THREE.MeshStandardMaterial({
        color: isTet ? 0x67e8f9 : 0xfbbf24,
        emissive: isTet ? 0x06b6d4 : 0xe879f9,
        emissiveIntensity: 0.95,
        roughness: 0.22,
        metalness: 0.72,
      });

      for (const [iA, iB] of curCell.edges) {
        toScenePos(curCell.vertices[iA], _vecA);
        toScenePos(curCell.vertices[iB], _vecB);
        _vecMid.addVectors(_vecA, _vecB).multiplyScalar(0.5);
        _vecDir.subVectors(_vecB, _vecA);
        const len = _vecDir.length();
        _vecDir.normalize();

        const strut = new THREE.Mesh(strutGeo.clone(), strutMat.clone());
        strut.position.copy(_vecMid);
        strut.quaternion.setFromUnitVectors(_upVec, _vecDir);
        strut.scale.set(1, len, 1);
        strut.renderOrder = 5;
        activeCellGroup.add(strut);
      }

      // Composite 3-part active vertex beacons & billboarded note-name sprites
      const cellNotes = getCellNotes(curCell, curMode, curTranspose);
      cartesianToScenePos(curCell.centroid, _vecMid);

      for (const vNote of cellNotes) {
        const isRetained = curRetained.has(vNote.pitchClass);
        const isMidiActive =
          curMidiKeys.has(vNote.key) ||
          songNodeByKey.has(vNote.key) ||
          curPluckedKey === vNote.key;
        const vPos = cartesianToScenePos(vNote.cartesian, new THREE.Vector3());

        const beaconGroup = new THREE.Group();
        beaconGroup.position.copy(vPos);

        // Part 1: Luminous crystal core (clickable to pluck individual vertex pitch)
        const coreMat = new THREE.MeshStandardMaterial({
          color: isMidiActive ? 0xffffff : isRetained ? 0xa7f3d0 : 0xf8fafc,
          emissive: isMidiActive
            ? 0x22d3ee
            : isRetained
              ? 0x10b981
              : primaryHex,
          emissiveIntensity: isMidiActive ? 1.55 : 0.95,
          roughness: 0.14,
          metalness: 0.25,
        });
        const coreMesh = new THREE.Mesh(beaconCoreGeo.clone(), coreMat);
        beaconGroup.add(coreMesh);

        // Generous invisible pointer/touch hit target around active vertex beacon
        const hitMesh = new THREE.Mesh(beaconHitGeo.clone(), invisibleHitMat);
        hitMesh.userData = { vertexNote: vNote };
        beaconGroup.add(hitMesh);
        activeVertexHitMeshes.push(hitMesh);

        // Part 2: Brushed metallic collar ring oriented outward from centroid
        const outward = vPos.clone().sub(_vecMid).normalize();
        const collarMat = new THREE.MeshStandardMaterial({
          color: isTet ? 0x67e8f9 : 0xfcd34d,
          metalness: 0.9,
          roughness: 0.22,
          emissive: isTet ? 0x0891b2 : 0xa21caf,
          emissiveIntensity: 0.45,
        });
        const collar = new THREE.Mesh(beaconCollarGeo.clone(), collarMat);
        collar.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          outward
        );
        beaconGroup.add(collar);

        // Part 3: Outer resonance halo ring
        const haloMat = new THREE.MeshBasicMaterial({
          color: isMidiActive
            ? 0x67e8f9
            : isRetained
              ? 0x34d399
              : isTet
                ? 0x22d3ee
                : 0xe879f9,
          transparent: true,
          opacity: isMidiActive ? 0.92 : isRetained ? 0.72 : 0.42,
        });
        const halo = new THREE.Mesh(beaconHaloGeo.clone(), haloMat);
        halo.quaternion.copy(collar.quaternion);
        beaconGroup.add(halo);

        activeCellGroup.add(beaconGroup);

        // Note-name label sprite offset gently outward so it never covers the sphere
        const labelTex = createNoteLabelTexture(
          vNote.fullName,
          labelAccent,
          isRetained,
          isMidiActive,
          maxAnisotropy
        );
        const spriteMat = new THREE.SpriteMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.position
          .copy(vPos)
          .addScaledVector(outward, 0.36)
          .add(new THREE.Vector3(0, 0.08, 0));
        sprite.scale.set(0.56, 0.27, 1);
        sprite.renderOrder = 10;
        activeCellGroup.add(sprite);
      }

      // 2. CLICKABLE / HIGHLIGHTED ADJACENT GHOST CELLS
      for (const opt of curAdj) {
        const adjIsTet = opt.cell.type === 'tetrahedron';
        const isHovered = opt.cell.id === curHoveredId;

        const ghostFaceGeo = buildCellFaceGeometry(opt.cell);
        const ghostFaceMat = new THREE.MeshStandardMaterial({
          color: adjIsTet ? 0x0891b2 : 0xc026d3,
          emissive: adjIsTet ? 0x06b6d4 : 0xf59e0b,
          emissiveIntensity: isHovered ? 0.55 : 0.14,
          roughness: 0.35,
          metalness: 0.2,
          transparent: true,
          opacity: isHovered ? 0.28 : 0.075,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ghostMesh = new THREE.Mesh(ghostFaceGeo, ghostFaceMat);
        ghostMesh.renderOrder = 2;
        ghostMesh.userData = { adjacentOption: opt };
        adjacentGroup.add(ghostMesh);
        adjacentHitMeshes.push(ghostMesh);

        const ghostEdgeGeo = buildCellEdgeLineGeometry(opt.cell);
        const ghostEdgeMat = new THREE.LineBasicMaterial({
          color: isHovered
            ? adjIsTet
              ? 0x67e8f9
              : 0xfde047
            : adjIsTet
              ? 0x0ea5e9
              : 0xd946ef,
          transparent: true,
          opacity: isHovered ? 0.96 : 0.34,
        });
        const ghostEdgeLine = new THREE.LineSegments(
          ghostEdgeGeo,
          ghostEdgeMat
        );
        ghostEdgeLine.renderOrder = 3;
        adjacentGroup.add(ghostEdgeLine);

        // Subtle glowing centroid anchor orb + enlarged hit target for effortless neighbor clicks/taps
        const adjCenter = cartesianToScenePos(
          opt.cell.centroid,
          new THREE.Vector3()
        );
        const orbMat = new THREE.MeshBasicMaterial({
          color: isHovered
            ? adjIsTet
              ? 0xa5f3fc
              : 0xfef08a
            : adjIsTet
              ? 0x22d3ee
              : 0xe879f9,
          transparent: true,
          opacity: isHovered ? 0.96 : 0.52,
        });
        const orbMesh = new THREE.Mesh(adjOrbGeo.clone(), orbMat);
        orbMesh.position.copy(adjCenter);
        orbMesh.renderOrder = 4;
        adjacentGroup.add(orbMesh);

        const orbHitMesh = new THREE.Mesh(adjOrbHitGeo.clone(), invisibleHitMat);
        orbHitMesh.position.copy(adjCenter);
        orbHitMesh.userData = { adjacentOption: opt };
        adjacentGroup.add(orbHitMesh);
        adjacentHitMeshes.push(orbHitMesh);

        adjacentVisualsById.set(opt.cell.id, {
          faceMat: ghostFaceMat,
          edgeMat: ghostEdgeMat,
          orbMat,
          cellType: opt.cell.type,
        });
      }

      // 3. FADING TRAIL OF LAST 6 VISITED CELLS + CENTROID TRAJECTORY LINE
      const maxTrail = Math.min(6, curTrail.length);
      const trajectoryPoints: THREE.Vector3[] = [];

      for (let t = 0; t < maxTrail; t++) {
        // curTrail[0] is most recent previous cell, curTrail[maxTrail - 1] is oldest
        const trailCell = curTrail[t];
        const ageRatio = 1 - t / 6; // 1.0 down to 0.167
        const tIsTet = trailCell.type === 'tetrahedron';

        const trailFaceGeo = buildCellFaceGeometry(trailCell);
        const trailFaceMat = new THREE.MeshBasicMaterial({
          color: tIsTet ? 0x06b6d4 : 0xd946ef,
          transparent: true,
          opacity: 0.095 * ageRatio,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const trailFace = new THREE.Mesh(trailFaceGeo, trailFaceMat);
        trailFace.renderOrder = 1;
        trailGroup.add(trailFace);

        const trailEdgeGeo = buildCellEdgeLineGeometry(trailCell);
        const trailEdgeMat = new THREE.LineBasicMaterial({
          color: tIsTet ? 0x22d3ee : 0xf59e0b,
          transparent: true,
          opacity: 0.42 * ageRatio,
        });
        trailGroup.add(new THREE.LineSegments(trailEdgeGeo, trailEdgeMat));
      }

      // Centroid voice-leading ribbon from oldest trail cell -> ... -> current cell
      for (let t = maxTrail - 1; t >= 0; t--) {
        trajectoryPoints.push(
          cartesianToScenePos(curTrail[t].centroid, new THREE.Vector3())
        );
      }
      trajectoryPoints.push(
        cartesianToScenePos(curCell.centroid, new THREE.Vector3())
      );

      if (trajectoryPoints.length >= 2) {
        const pathGeo = new THREE.BufferGeometry().setFromPoints(
          trajectoryPoints
        );
        const pathMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.65,
        });
        const pathLine = new THREE.Line(pathGeo, pathMat);
        pathLine.renderOrder = 6;
        trailGroup.add(pathLine);
      }

      // 4. LIVE SOUNDING SONG NOTE BEACONS & HARMONIC TETHERS (for vertices outside the current cell)
      if (songNodeByKey.size > 0) {
        const cellCenterPos = cartesianToScenePos(
          curCell.centroid,
          new THREE.Vector3()
        );
        for (const [nodeKey, sn] of songNodeByKey.entries()) {
          if (activeVertKeys.has(nodeKey)) continue;
          const nodeIdx = curGraph.nodeIndexByKey.get(nodeKey);
          if (nodeIdx === undefined) continue;

          const nodePos = cartesianToScenePos(
            curGraph.cartesianPositions[nodeIdx],
            new THREE.Vector3()
          );

          const isBass = sn.role === 'bass';
          const isMelody = sn.role === 'melody';
          const accentHexNum = isBass
            ? 0xf59e0b
            : isMelody
              ? 0xe879f9
              : 0x22d3ee;
          const accentCss = isBass
            ? '#FBBF24'
            : isMelody
              ? '#E879F9'
              : '#38BDF8';

          // Glowing note orb + outer resonance halo
          const orbMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: accentHexNum,
            emissiveIntensity: 1.55,
            roughness: 0.14,
            metalness: 0.2,
          });
          const orb = new THREE.Mesh(beaconCoreGeo.clone(), orbMat);
          orb.position.copy(nodePos);
          orb.scale.setScalar(isMelody ? 1.15 : 1.0);
          orb.renderOrder = 7;
          songNotesGroup.add(orb);

          const ringMat = new THREE.MeshBasicMaterial({
            color: accentHexNum,
            transparent: true,
            opacity: 0.85,
          });
          const ring = new THREE.Mesh(beaconHaloGeo.clone(), ringMat);
          ring.position.copy(nodePos);
          const dirToCenter = nodePos.clone().sub(cellCenterPos);
          if (dirToCenter.lengthSq() > 0.0001) {
            dirToCenter.normalize();
            ring.quaternion.setFromUnitVectors(
              new THREE.Vector3(0, 0, 1),
              dirToCenter
            );
          }
          ring.renderOrder = 7;
          songNotesGroup.add(ring);

          // Harmonic tether beam linking the sounding note vertex back to the active cell centroid
          const tetherGeo = new THREE.BufferGeometry().setFromPoints([
            cellCenterPos.clone(),
            nodePos.clone(),
          ]);
          const tetherMat = new THREE.LineBasicMaterial({
            color: accentHexNum,
            transparent: true,
            opacity: isMelody ? 0.72 : 0.48,
          });
          const tether = new THREE.Line(tetherGeo, tetherMat);
          tether.renderOrder = 6;
          songNotesGroup.add(tether);

          // Note-name label on the sounding lattice node
          const noteTex = createNoteLabelTexture(
            sn.fullName,
            accentCss,
            false,
            true,
            maxAnisotropy
          );
          const noteSpriteMat = new THREE.SpriteMaterial({
            map: noteTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          });
          const noteSprite = new THREE.Sprite(noteSpriteMat);
          noteSprite.position
            .copy(nodePos)
            .add(new THREE.Vector3(0, 0.3, 0));
          noteSprite.scale.set(0.5, 0.24, 1);
          noteSprite.renderOrder = 11;
          songNotesGroup.add(noteSprite);
        }
      }

      // 5. A* VOICE-LEADING BRIDGE PREVIEW PATH
      if (curBridge.length >= 2) {
        const bridgePts: THREE.Vector3[] = [];
        curBridge.forEach((bCell, bIdx) => {
          const bPos = cartesianToScenePos(
            bCell.centroid,
            new THREE.Vector3()
          );
          bridgePts.push(bPos);

          if (bIdx > 0) {
            const isDestination = bIdx === curBridge.length - 1;
            const bEdgeGeo = buildCellEdgeLineGeometry(bCell);
            const bEdgeMat = new THREE.LineBasicMaterial({
              color: isDestination ? 0x34d399 : 0xa78bfa,
              transparent: true,
              opacity: isDestination ? 0.88 : 0.55,
            });
            const bEdges = new THREE.LineSegments(bEdgeGeo, bEdgeMat);
            bEdges.renderOrder = 3;
            bridgeGroup.add(bEdges);

            const wpMesh = new THREE.Mesh(
              beaconCoreGeo.clone(),
              new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: isDestination ? 0x10b981 : 0x8b5cf6,
                emissiveIntensity: isDestination ? 1.4 : 0.9,
                roughness: 0.2,
                metalness: 0.2,
              })
            );
            wpMesh.position.copy(bPos);
            wpMesh.scale.setScalar(isDestination ? 0.95 : 0.62);
            wpMesh.renderOrder = 7;
            bridgeGroup.add(wpMesh);
          }
        });

        const bridgeLineGeo = new THREE.BufferGeometry().setFromPoints(bridgePts);
        const bridgeLineMat = new THREE.LineBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.9,
        });
        const bridgeLine = new THREE.Line(bridgeLineGeo, bridgeLineMat);
        bridgeLine.renderOrder = 7;
        bridgeGroup.add(bridgeLine);
      }

      requestRender();
    }

    // Pointer interaction: distinguish clean click from OrbitControls drag
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastMoveRaycast = 0;
    let currentHoveredId: string | null = null;

    const getCanvasNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRaycast < 45) return;
      lastMoveRaycast = now;

      if (e.buttons !== 0) return; // Don't raycast while orbiting
      getCanvasNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      const vertexHits = raycaster.intersectObjects(activeVertexHitMeshes, false);
      if (vertexHits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        if (currentHoveredId !== null) {
          currentHoveredId = null;
          updateHoverStyling(null);
          propsRef.current.onHoverAdjacentCell(null);
        }
        return;
      }

      const hits = raycaster.intersectObjects(adjacentHitMeshes, false);

      const hitOpt =
        hits.length > 0
          ? (hits[0].object.userData.adjacentOption as AdjacentCellOption)
          : null;
      const nextId = hitOpt ? hitOpt.cell.id : null;

      if (nextId !== currentHoveredId) {
        currentHoveredId = nextId;
        renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab';
        updateHoverStyling(nextId);
        propsRef.current.onHoverAdjacentCell(hitOpt);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(
        e.clientX - pointerDownX,
        e.clientY - pointerDownY
      );
      const tapThreshold = e.pointerType === 'touch' ? 12 : 6;
      if (moved > tapThreshold) return; // User dragged to orbit

      getCanvasNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      // 1. Check active cell vertex beacons first -> pluck individual note
      const vertexHits = raycaster.intersectObjects(activeVertexHitMeshes, false);
      if (vertexHits.length > 0) {
        const vNote = vertexHits[0].object.userData.vertexNote as
          | VertexNoteInfo
          | undefined;
        if (vNote) {
          propsRef.current.onPluckVertex(vNote);
          return;
        }
      }

      // 2. Otherwise check adjacent ghost cells -> jump to neighboring cell
      const hits = raycaster.intersectObjects(adjacentHitMeshes, false);
      if (hits.length > 0) {
        const hitOpt = hits[0].object.userData
          .adjacentOption as AdjacentCellOption | undefined;
        if (hitOpt) {
          // Trigger distinct physical vibration synchronously inside the 3D pointer gesture
          triggerCellJumpHaptic(hitOpt.cell.type, propsRef.current.hapticsEnabled);
          currentHoveredId = null;
          renderer.domElement.style.cursor = 'grab';
          propsRef.current.onHoverAdjacentCell(null);
          propsRef.current.onSelectAdjacentCell(hitOpt.cell, '3d-click');
        }
      }
    };

    const onPointerLeave = () => {
      if (currentHoveredId !== null) {
        currentHoveredId = null;
        renderer.domElement.style.cursor = 'grab';
        updateHoverStyling(null);
        propsRef.current.onHoverAdjacentCell(null);
      }
    };

    const onDoubleClick = () => {
      sceneApiRef.current?.focusActiveCell();
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL rendering context paused. Restoring...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      rebuildDynamicGroups();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    // Resize & orientation observer (handles iOS/Android orientation changes & desktop window resizing)
    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => onResize())
        : null;
    resizeObserver?.observe(container);

    const focusActiveCell = () => {
      const curCenter = cartesianToScenePos(
        propsRef.current.currentCell.centroid,
        new THREE.Vector3()
      );
      const offset = camera.position.clone().sub(controls.target);
      const curDist = offset.length();
      if (curDist < 0.1) {
        offset.set(3.6, 3.0, 6.2);
      } else {
        const clamped = Math.max(4.4, Math.min(13.5, curDist));
        offset.setLength(clamped);
      }
      cameraTargetGoal.copy(curCenter);
      cameraPosGoal.copy(curCenter).add(offset);
      cameraResetActive = false;
      cameraGoalActive = true;
      requestRender();
    };

    const zoomBy = (factor: number) => {
      const offset = camera.position.clone().sub(controls.target);
      const curDist = Math.max(0.5, offset.length());
      const nextDist = Math.max(
        controls.minDistance,
        Math.min(controls.maxDistance, curDist * factor)
      );
      offset.setLength(nextDist);
      cameraTargetGoal.copy(controls.target);
      cameraPosGoal.copy(controls.target).add(offset);
      cameraResetActive = false;
      cameraGoalActive = true;
      requestRender();
    };

    sceneApiRef.current = {
      rebuildLatticeBackdrop,
      rebuildDynamicGroups,
      updateHoverStyling,
      triggerPulse: () => {
        pulseAmount = 1.0;
        requestRender();
      },
      resetCamera: () => {
        cameraGoalActive = false;
        cameraResetActive = true;
        requestRender();
      },
      focusActiveCell,
      setAutoRotate: (enabled: boolean) => {
        controls.autoRotate = enabled;
        requestRender();
      },
      zoomBy,
      requestRender,
    };

    rebuildLatticeBackdrop();
    rebuildDynamicGroups();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      sceneApiRef.current = null;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);

      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      resizeObserver?.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();

      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      disposeGroupChildren(latticeBackdropGroup);
      disposeGroupChildren(axisGuidesGroup);
      disposeGroupChildren(activeCellGroup);
      disposeGroupChildren(adjacentGroup);
      disposeGroupChildren(trailGroup);
      disposeGroupChildren(bridgeGroup);
      disposeGroupChildren(songNotesGroup);

      latticeEdgesMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      strutGeo.dispose();
      beaconCoreGeo.dispose();
      beaconHitGeo.dispose();
      adjOrbGeo.dispose();
      adjOrbHitGeo.dispose();
      invisibleHitMat.dispose();
      beaconCollarGeo.dispose();
      beaconHaloGeo.dispose();
      stageTexture.dispose();
      stageMesh.geometry.dispose();
      (stageMesh.material as THREE.Material).dispose();
      envRT.dispose();

      onCanvasReadyRef.current?.(null);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild static lattice nodes/edges & axis guides when lattice span, scale overlay, mode, or axis guides update
  useEffect(() => {
    sceneApiRef.current?.rebuildLatticeBackdrop();
    sceneApiRef.current?.rebuildDynamicGroups();
  }, [graph, showAxisGuides, scaleHighlightPcs, mode, transposeSemitones]);

  // Sync dynamic cell/trail/bridge/MIDI/song note geometry whenever harmonic state updates
  useEffect(() => {
    sceneApiRef.current?.rebuildDynamicGroups();
  }, [
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    activeSongNodes,
    mode,
    transposeSemitones,
  ]);

  // Smoothly track active polyhedral cell when Follow Cell is active
  useEffect(() => {
    if (followActiveCell) {
      sceneApiRef.current?.focusActiveCell();
    }
  }, [currentCell.id, followActiveCell]);

  // Sync auto-rotate camera toggle
  useEffect(() => {
    sceneApiRef.current?.setAutoRotate(autoRotateCamera);
  }, [autoRotateCamera]);

  // Sync hover highlight when triggered externally (e.g., hovering neighbor button in dock)
  useEffect(() => {
    sceneApiRef.current?.updateHoverStyling(hoveredAdjacentId);
  }, [hoveredAdjacentId]);

  // Trigger subtle physical resonance pulse on chord step
  useEffect(() => {
    if (pulseSignal > 0) {
      sceneApiRef.current?.triggerPulse();
    }
  }, [pulseSignal]);

  // Smooth camera reset
  useEffect(() => {
    if (resetCameraSignal > 0) {
      sceneApiRef.current?.resetCamera();
    }
  }, [resetCameraSignal]);

  // Explicit Focus Active Cell signal
  useEffect(() => {
    if (focusCellSignal > 0) {
      sceneApiRef.current?.focusActiveCell();
    }
  }, [focusCellSignal]);

  // Explicit Zoom +/- signal
  useEffect(() => {
    if (zoomDeltaSignal && zoomDeltaSignal.seq > 0) {
      sceneApiRef.current?.zoomBy(zoomDeltaSignal.factor);
    }
  }, [zoomDeltaSignal]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07090F]">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive 3D HCP Harmonic Lattice Viewport"
      />
      <div
        data-testid="viewport-watermark"
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-[max(0.5rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-[5] font-mono text-[10px] tracking-wide text-slate-400/55"
      >
        {WATERMARK_DISPLAY_TEXT}
      </div>
      {webglError && (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-[#07090F]/95 text-slate-300 text-sm px-6 text-center"
        >
          <p>{webglError}</p>
        </div>
      )}
    </div>
  );
}
