import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { Dictionary } from '../i18n';
import {
  BUILD_PLATE_MM,
  FILAMENT_COLORS,
  ModelGeometryMetrics,
  PRINT_MATERIALS,
  PrintMaterialId,
  PrintMaterialSpec,
  UNIT_MULTIPLIERS,
  UnitScale,
} from '../utils/printModelUtils';

type CameraPreset = 'iso' | 'top' | 'front' | 'side';

interface PrintViewport3DProps {
  modelGroup: THREE.Group | null;
  fileName: string;
  metrics: ModelGeometryMetrics | null;
  materialId: PrintMaterialId;
  materialSpec?: PrintMaterialSpec;
  colorId: string;
  colorHex?: string;
  unitScale: UnitScale;
  scalePct: number;
  rotationDeg: { x: number; y: number; z: number };
  isDarkTheme: boolean;
  isLoading: boolean;
  t: Dictionary;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBuildPlateTexture(isDark: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Textured PEI sheet base
    ctx.fillStyle = isDark ? '#1A1D22' : '#DCDAD3';
    ctx.fillRect(0, 0, size, size);

    // Subtle PEI grain
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.015)';
    for (let i = 0; i < 2400; i++) {
      const gx = (i * 73) % size;
      const gy = (i * 137) % size;
      ctx.fillRect(gx, gy, 2, 2);
    }

    const mmPerCellMinor = 16;
    const mmPerCellMajor = 64;
    const pxPerMm = size / BUILD_PLATE_MM;

    // Minor 16mm grid
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(17,18,20,0.07)';
    ctx.lineWidth = 1;
    for (let mm = 0; mm <= BUILD_PLATE_MM; mm += mmPerCellMinor) {
      const pos = mm * pxPerMm;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Major 64mm grid
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(17,18,20,0.15)';
    ctx.lineWidth = 1.5;
    for (let mm = 0; mm <= BUILD_PLATE_MM; mm += mmPerCellMajor) {
      const pos = mm * pxPerMm;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Origin crosshairs
    const mid = size / 2;
    ctx.strokeStyle = 'rgba(217, 78, 31, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mid - 28, mid);
    ctx.lineTo(mid + 28, mid);
    ctx.moveTo(mid, mid - 28);
    ctx.lineTo(mid, mid + 28);
    ctx.stroke();

    // Outer plate border
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(17,18,20,0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    // Subtle engraved spec label
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.42)' : 'rgba(17,18,20,0.45)';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText('FPV WEBSHOP PEI · 256 × 256 MM', 28, size - 28);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable math objects outside animation/render paths
const _targetCamPos = new THREE.Vector3();
const _targetCtrlPos = new THREE.Vector3();
const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _size = new THREE.Vector3();

export const PrintViewport3D: React.FC<PrintViewport3DProps> = ({
  modelGroup,
  fileName,
  metrics,
  materialId,
  materialSpec,
  colorId,
  colorHex,
  unitScale,
  scalePct,
  rotationDeg,
  isDarkTheme,
  isLoading,
  t,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const latestTransformRef = useRef({ unitScale, scalePct, rotationDeg });
  latestTransformRef.current = { unitScale, scalePct, rotationDeg };

  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    modelWrapper: THREE.Group;
    orientationPivot: THREE.Group | null;
    modelMaterial: THREE.MeshPhysicalMaterial;
    buildPlateMesh: THREE.Mesh;
    buildVolumeOutline: THREE.LineSegments;
    contactShadow: THREE.Mesh;
    plateTextureLight: THREE.CanvasTexture;
    plateTextureDark: THREE.CanvasTexture;
    requestRender: () => void;
    transitionTo: (preset: CameraPreset) => void;
    fitCameraToModel: (immediate?: boolean) => void;
  } | null>(null);

  // One-time WebGL scene mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = isDarkTheme ? 0x131519 : 0xe8e7e1;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.0012);

    // Procedural Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000);
    camera.position.set(170, 145, 195);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 20;
    controls.maxDistance = 900;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(0, 22, 0);

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x2a2c30, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.85);
    keyLight.position.set(160, 260, 150);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 20;
    keyLight.shadow.camera.far = 750;
    const d = 180;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
    rimLight.position.set(-180, 140, -170);
    scene.add(rimLight);

    // Build Plate & Contact Shadow
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const plateTextureLight = createBuildPlateTexture(false, maxAniso);
    const plateTextureDark = createBuildPlateTexture(true, maxAniso);

    const plateGeo = new THREE.PlaneGeometry(BUILD_PLATE_MM, BUILD_PLATE_MM);
    plateGeo.rotateX(-Math.PI / 2);
    const plateMat = new THREE.MeshStandardMaterial({
      map: isDarkTheme ? plateTextureDark : plateTextureLight,
      roughness: 0.75,
      metalness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const buildPlateMesh = new THREE.Mesh(plateGeo, plateMat);
    buildPlateMesh.receiveShadow = true;
    buildPlateMesh.position.y = -0.05;
    scene.add(buildPlateMesh);

    // Build Volume Reference Box (256 x 256 x 256 mm)
    const boxEdges = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(BUILD_PLATE_MM, BUILD_PLATE_MM, BUILD_PLATE_MM)
    );
    const outlineMat = new THREE.LineBasicMaterial({
      color: isDarkTheme ? 0x4b5563 : 0x9ca3af,
      transparent: true,
      opacity: 0.3,
    });
    const buildVolumeOutline = new THREE.LineSegments(boxEdges, outlineMat);
    buildVolumeOutline.position.y = BUILD_PLATE_MM / 2;
    scene.add(buildVolumeOutline);

    // Soft Contact Grounding Shadow
    const contactShadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(100, 100);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.y = 0.02;
    contactShadow.visible = false;
    scene.add(contactShadow);

    // Model wrapper & shared PBR Filament Material
    const modelWrapper = new THREE.Group();
    scene.add(modelWrapper);

    const modelMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1f2227,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      side: THREE.DoubleSide,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let animatingCamera = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (animatingCamera) {
          const lambda = 10;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            _targetCamPos.x,
            lambda,
            delta
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            _targetCamPos.y,
            lambda,
            delta
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            _targetCamPos.z,
            lambda,
            delta
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            _targetCtrlPos.x,
            lambda,
            delta
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            _targetCtrlPos.y,
            lambda,
            delta
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            _targetCtrlPos.z,
            lambda,
            delta
          );

          const distPos = camera.position.distanceTo(_targetCamPos);
          const distCtrl = controls.target.distanceTo(_targetCtrlPos);
          if (distPos < 0.25 && distCtrl < 0.25) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetCtrlPos);
            animatingCamera = false;
          } else {
            renderDirty = true;
          }
        }

        const stillMoving = controls.update();
        if (stillMoving && controls.enableDamping) {
          renderDirty = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function fitCameraToModel(immediate = false) {
      if (modelWrapper.children.length === 0) {
        _targetCtrlPos.set(0, 20, 0);
        _targetCamPos.set(170, 145, 195);
      } else {
        _box.setFromObject(modelWrapper);
        _box.getCenter(_center);
        _box.getSize(_size);
        const maxDim = Math.max(_size.x, _size.y, _size.z, 28);
        const dist = maxDim * 2.15;
        _targetCtrlPos.copy(_center);
        _targetCamPos.set(
          _center.x + dist * 0.72,
          _center.y + dist * 0.56,
          _center.z + dist * 0.82
        );
      }

      if (immediate || isSoftwareGl) {
        animatingCamera = false;
        camera.position.copy(_targetCamPos);
        controls.target.copy(_targetCtrlPos);
        controls.update();
        requestRender();
      } else {
        animatingCamera = true;
        requestRender();
      }
    }

    function transitionTo(preset: CameraPreset) {
      let centerY = 20;
      let dist = 220;
      if (modelWrapper.children.length > 0) {
        _box.setFromObject(modelWrapper);
        _box.getCenter(_center);
        _box.getSize(_size);
        centerY = _center.y;
        const maxDim = Math.max(_size.x, _size.y, _size.z, 28);
        dist = maxDim * 2.15;
      } else {
        _center.set(0, 20, 0);
      }

      _targetCtrlPos.set(_center.x, centerY, _center.z);
      if (preset === 'iso') {
        _targetCamPos.set(
          _center.x + dist * 0.72,
          centerY + dist * 0.56,
          _center.z + dist * 0.82
        );
      } else if (preset === 'top') {
        _targetCamPos.set(_center.x, centerY + dist * 1.15, _center.z + 0.01);
      } else if (preset === 'front') {
        _targetCamPos.set(_center.x, centerY + dist * 0.15, _center.z + dist * 1.05);
      } else {
        _targetCamPos.set(_center.x + dist * 1.05, centerY + dist * 0.15, _center.z);
      }

      if (isSoftwareGl) {
        animatingCamera = false;
        camera.position.copy(_targetCamPos);
        controls.target.copy(_targetCtrlPos);
        controls.update();
        requestRender();
      } else {
        animatingCamera = true;
        requestRender();
      }
    }

    const onControlStart = () => {
      animatingCamera = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 320);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    engineRef.current = {
      scene,
      camera,
      renderer,
      controls,
      modelWrapper,
      orientationPivot: null,
      modelMaterial,
      buildPlateMesh,
      buildVolumeOutline,
      contactShadow,
      plateTextureLight,
      plateTextureDark,
      requestRender,
      transitionTo,
      fitCameraToModel,
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      plateGeo.dispose();
      plateMat.dispose();
      plateTextureLight.dispose();
      plateTextureDark.dispose();
      boxEdges.dispose();
      outlineMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      contactShadowTex.dispose();
      modelMaterial.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme colors without recreating WebGL scene
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const bgHex = isDarkTheme ? 0x131519 : 0xe8e7e1;
    engine.scene.background = new THREE.Color(bgHex);
    engine.scene.fog = new THREE.FogExp2(bgHex, 0.0012);

    const plateMat = engine.buildPlateMesh.material as THREE.MeshStandardMaterial;
    plateMat.map = isDarkTheme ? engine.plateTextureDark : engine.plateTextureLight;
    plateMat.needsUpdate = true;

    const outlineMat = engine.buildVolumeOutline.material as THREE.LineBasicMaterial;
    outlineMat.color.setHex(isDarkTheme ? 0x4b5563 : 0x9ca3af);
    engine.requestRender();
  }, [isDarkTheme]);

  // Sync grid visibility
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.buildPlateMesh.visible = showGrid;
    engine.buildVolumeOutline.visible = showGrid;
    engine.requestRender();
  }, [showGrid]);

  // Sync PBR filament material & wireframe mode
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const matSpec =
      materialSpec ?? PRINT_MATERIALS.find((m) => m.id === materialId) ?? PRINT_MATERIALS[0];
    const resolvedHex =
      colorHex ??
      (FILAMENT_COLORS.find((c) => c.id === colorId) ?? FILAMENT_COLORS[0]).hex;

    engine.modelMaterial.color.set(resolvedHex);
    engine.modelMaterial.roughness = matSpec.roughness;
    engine.modelMaterial.metalness = matSpec.metalness;
    engine.modelMaterial.clearcoat = matSpec.clearcoat;
    engine.modelMaterial.wireframe = wireframe;
    engine.modelMaterial.needsUpdate = true;
    engine.requestRender();
  }, [materialId, materialSpec, colorId, colorHex, wireframe]);

  // Helper to apply orientation + scale and re-ground flush on build plate without recreating meshes
  const applyTransformInPlace = (
    uScale: UnitScale,
    sPct: number,
    rotDeg: { x: number; y: number; z: number }
  ) => {
    const engine = engineRef.current;
    if (!engine || !engine.orientationPivot) return;
    const pivot = engine.orientationPivot;

    pivot.rotation.set(
      THREE.MathUtils.degToRad(rotDeg.x),
      THREE.MathUtils.degToRad(rotDeg.y),
      THREE.MathUtils.degToRad(rotDeg.z)
    );

    const scaleFactor = UNIT_MULTIPLIERS[uScale] * (sPct / 100);
    pivot.scale.setScalar(scaleFactor);
    pivot.position.set(0, 0, 0);
    pivot.updateMatrixWorld(true);

    _box.setFromObject(pivot);
    _box.getCenter(_center);
    _box.getSize(_size);
    pivot.position.set(-_center.x, -_box.min.y, -_center.z);

    const footprint = Math.max(_size.x, _size.z, 24) * 1.45;
    engine.contactShadow.scale.set(footprint / 100, 1, footprint / 100);
    engine.contactShadow.visible = true;
  };

  // Sync loaded model geometry once per upload/sample load and fit camera
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    while (engine.modelWrapper.children.length > 0) {
      const child = engine.modelWrapper.children[0];
      engine.modelWrapper.remove(child);
    }
    engine.orientationPivot = null;

    if (!modelGroup) {
      engine.contactShadow.visible = false;
      engine.fitCameraToModel(true);
      return;
    }

    const clone = modelGroup.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = engine.modelMaterial;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    const orientationPivot = new THREE.Group();
    clone.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(clone);
    const rawCenter = rawBox.getCenter(new THREE.Vector3());
    clone.position.sub(rawCenter);
    orientationPivot.add(clone);

    engine.modelWrapper.add(orientationPivot);
    engine.orientationPivot = orientationPivot;

    const { unitScale: uScale, scalePct: sPct, rotationDeg: rotDeg } = latestTransformRef.current;
    applyTransformInPlace(uScale, sPct, rotDeg);
    engine.fitCameraToModel(false);
  }, [modelGroup]);

  // Live 60fps orientation (Tilt/Roll) & scale updates without resetting user camera
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !engine.orientationPivot) return;
    applyTransformInPlace(unitScale, scalePct, rotationDeg);
    engine.requestRender();
  }, [unitScale, scalePct, rotationDeg]);

  return (
    <div className="relative w-full h-[460px] lg:h-[610px] rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] overflow-hidden bg-[#E8E7E1] dark:bg-[#131519] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-Left Minimal Spec Readout (Unboxed clean typography, no pills or pulsing dots) */}
      {modelGroup && metrics && (
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
          <div className="bg-[#FFFFFF]/92 dark:bg-[#181A1D]/92 border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg px-3.5 py-2.5 shadow-sm max-w-full">
            <div className="font-mono text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] truncate max-w-[280px] sm:max-w-[380px]">
              {fileName}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
              <span>
                {metrics.sizeMm.x} × {metrics.sizeMm.y} × {metrics.sizeMm.z} mm
              </span>
              <span aria-hidden="true">·</span>
              <span>{metrics.volumeCm3} cm³</span>
              <span aria-hidden="true">·</span>
              <span>{metrics.triangleCount.toLocaleString()} tris</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium">
              {metrics.fitsBuildPlate ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                  <span className="text-[#15803D] dark:text-[#4ADE80]">
                    {t.print3d.buildPlateFit}
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                  <span className="text-[#B45309] dark:text-[#FBBF24]">
                    {t.print3d.buildPlateOversize}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty Viewport Overlay */}
      {!modelGroup && !isLoading && !webglUnavailable && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="bg-[#FFFFFF]/95 dark:bg-[#181A1D]/95 border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 max-w-sm text-center shadow-sm">
            <Box className="w-8 h-8 mx-auto text-[#D94E1F]" />
            <h3 className="mt-3 text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
              {t.print3d.emptyViewportTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
              {t.print3d.emptyViewportBody}
            </p>
          </div>
        </div>
      )}

      {/* Parsing Spinner Overlay */}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#111214]/25">
          <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg px-4 py-3 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] shadow-sm">
            {t.print3d.loadingModel}
          </div>
        </div>
      )}

      {/* WebGL Unavailable Graceful Fallback */}
      {webglUnavailable && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-[#ECECE8] dark:bg-[#181A1D]">
          <div className="max-w-md text-center space-y-2">
            <Box className="w-8 h-8 mx-auto text-[#4B4E54] dark:text-[#A4A8B0]" />
            <p className="text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
              {t.print3d.viewer.webglFallback}
            </p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      {!webglUnavailable && (
        <div
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[780px] flex flex-col items-center transition-transform duration-200 ${
            hudCollapsed ? 'translate-y-[calc(100%-28px)]' : 'translate-y-0'
          }`}
        >
          <button
            type="button"
            onClick={() => setHudCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#181A1D] text-[#E5E5E0] border border-b-0 border-[#2B2F36] text-[11px] font-medium hover:text-[#FFFFFF] cursor-pointer whitespace-nowrap shrink-0"
          >
            {hudCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{t.print3d.viewer.showHud}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>{t.print3d.viewer.hideHud}</span>
              </>
            )}
          </button>

          <div className="w-full bg-[#181A1D]/95 border border-[#2B2F36] rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg">
            {/* Camera Presets */}
            <div className="flex items-center gap-1">
              {(['iso', 'top', 'front', 'side'] as CameraPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => engineRef.current?.transitionTo(preset)}
                  className="px-2.5 py-1 text-[11px] font-medium text-[#E5E5E0] hover:text-[#FFFFFF] hover:bg-[#262930] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.print3d.viewer[preset]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => engineRef.current?.fitCameraToModel(false)}
                className="px-2.5 py-1 text-[11px] font-medium text-[#A4A8B0] hover:text-[#FFFFFF] hover:bg-[#262930] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.print3d.viewer.resetView}
              </button>
            </div>

            {/* Render Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setWireframe((w) => !w)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  wireframe
                    ? 'bg-[#D94E1F] text-[#FFFFFF]'
                    : 'text-[#E5E5E0] hover:bg-[#262930]'
                }`}
              >
                {wireframe ? t.print3d.viewer.wireframe : t.print3d.viewer.solid}
              </button>

              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showGrid
                    ? 'bg-[#2A2E35] text-[#FFFFFF]'
                    : 'text-[#A4A8B0] hover:bg-[#262930]'
                }`}
              >
                <Grid3X3 className="w-3 h-3" />
                <span>{t.print3d.viewer.grid}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
