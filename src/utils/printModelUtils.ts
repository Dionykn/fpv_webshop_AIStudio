import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PLYLoader } from 'three/addons/loaders/PLYLoader.js';
import { Locale } from '../types';

export const BUILD_PLATE_MM = 256;

export type UnitScale = 'mm' | 'cm' | 'inch' | 'm';

export const UNIT_MULTIPLIERS: Record<UnitScale, number> = {
  mm: 1,
  cm: 10,
  inch: 25.4,
  m: 1000,
};

export type PrintMaterialId = string;
export type LayerHeightMm = number;
export type InfillPattern = 'gyroid' | 'grid' | 'cubic';
export type SupportMode = 'auto_tree' | 'build_plate' | 'none';

export const INFILL_STEPS: number[] = [
  ...Array.from({ length: 25 }, (_, i) => i + 1), // 1..25 in steps of 1
  ...Array.from({ length: 15 }, (_, i) => 30 + i * 5), // 30..100 in steps of 5
];

export interface PrintMaterialSpec {
  id: PrintMaterialId;
  name: string;
  subtitle: { en: string; nl: string };
  recommended?: boolean;
  pricePerCm3: number;
  densityGcm3: number;
  speedFactor: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  engineeringLeadTime: boolean;
  availableColorIds: string[];
}

export const PRINT_MATERIALS: PrintMaterialSpec[] = [
  {
    id: 'petg',
    name: 'PETG',
    subtitle: {
      en: 'Tough, weather-resistant all-rounder',
      nl: 'Sterk, weerbestendig en veelzijdig',
    },
    recommended: true,
    pricePerCm3: 0.11,
    densityGcm3: 1.27,
    speedFactor: 1.0,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.28,
    engineeringLeadTime: false,
    availableColorIds: ['charcoal', 'signal_orange', 'slate_gray', 'chalk_white', 'cobalt_blue'],
  },
  {
    id: 'pla_plus',
    name: 'PLA+',
    subtitle: {
      en: 'Crisp surface finish for jigs & enclosures',
      nl: 'Strakke afwerking voor mallen en behuizingen',
    },
    pricePerCm3: 0.08,
    densityGcm3: 1.24,
    speedFactor: 0.9,
    roughness: 0.44,
    metalness: 0.02,
    clearcoat: 0.15,
    engineeringLeadTime: false,
    availableColorIds: ['charcoal', 'signal_orange', 'slate_gray', 'chalk_white', 'cobalt_blue'],
  },
  {
    id: 'tpu_95a',
    name: 'TPU 95A',
    subtitle: {
      en: 'Flexible elastomer for FPV camera & arm mounts',
      nl: 'Flexibel elastomeer voor FPV mounts & bumpers',
    },
    pricePerCm3: 0.14,
    densityGcm3: 1.21,
    speedFactor: 1.45,
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: 0.06,
    engineeringLeadTime: false,
    availableColorIds: ['charcoal', 'signal_orange', 'cobalt_blue', 'olive_drab'],
  },
];

export interface FilamentColorSpec {
  id: string;
  hex: string;
  label: { en: string; nl: string };
}

export const FILAMENT_COLORS: FilamentColorSpec[] = [
  { id: 'charcoal', hex: '#1F2227', label: { en: 'Matte Charcoal', nl: 'Mat Antraciet' } },
  { id: 'signal_orange', hex: '#D94E1F', label: { en: 'Signal Orange', nl: 'Signaal Oranje' } },
  { id: 'slate_gray', hex: '#6E747E', label: { en: 'Industrial Slate', nl: 'Industrieel Grijs' } },
  { id: 'chalk_white', hex: '#E6E4DD', label: { en: 'Chalk White', nl: 'Krijtwit' } },
  { id: 'olive_drab', hex: '#4C5843', label: { en: 'Tactical Olive', nl: 'Olijfgroen' } },
  { id: 'cobalt_blue', hex: '#2563EB', label: { en: 'Cobalt Blue', nl: 'Kobaltblauw' } },
];

export interface PrintParameters {
  materialId: PrintMaterialId;
  colorId: string;
  layerHeightMm: LayerHeightMm;
  infillPct: number;
  infillPattern: InfillPattern;
  wallLoops: number;
  supports: SupportMode;
  unitScale: UnitScale;
  scalePct: number;
}

export const RECOMMENDED_PRINT_PARAMS: PrintParameters = {
  materialId: 'petg',
  colorId: 'charcoal',
  layerHeightMm: 0.2,
  infillPct: 25,
  infillPattern: 'gyroid',
  wallLoops: 3,
  supports: 'auto_tree',
  unitScale: 'mm',
  scalePct: 100,
};

export interface ModelGeometryMetrics {
  sizeMm: { x: number; y: number; z: number };
  volumeCm3: number;
  surfaceAreaCm2: number;
  triangleCount: number;
  isOpenMesh: boolean;
  fitsBuildPlate: boolean;
  suggestedFitScalePct: number;
}

export interface PrintQuoteResult {
  estimatedMassG: number;
  estimatedPrintMin: number;
  unitPrice: number;
  discountPct: number;
  totalPrice: number;
  leadTimeLabel: string;
}

export type SampleModelId = 'gopro_mount' | 'arm_bumper' | 'cell_cradle';

function ensureMeshNormals(group: THREE.Object3D) {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry && !mesh.geometry.attributes.normal) {
        mesh.geometry.computeVertexNormals();
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

export async function parseUploaded3DFile(file: File): Promise<{
  group: THREE.Group;
  fileName: string;
  format: string;
}> {
  const fileName = file.name;
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';

  const root = new THREE.Group();

  if (ext === 'stl') {
    const buffer = await file.arrayBuffer();
    const loader = new STLLoader();
    const geometry = loader.parse(buffer);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshPhysicalMaterial({ color: 0x1f2227, roughness: 0.36, metalness: 0.04 })
    );
    root.add(mesh);
  } else if (ext === 'obj') {
    const text = await file.text();
    const loader = new OBJLoader();
    const objGroup = loader.parse(text);
    objGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (!mesh.geometry.attributes.normal) {
          mesh.geometry.computeVertexNormals();
        }
      }
    });
    root.add(objGroup);
  } else if (ext === '3mf') {
    const buffer = await file.arrayBuffer();
    const loader = new ThreeMFLoader();
    const modelGroup = loader.parse(buffer);
    root.add(modelGroup);
  } else if (ext === 'glb' || ext === 'gltf') {
    const buffer = await file.arrayBuffer();
    const loader = new GLTFLoader();
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      loader.parse(buffer, '', resolve, reject);
    });
    root.add(gltf.scene);
  } else if (ext === 'ply') {
    const buffer = await file.arrayBuffer();
    const loader = new PLYLoader();
    const geometry = loader.parse(buffer);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshPhysicalMaterial({ color: 0x1f2227, roughness: 0.36, metalness: 0.04 })
    );
    root.add(mesh);
  } else {
    throw new Error(`Unsupported file extension: .${ext}`);
  }

  ensureMeshNormals(root);

  let meshCount = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      if (m.geometry?.attributes?.position?.count > 0) {
        meshCount += 1;
      }
    }
  });

  if (meshCount === 0) {
    throw new Error('No 3D mesh geometry found in file.');
  }

  return {
    group: root,
    fileName,
    format: ext.toUpperCase(),
  };
}

export function createSampleModelGroup(sampleId: SampleModelId): {
  group: THREE.Group;
  fileName: string;
  format: string;
} {
  const root = new THREE.Group();
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0x1f2227,
    roughness: 0.4,
    metalness: 0.04,
  });

  if (sampleId === 'gopro_mount') {
    // 1. Base mounting flange with chamfered bevels
    const baseShape = new THREE.Shape();
    baseShape.moveTo(-22, -18);
    baseShape.lineTo(22, -18);
    baseShape.lineTo(22, 18);
    baseShape.lineTo(-22, 18);
    baseShape.closePath();

    const holeOffsets = [
      [-15, -11],
      [15, -11],
      [15, 11],
      [-15, 11],
    ];
    for (const [hx, hy] of holeOffsets) {
      const hole = new THREE.Path();
      hole.absarc(hx, hy, 2.1, 0, Math.PI * 2, true);
      baseShape.holes.push(hole);
    }

    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 4,
      bevelEnabled: true,
      bevelThickness: 0.8,
      bevelSize: 0.8,
      bevelSegments: 2,
    });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    root.add(baseMesh);

    // 2. Angled camera cradle housing (25 deg tilt)
    const cageGroup = new THREE.Group();
    cageGroup.position.set(0, 22, 0);
    cageGroup.rotation.x = THREE.MathUtils.degToRad(-25);

    const cageShape = new THREE.Shape();
    cageShape.moveTo(-25, -18);
    cageShape.lineTo(25, -18);
    cageShape.lineTo(25, 18);
    cageShape.lineTo(-25, 18);
    cageShape.closePath();

    const innerCut = new THREE.Path();
    innerCut.moveTo(-20, -13);
    innerCut.lineTo(20, -13);
    innerCut.lineTo(20, 13);
    innerCut.lineTo(-20, 13);
    innerCut.closePath();
    cageShape.holes.push(innerCut);

    const cageGeo = new THREE.ExtrudeGeometry(cageShape, {
      depth: 26,
      bevelEnabled: true,
      bevelThickness: 1.0,
      bevelSize: 1.0,
      bevelSegments: 2,
    });
    cageGeo.translate(0, 0, -13);
    const cageMesh = new THREE.Mesh(cageGeo, baseMat);
    cageGroup.add(cageMesh);

    // 3. Top ND filter lip & retention ribs
    const lipGeo = new THREE.BoxGeometry(44, 3.2, 6);
    const lipTop = new THREE.Mesh(lipGeo, baseMat);
    lipTop.position.set(0, 16.5, 13);
    cageGroup.add(lipTop);

    // 4. Side support gussets connecting base to angled cage
    const gussetGeo = new THREE.BoxGeometry(5, 22, 16);
    const leftGusset = new THREE.Mesh(gussetGeo, baseMat);
    leftGusset.position.set(-19, 10, 0);
    const rightGusset = new THREE.Mesh(gussetGeo, baseMat);
    rightGusset.position.set(19, 10, 0);
    root.add(leftGusset, rightGusset);

    root.add(cageGroup);
    ensureMeshNormals(root);
    return {
      group: root,
      fileName: 'gopro_fpv_mount_25deg.stl',
      format: 'STL',
    };
  }

  if (sampleId === 'arm_bumper') {
    // 1. Protective motor ring guard
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, 18, 0, Math.PI * 2, false);
    const innerHole = new THREE.Path();
    innerHole.absarc(0, 0, 12.5, 0, Math.PI * 2, true);
    ringShape.holes.push(innerHole);

    const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
      depth: 10,
      bevelEnabled: true,
      bevelThickness: 1.0,
      bevelSize: 0.9,
      bevelSegments: 2,
    });
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, baseMat);
    ringMesh.position.set(0, 3, -10);
    root.add(ringMesh);

    // 2. Arm saddle sleeve
    const saddleGeo = new THREE.BoxGeometry(16, 11, 24);
    const saddleMesh = new THREE.Mesh(saddleGeo, baseMat);
    saddleMesh.position.set(0, 6.5, 11);
    root.add(saddleMesh);

    // 3. Lower landing skid foot
    const skidGeo = new THREE.BoxGeometry(18, 4.5, 38);
    const skidMesh = new THREE.Mesh(skidGeo, baseMat);
    skidMesh.position.set(0, 2.25, 2);
    root.add(skidMesh);

    // 4. Side chamfer ribs
    const ribGeo = new THREE.BoxGeometry(3.2, 8, 18);
    const ribL = new THREE.Mesh(ribGeo, baseMat);
    ribL.position.set(-8.5, 6.5, 10);
    const ribR = new THREE.Mesh(ribGeo, baseMat);
    ribR.position.set(8.5, 6.5, 10);
    root.add(ribL, ribR);

    ensureMeshNormals(root);
    return {
      group: root,
      fileName: 'arm_skid_bumper_5in.stl',
      format: 'STL',
    };
  }

  // sampleId === 'cell_cradle': 21700 4S Cell Spacer Cradle
  const cradleShape = new THREE.Shape();
  cradleShape.moveTo(-44, 0);
  cradleShape.lineTo(44, 0);
  cradleShape.lineTo(44, 16);
  // Scalloped double 21700 arc profile
  cradleShape.absarc(22, 22, 11.2, -0.35, Math.PI + 0.35, true);
  cradleShape.absarc(-22, 22, 11.2, -0.35, Math.PI + 0.35, true);
  cradleShape.lineTo(-44, 16);
  cradleShape.closePath();

  const cradleGeo = new THREE.ExtrudeGeometry(cradleShape, {
    depth: 42,
    bevelEnabled: true,
    bevelThickness: 0.9,
    bevelSize: 0.9,
    bevelSegments: 2,
  });
  cradleGeo.translate(0, 0, -21);
  const cradleMesh = new THREE.Mesh(cradleGeo, baseMat);
  root.add(cradleMesh);

  // Zip-tie retention rails
  const railGeo = new THREE.BoxGeometry(88, 3.5, 6);
  const railFront = new THREE.Mesh(railGeo, baseMat);
  railFront.position.set(0, 1.75, 22);
  const railBack = new THREE.Mesh(railGeo, baseMat);
  railBack.position.set(0, 1.75, -22);
  root.add(railFront, railBack);

  ensureMeshNormals(root);
  return {
    group: root,
    fileName: '21700_4s_cell_cradle.stl',
    format: 'STL',
  };
}

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _ab = new THREE.Vector3();
const _ac = new THREE.Vector3();
const _cross = new THREE.Vector3();
const _rotEuler = new THREE.Euler();
const _rotMatrix = new THREE.Matrix4();

export function analyzeModelGeometry(
  group: THREE.Group,
  unitScale: UnitScale,
  scalePct: number,
  rotationDeg: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }
): ModelGeometryMetrics {
  const multiplier = UNIT_MULTIPLIERS[unitScale] * (scalePct / 100);

  group.updateMatrixWorld(true);
  const rootInverse = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();
  _rotEuler.set(
    THREE.MathUtils.degToRad(rotationDeg.x),
    THREE.MathUtils.degToRad(rotationDeg.y),
    THREE.MathUtils.degToRad(rotationDeg.z)
  );
  _rotMatrix.makeRotationFromEuler(_rotEuler);

  const box = new THREE.Box3();
  let hasBounds = false;
  let triangleCount = 0;
  let signedVolumeMm3 = 0;
  let surfaceAreaMm2 = 0;

  group.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const geom = mesh.geometry;
    const pos = geom?.attributes?.position;
    if (!pos) return;

    relMatrix.multiplyMatrices(rootInverse, mesh.matrixWorld);
    relMatrix.premultiply(_rotMatrix);
    const index = geom.index;
    const triTotal = index ? index.count / 3 : pos.count / 3;
    triangleCount += Math.floor(triTotal);

    for (let i = 0; i < triTotal; i++) {
      const i0 = index ? index.getX(i * 3) : i * 3;
      const i1 = index ? index.getX(i * 3 + 1) : i * 3 + 1;
      const i2 = index ? index.getX(i * 3 + 2) : i * 3 + 2;

      _vA.fromBufferAttribute(pos, i0).applyMatrix4(relMatrix).multiplyScalar(multiplier);
      _vB.fromBufferAttribute(pos, i1).applyMatrix4(relMatrix).multiplyScalar(multiplier);
      _vC.fromBufferAttribute(pos, i2).applyMatrix4(relMatrix).multiplyScalar(multiplier);

      if (!hasBounds) {
        box.set(_vA, _vA);
        hasBounds = true;
      } else {
        box.expandByPoint(_vA);
      }
      box.expandByPoint(_vB);
      box.expandByPoint(_vC);

      _ab.subVectors(_vB, _vA);
      _ac.subVectors(_vC, _vA);
      _cross.crossVectors(_ab, _ac);
      surfaceAreaMm2 += 0.5 * _cross.length();

      // Signed tetrahedron volume relative to origin
      _cross.crossVectors(_vB, _vC);
      signedVolumeMm3 += _vA.dot(_cross) / 6;
    }
  });

  const size = new THREE.Vector3();
  if (hasBounds) {
    box.getSize(size);
  }

  const absVolumeCm3 = Math.abs(signedVolumeMm3) / 1000;
  const surfaceAreaCm2 = surfaceAreaMm2 / 100;
  const boundingBoxCm3 = (size.x * size.y * size.z) / 1000;

  // Fallback for open / non-watertight shells
  const isOpenMesh = absVolumeCm3 < 0.02 && boundingBoxCm3 > 0.05;
  const volumeCm3 = isOpenMesh ? Math.max(0.5, boundingBoxCm3 * 0.35) : Math.max(0.2, absVolumeCm3);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const fitsBuildPlate =
    size.x <= BUILD_PLATE_MM && size.y <= BUILD_PLATE_MM && size.z <= BUILD_PLATE_MM;

  const baseScaleFactor = scalePct / 100;
  const rawMaxDim = maxDim / Math.max(baseScaleFactor, 0.01);
  const suggestedFitScalePct = Math.max(
    1,
    Math.min(1000, Math.floor((BUILD_PLATE_MM / rawMaxDim) * 96))
  );

  return {
    sizeMm: {
      x: Math.round(size.x * 10) / 10,
      y: Math.round(size.y * 10) / 10,
      z: Math.round(size.z * 10) / 10,
    },
    volumeCm3: Math.round(volumeCm3 * 100) / 100,
    surfaceAreaCm2: Math.round(surfaceAreaCm2 * 10) / 10,
    triangleCount,
    isOpenMesh,
    fitsBuildPlate,
    suggestedFitScalePct,
  };
}

export function calculatePrintQuote(
  metrics: ModelGeometryMetrics,
  params: PrintParameters,
  quantity: number,
  locale: Locale,
  materialSpec?: PrintMaterialSpec
): PrintQuoteResult {
  const mat =
    materialSpec ??
    PRINT_MATERIALS.find((m) => m.id === params.materialId) ??
    PRINT_MATERIALS[0];

  // Shell volume estimation: surface area * wall thickness (walls * 0.42 mm nozzle line)
  const wallThicknessCm = (params.wallLoops * 0.42) / 10;
  const shellVolCm3 = Math.min(metrics.volumeCm3, metrics.surfaceAreaCm2 * wallThicknessCm * 0.68);
  const interiorVolCm3 = Math.max(0, metrics.volumeCm3 - shellVolCm3);
  const infillFactor = params.infillPct / 100;
  const supportOverhead =
    params.supports === 'auto_tree' ? 1.12 : params.supports === 'build_plate' ? 1.07 : 1.0;

  const effectiveMaterialCm3 = (shellVolCm3 + interiorVolCm3 * infillFactor) * supportOverhead;
  const estimatedMassG = Math.max(1, Math.round(effectiveMaterialCm3 * mat.densityGcm3 * 10) / 10);

  // Print time estimation (minutes)
  const layerFactor = 0.2 / params.layerHeightMm;
  const baseVolumetricRateCm3PerMin = 0.36; // ~6 mm³/s realistic average incl. travel/retractions
  const rawPrintMin =
    10 + (effectiveMaterialCm3 / baseVolumetricRateCm3PerMin) * layerFactor * mat.speedFactor;
  const estimatedPrintMin = Math.max(15, Math.round(rawPrintMin));

  // Pricing: prep fee + material + machine time
  const setupFee = 4.5;
  const materialCost = effectiveMaterialCm3 * mat.pricePerCm3;
  const machineTimeCost = (estimatedPrintMin / 60) * 2.4;
  const rawUnitPrice = Math.max(6.5, setupFee + materialCost + machineTimeCost);

  let discountPct = 0;
  if (quantity >= 25) discountPct = 22;
  else if (quantity >= 10) discountPct = 15;
  else if (quantity >= 5) discountPct = 8;

  const unitPrice = Math.round(rawUnitPrice * (1 - discountPct / 100) * 100) / 100;
  const totalPrice = Math.round(unitPrice * quantity * 100) / 100;

  const leadTimeLabel =
    mat.engineeringLeadTime || quantity >= 10
      ? locale === 'nl'
        ? '3–5 werkdagen'
        : '3–5 business days'
      : locale === 'nl'
      ? '2–3 werkdagen'
      : '2–3 business days';

  return {
    estimatedMassG,
    estimatedPrintMin,
    unitPrice,
    discountPct,
    totalPrice,
    leadTimeLabel,
  };
}

export function formatPrintDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}
