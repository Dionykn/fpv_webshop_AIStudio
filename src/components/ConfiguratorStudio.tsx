import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Pencil, Plus, Trash2, X } from 'lucide-react';
import { EditableText } from './EditableText';
import {
  ConfiguratorEditorPayload,
  ConfiguratorOptionModal,
} from './ConfiguratorOptionModal';
import { Dictionary } from '../i18n';
import {
  CartItem,
  DroneCellCountOption,
  DroneConfigState,
  DronePartRole,
  DronePropSizeOption,
  DronePropStyle,
  DroneTuningOption,
  LiIonBmsOption,
  LiIonConfigState,
  LiIonConnectorOption,
  LiIonWireGaugeOption,
  Locale,
  Product,
} from '../types';
import {
  DEFAULT_DRONE_CELL_OPTIONS,
  DEFAULT_DRONE_PROP_SIZE_OPTIONS,
  DEFAULT_LIION_PARALLEL_OPTIONS,
  DEFAULT_LIION_SERIES_OPTIONS,
  droneTuningOptions as defaultDroneTuningOptions,
  LiIonCellOption,
  liionBmsOptions as defaultLiionBmsOptions,
  liionCells as defaultLiionCells,
  liionConnectors as defaultLiionConnectors,
  liionWireGauges as defaultLiionWireGauges,
} from '../data/catalog';
import { useEditMode } from '../utils/inlineEditor';

const DEFAULT_VIDEO_IDS = new Set([
  'vw-vid-analog',
  'vw-vid-hdzero',
  'vw-vid-walksnail',
  'vw-vid-o4',
]);

function getGridFactorPairs(totalCells: number): Array<{ x: number; y: number }> {
  const pairs: Array<{ x: number; y: number }> = [];
  const allLandscapePairs: Array<{ x: number; y: number }> = [];
  for (let x = totalCells; x >= 1; x--) {
    if (totalCells % x === 0) {
      const y = totalCells / x;
      if (x >= y) {
        allLandscapePairs.push({ x, y });
        if (y * 4 >= x) {
          pairs.push({ x, y });
        }
      }
    }
  }
  if (pairs.length > 0) return pairs;
  const fallback = allLandscapePairs[allLandscapePairs.length - 1];
  return fallback ? [fallback] : [{ x: totalCells, y: 1 }];
}

function getTriangularSide(totalCells: number): number | null {
  if (totalCells < 3) return null;
  const k = Math.floor((-1 + Math.sqrt(1 + 8 * totalCells)) / 2);
  return k >= 2 && (k * (k + 1)) / 2 === totalCells ? k : null;
}

interface TriangleCellNode {
  row: number;
  col: number;
  rowCount: number;
  group: number;
  positiveUp: boolean;
}

function buildTriangleTopology(side: number, parallel: number): TriangleCellNode[] {
  const orderedCoords: Array<{ row: number; col: number; rowCount: number }> = [];
  for (let r = 0; r < side; r++) {
    const rowCount = side - r;
    if (r % 2 === 0) {
      for (let c = 0; c < rowCount; c++) {
        orderedCoords.push({ row: r, col: c, rowCount });
      }
    } else {
      for (let c = rowCount - 1; c >= 0; c--) {
        orderedCoords.push({ row: r, col: c, rowCount });
      }
    }
  }
  return orderedCoords.map((coord, idx) => {
    const group = Math.floor(idx / parallel);
    return {
      ...coord,
      group,
      positiveUp: group % 2 === 0,
    };
  });
}

function buildTriangleSleevePath(
  topX: number,
  topY: number,
  brX: number,
  brY: number,
  blX: number,
  blY: number,
  rs: number
): string {
  const cos30 = Math.sqrt(3) / 2;
  const sin30 = 0.5;
  const p1x = topX - rs * cos30;
  const p1y = topY - rs * sin30;
  const p2x = topX + rs * cos30;
  const p2y = topY - rs * sin30;
  const p3x = brX + rs * cos30;
  const p3y = brY - rs * sin30;
  const p4x = brX;
  const p4y = brY + rs;
  const p5x = blX;
  const p5y = blY + rs;
  const p6x = blX - rs * cos30;
  const p6y = blY - rs * sin30;

  return [
    `M ${p1x.toFixed(2)} ${p1y.toFixed(2)}`,
    `A ${rs.toFixed(2)} ${rs.toFixed(2)} 0 0 1 ${p2x.toFixed(2)} ${p2y.toFixed(2)}`,
    `L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`,
    `A ${rs.toFixed(2)} ${rs.toFixed(2)} 0 0 1 ${p4x.toFixed(2)} ${p4y.toFixed(2)}`,
    `L ${p5x.toFixed(2)} ${p5y.toFixed(2)}`,
    `A ${rs.toFixed(2)} ${rs.toFixed(2)} 0 0 1 ${p6x.toFixed(2)} ${p6y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

interface PackCellNode {
  c: number;
  r: number;
  group: number;
  positiveUp: boolean;
}

interface PackParallelLink {
  a: PackCellNode;
  b: PackCellNode;
  positiveUp: boolean;
}

interface PackSeriesLink {
  a: PackCellNode;
  b: PackCellNode;
  face: 'top' | 'bottom';
}

function buildPackTopology(
  cols: number,
  rows: number,
  parallel: number
): {
  nodes: PackCellNode[];
  parallelLinks: PackParallelLink[];
  seriesLinks: PackSeriesLink[];
} {
  const useColumnSerpentine =
    parallel > 1 &&
    (rows % parallel === 0 || (parallel % rows === 0 && cols % (parallel / rows) === 0));

  const orderedCoords: Array<{ c: number; r: number }> = [];
  if (useColumnSerpentine) {
    for (let c = 0; c < cols; c++) {
      if (c % 2 === 0) {
        for (let r = 0; r < rows; r++) orderedCoords.push({ c, r });
      } else {
        for (let r = rows - 1; r >= 0; r--) orderedCoords.push({ c, r });
      }
    }
  } else {
    for (let r = 0; r < rows; r++) {
      if (r % 2 === 0) {
        for (let c = 0; c < cols; c++) orderedCoords.push({ c, r });
      } else {
        for (let c = cols - 1; c >= 0; c--) orderedCoords.push({ c, r });
      }
    }
  }

  const nodes: PackCellNode[] = orderedCoords.map((coord, idx) => {
    const group = Math.floor(idx / parallel);
    return {
      c: coord.c,
      r: coord.r,
      group,
      positiveUp: group % 2 === 0,
    };
  });

  const parallelLinks: PackParallelLink[] = [];
  const seriesLinks: PackSeriesLink[] = [];

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const n1 = nodes[i];
      const n2 = nodes[j];
      const manhattan = Math.abs(n1.c - n2.c) + Math.abs(n1.r - n2.r);
      if (manhattan !== 1) continue;

      if (n1.group === n2.group) {
        parallelLinks.push({ a: n1, b: n2, positiveUp: n1.positiveUp });
      } else if (Math.abs(n1.group - n2.group) === 1) {
        const lowerGroupNode = n1.group < n2.group ? n1 : n2;
        const higherGroupNode = n1.group < n2.group ? n2 : n1;
        seriesLinks.push({
          a: lowerGroupNode,
          b: higherGroupNode,
          face: lowerGroupNode.positiveUp ? 'top' : 'bottom',
        });
      }
    }
  }

  return { nodes, parallelLinks, seriesLinks };
}

interface ConfiguratorStudioProps {
  locale: Locale;
  t: Dictionary;
  mode: 'drone' | 'liion';
  products: Product[];
  onAddConfiguredItem: (item: CartItem) => void;
  onOpenQuoteModal: (summaryTitle: string, specLines: Array<{ label: string; value: string }>) => void;
  onSaveProduct?: (product: Product, isNew: boolean) => void;
  onRemoveDronePart?: (productId: string) => void;
}

export const ConfiguratorStudio: React.FC<ConfiguratorStudioProps> = ({
  locale,
  t,
  mode,
  products,
  onAddConfiguredItem,
  onOpenQuoteModal,
  onSaveProduct,
  onRemoveDronePart,
}) => {
  const { isEditMode, overrides, updateConfiguratorOverrides } = useEditMode();
  const nl = locale === 'nl';

  const [editorPayload, setEditorPayload] = useState<ConfiguratorEditorPayload | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [addingSeries, setAddingSeries] = useState(false);
  const [newSeriesInput, setNewSeriesInput] = useState('');
  const [addingParallel, setAddingParallel] = useState(false);
  const [newParallelInput, setNewParallelInput] = useState('');

  const effectivePropSizeOptions = useMemo<DronePropSizeOption[]>(() => {
    const list = overrides.configurator?.dronePropSizes;
    return list && list.length > 0 ? list : DEFAULT_DRONE_PROP_SIZE_OPTIONS;
  }, [overrides.configurator?.dronePropSizes]);

  const effectiveCellCountOptions = useMemo<DroneCellCountOption[]>(() => {
    const list = overrides.configurator?.droneCellCounts;
    return list && list.length > 0 ? list : DEFAULT_DRONE_CELL_OPTIONS;
  }, [overrides.configurator?.droneCellCounts]);

  const effectiveTuningOptions = useMemo<DroneTuningOption[]>(() => {
    const list = overrides.configurator?.droneTuningOptions;
    return list && list.length > 0 ? list : defaultDroneTuningOptions;
  }, [overrides.configurator?.droneTuningOptions]);

  const effectiveLiionCells = useMemo<LiIonCellOption[]>(() => {
    const list = overrides.configurator?.liionCells;
    return list && list.length > 0 ? list : defaultLiionCells;
  }, [overrides.configurator?.liionCells]);

  const effectiveSeriesOptions = useMemo<number[]>(() => {
    const list = overrides.configurator?.liionSeriesOptions;
    return list && list.length > 0 ? list : DEFAULT_LIION_SERIES_OPTIONS;
  }, [overrides.configurator?.liionSeriesOptions]);

  const effectiveParallelOptions = useMemo<number[]>(() => {
    const list = overrides.configurator?.liionParallelOptions;
    return list && list.length > 0 ? list : DEFAULT_LIION_PARALLEL_OPTIONS;
  }, [overrides.configurator?.liionParallelOptions]);

  const effectiveConnectors = useMemo<LiIonConnectorOption[]>(() => {
    const list = overrides.configurator?.liionConnectors;
    return list && list.length > 0 ? list : defaultLiionConnectors;
  }, [overrides.configurator?.liionConnectors]);

  const effectiveWireGauges = useMemo<LiIonWireGaugeOption[]>(() => {
    const list = overrides.configurator?.liionWireGauges;
    return list && list.length > 0 ? list : defaultLiionWireGauges;
  }, [overrides.configurator?.liionWireGauges]);

  const effectiveBmsOptions = useMemo<LiIonBmsOption[]>(() => {
    const list = overrides.configurator?.liionBmsOptions;
    return list && list.length > 0 ? list : defaultLiionBmsOptions;
  }, [overrides.configurator?.liionBmsOptions]);

  const [droneConfig, setDroneConfig] = useState<DroneConfigState>({
    propStyle: 'open',
    propSize: 5.0,
    cellCount: 6,
    videoId: 'vw-vid-o4',
    frameId: 'frame_open_50_dc',
    motorId: 'mot_2207_195k_50',
    propId: 'prop_open_3blade_fs',
    rxId: 'vw-diy-elrs-rx',
    gpsId: 'vw-gps-m10',
    tuningId: 'blackbox_pro',
    notes: '',
  });

  const [liionConfig, setLiionConfig] = useState<LiIonConfigState>({
    cellFormat: '21700',
    cellId: 'molicel_p45b',
    series: 6,
    parallel: 2,
    layoutCols: 6,
    layoutShape: 'grid',
    connectorId: 'xt60',
    wireGaugeId: '12awg',
    bmsId: 'raw_fpv',
    notes: '',
  });

  const [addedBanner, setAddedBanner] = useState<'drone' | 'liion' | null>(null);

  const catalogDroneParts = useMemo(() => {
    const noneVideo = {
      id: 'none',
      name: {
        en: t.configurator.drone.noVideoOption,
        nl: t.configurator.drone.noVideoOption,
      },
      detail: {
        en: t.configurator.drone.noVideoDesc,
        nl: t.configurator.drone.noVideoDesc,
      },
      price: 0,
      minPropSize: 1.2,
      weightG: 0,
    };

    const videoSystems = [
      noneVideo,
      ...products
        .filter((p) => p.configuratorMeta?.role === 'video')
        .map((p) => ({
          id: p.id,
          name: p.name,
          detail: p.shortSpec,
          price: p.price,
          minPropSize: p.configuratorMeta?.minPropSize ?? 1.2,
          weightG: p.configuratorMeta?.weightG ?? 0,
        })),
    ];

    const frameOptions = products
      .filter((p) => p.configuratorMeta?.role === 'frame')
      .map((p) => ({
        id: p.id,
        name: p.name,
        detail: p.shortSpec,
        styles: (p.configuratorMeta?.styles?.length
          ? p.configuratorMeta.styles
          : ['open', 'ducted']) as DronePropStyle[],
        propSizes: p.configuratorMeta?.propSizes?.length ? p.configuratorMeta.propSizes : [5.0],
        cells: p.configuratorMeta?.cells?.length ? p.configuratorMeta.cells : [4, 6],
        videoIds: p.configuratorMeta?.videoIds ?? [],
        basePrice: p.price,
        baseWeightG: p.configuratorMeta?.weightG ?? 0,
        auwAllowanceG: p.configuratorMeta?.auwAllowanceG ?? 150,
        baseFlightMin: p.configuratorMeta?.baseFlightMin ?? 8,
        leadDays: p.leadTimeDays,
      }));

    const motorOptions = products
      .filter((p) => p.configuratorMeta?.role === 'motor')
      .map((p) => ({
        id: p.id,
        name: p.name,
        detail: p.shortSpec,
        propSizes: p.configuratorMeta?.propSizes?.length ? p.configuratorMeta.propSizes : [5.0],
        cells: p.configuratorMeta?.cells?.length ? p.configuratorMeta.cells : [4, 6],
        price: p.price,
        weightG: p.configuratorMeta?.weightG ?? 0,
        flightMultiplier: p.configuratorMeta?.flightMultiplier ?? 1.0,
      }));

    const propOptions = products
      .filter((p) => p.configuratorMeta?.role === 'prop')
      .map((p) => ({
        id: p.id,
        name: p.name,
        detail: p.shortSpec,
        styles: (p.configuratorMeta?.styles?.length
          ? p.configuratorMeta.styles
          : ['open', 'ducted']) as DronePropStyle[],
        minPropSize: p.configuratorMeta?.minPropSize ?? 1.2,
        maxPropSize: p.configuratorMeta?.maxPropSize ?? 5.0,
        price: p.price,
        weightG: p.configuratorMeta?.weightG ?? 0,
        flightMultiplier: p.configuratorMeta?.flightMultiplier ?? 1.0,
      }));

    const rxOptions = products
      .filter((p) => p.configuratorMeta?.role === 'rx')
      .map((p) => ({
        id: p.id,
        name: p.name,
        detail: p.shortSpec,
        price: p.price,
        weightG: p.configuratorMeta?.weightG ?? 0,
      }));

    const noneGps = {
      id: 'none',
      name: {
        en: t.configurator.drone.noGpsOption,
        nl: t.configurator.drone.noGpsOption,
      },
      detail: {
        en: t.configurator.drone.noGpsDesc,
        nl: t.configurator.drone.noGpsDesc,
      },
      price: 0,
      weightG: 0,
    };

    const gpsOptions = [
      noneGps,
      ...products
        .filter((p) => p.configuratorMeta?.role === 'gps')
        .map((p) => ({
          id: p.id,
          name: p.name,
          detail: p.shortSpec,
          price: p.price,
          weightG: p.configuratorMeta?.weightG ?? 0,
        })),
    ];

    return {
      videoSystems,
      frameOptions,
      motorOptions,
      propOptions,
      rxOptions,
      gpsOptions,
    };
  }, [products, t]);

  const getSupportedSizesForStyle = (style: DronePropStyle) =>
    effectivePropSizeOptions
      .filter((opt) => opt.styles.includes(style))
      .map((opt) => opt.size);

  const getSupportedCellsForSize = (propSize: number) =>
    effectiveCellCountOptions
      .filter((opt) => propSize >= opt.minPropSize && propSize <= opt.maxPropSize)
      .map((opt) => opt.cells);

  const handleDroneStyleChange = (style: DronePropStyle) => {
    setDroneConfig((prev) => {
      const validSizes = getSupportedSizesForStyle(style);
      let nextSize = prev.propSize;
      if (validSizes.length > 0 && !validSizes.includes(nextSize)) {
        nextSize = validSizes.reduce((best, s) =>
          Math.abs(s - prev.propSize) < Math.abs(best - prev.propSize) ? s : best
        );
      }
      const validCells = getSupportedCellsForSize(nextSize);
      const nextCells =
        validCells.length === 0 || validCells.includes(prev.cellCount)
          ? prev.cellCount
          : validCells[validCells.length - 1];
      const currentVideo = catalogDroneParts.videoSystems.find((v) => v.id === prev.videoId);
      const fallbackVideo =
        catalogDroneParts.videoSystems.find(
          (v) => v.id === 'vw-vid-analog' && nextSize >= v.minPropSize
        ) ??
        catalogDroneParts.videoSystems.find((v) => v.id !== 'none' && nextSize >= v.minPropSize) ??
        catalogDroneParts.videoSystems[0];
      const nextVideo =
        currentVideo && nextSize >= currentVideo.minPropSize ? prev.videoId : fallbackVideo.id;
      return {
        ...prev,
        propStyle: style,
        propSize: nextSize,
        cellCount: nextCells,
        videoId: nextVideo,
      };
    });
  };

  const handlePropSizeChange = (size: number) => {
    setDroneConfig((prev) => {
      const validCells = getSupportedCellsForSize(size);
      let nextCells = prev.cellCount;
      if (validCells.length > 0 && !validCells.includes(nextCells)) {
        nextCells = validCells.reduce((best, c) =>
          Math.abs(c - prev.cellCount) < Math.abs(best - prev.cellCount) ? c : best
        );
      }
      const currentVideo = catalogDroneParts.videoSystems.find((v) => v.id === prev.videoId);
      const fallbackVideo =
        catalogDroneParts.videoSystems.find(
          (v) => v.id === 'vw-vid-analog' && size >= v.minPropSize
        ) ??
        catalogDroneParts.videoSystems.find((v) => v.id !== 'none' && size >= v.minPropSize) ??
        catalogDroneParts.videoSystems[0];
      const nextVideo =
        currentVideo && size >= currentVideo.minPropSize ? prev.videoId : fallbackVideo.id;
      return {
        ...prev,
        propSize: size,
        cellCount: nextCells,
        videoId: nextVideo,
      };
    });
  };

  const droneMetrics = useMemo(() => {
    const supportedPropSizes = effectivePropSizeOptions
      .filter((opt) => opt.styles.includes(droneConfig.propStyle))
      .map((opt) => opt.size);
    const supportedCells = effectiveCellCountOptions
      .filter(
        (opt) => droneConfig.propSize >= opt.minPropSize && droneConfig.propSize <= opt.maxPropSize
      )
      .map((opt) => opt.cells);

    const video =
      catalogDroneParts.videoSystems.find(
        (v) => v.id === droneConfig.videoId && droneConfig.propSize >= v.minPropSize
      ) ?? catalogDroneParts.videoSystems[0];

    const compatibleFrames = catalogDroneParts.frameOptions.filter(
      (f) =>
        f.styles.includes(droneConfig.propStyle) &&
        f.propSizes.includes(droneConfig.propSize) &&
        f.cells.includes(droneConfig.cellCount) &&
        (video.id === 'none' ||
          f.videoIds.length === 0 ||
          f.videoIds.includes(video.id) ||
          !DEFAULT_VIDEO_IDS.has(video.id))
    );
    const compatibleMotors = catalogDroneParts.motorOptions.filter(
      (m) => m.propSizes.includes(droneConfig.propSize) && m.cells.includes(droneConfig.cellCount)
    );
    const compatibleProps = catalogDroneParts.propOptions.filter(
      (p) =>
        p.styles.includes(droneConfig.propStyle) &&
        droneConfig.propSize >= p.minPropSize &&
        droneConfig.propSize <= p.maxPropSize
    );

    const frame =
      compatibleFrames.find((f) => f.id === droneConfig.frameId) ?? compatibleFrames[0] ?? null;
    const motor =
      compatibleMotors.find((m) => m.id === droneConfig.motorId) ?? compatibleMotors[0] ?? null;
    const prop =
      compatibleProps.find((p) => p.id === droneConfig.propId) ?? compatibleProps[0] ?? null;
    const rx =
      catalogDroneParts.rxOptions.find((r) => r.id === droneConfig.rxId) ??
      catalogDroneParts.rxOptions[0] ??
      null;
    const gps =
      catalogDroneParts.gpsOptions.find((g) => g.id === droneConfig.gpsId) ??
      catalogDroneParts.gpsOptions[0];
    const tuning =
      effectiveTuningOptions.find((tn) => tn.id === droneConfig.tuningId) ??
      effectiveTuningOptions[0];

    const dryWeightG =
      (frame?.baseWeightG ?? 0) +
      video.weightG +
      (rx?.weightG ?? 0) +
      (motor?.weightG ?? 0) +
      (prop?.weightG ?? 0) +
      gps.weightG;
    const estAuwG = dryWeightG + (frame?.auwAllowanceG ?? 0);
    const estFlightMin = frame
      ? Math.max(
          2,
          Math.round(
            frame.baseFlightMin *
              (motor?.flightMultiplier ?? 1) *
              (prop?.flightMultiplier ?? 1)
          )
        )
      : 0;
    const leadDays = (frame?.leadDays ?? 3) + tuning.leadExtraDays;
    const totalPrice =
      (frame?.basePrice ?? 0) +
      video.price +
      (rx?.price ?? 0) +
      (motor?.price ?? 0) +
      (prop?.price ?? 0) +
      gps.price +
      tuning.price;
    const isComplete = Boolean(frame && motor && prop && rx);

    return {
      supportedPropSizes,
      supportedCells,
      compatibleFrames,
      compatibleMotors,
      compatibleProps,
      frame,
      video,
      motor,
      prop,
      rx,
      gps,
      tuning,
      dryWeightG,
      estAuwG,
      estFlightMin,
      leadDays,
      totalPrice,
      isComplete,
    };
  }, [
    catalogDroneParts,
    droneConfig,
    effectivePropSizeOptions,
    effectiveCellCountOptions,
    effectiveTuningOptions,
  ]);

  const filteredCells = useMemo(
    () => effectiveLiionCells.filter((c) => c.format === liionConfig.cellFormat),
    [effectiveLiionCells, liionConfig.cellFormat]
  );

  useEffect(() => {
    if (
      droneMetrics.supportedPropSizes.length > 0 &&
      !droneMetrics.supportedPropSizes.includes(droneConfig.propSize)
    ) {
      setDroneConfig((s) => ({ ...s, propSize: droneMetrics.supportedPropSizes[0] }));
    }
  }, [droneMetrics.supportedPropSizes, droneConfig.propSize]);

  useEffect(() => {
    if (
      droneMetrics.supportedCells.length > 0 &&
      !droneMetrics.supportedCells.includes(droneConfig.cellCount)
    ) {
      setDroneConfig((s) => ({ ...s, cellCount: droneMetrics.supportedCells[0] }));
    }
  }, [droneMetrics.supportedCells, droneConfig.cellCount]);

  useEffect(() => {
    if (
      effectiveSeriesOptions.length > 0 &&
      !effectiveSeriesOptions.includes(liionConfig.series)
    ) {
      setLiionConfig((s) => ({ ...s, series: effectiveSeriesOptions[0] }));
    }
  }, [effectiveSeriesOptions, liionConfig.series]);

  useEffect(() => {
    if (
      effectiveParallelOptions.length > 0 &&
      !effectiveParallelOptions.includes(liionConfig.parallel)
    ) {
      setLiionConfig((s) => ({ ...s, parallel: effectiveParallelOptions[0] }));
    }
  }, [effectiveParallelOptions, liionConfig.parallel]);

  const packMetrics = useMemo(() => {
    const cell =
      filteredCells.find((c) => c.id === liionConfig.cellId) ??
      filteredCells[0] ??
      effectiveLiionCells[0];
    const connector =
      effectiveConnectors.find((cn) => cn.id === liionConfig.connectorId) ??
      effectiveConnectors[0];
    const wireGauge =
      effectiveWireGauges.find((wg) => wg.id === liionConfig.wireGaugeId) ??
      effectiveWireGauges[0];
    const bms =
      effectiveBmsOptions.find((b) => b.id === liionConfig.bmsId) ?? effectiveBmsOptions[0];

    const totalCells = liionConfig.series * liionConfig.parallel;
    const factorPairs = getGridFactorPairs(totalCells);
    const triSide = getTriangularSide(totalCells);
    const isTriangularSupported = triSide !== null;
    const effectiveShape: 'grid' | 'triangle' =
      isTriangularSupported && liionConfig.layoutShape === 'triangle' ? 'triangle' : 'grid';
    const triRowsPattern =
      triSide !== null
        ? Array.from({ length: triSide }, (_, idx) => triSide - idx).join('+')
        : '';

    // Match closest X column count to liionConfig.layoutCols
    let activePairIndex = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    factorPairs.forEach((pair, idx) => {
      const dist = Math.abs(pair.x - liionConfig.layoutCols);
      if (dist < bestDist) {
        bestDist = dist;
        activePairIndex = idx;
      }
    });
    const activePair = factorPairs[activePairIndex] ?? { x: totalCells, y: 1 };

    const nominalVoltage = Number((liionConfig.series * cell.nominalV).toFixed(1));
    const maxVoltage = Number((liionConfig.series * cell.maxV).toFixed(1));
    const minVoltage = Number((liionConfig.series * cell.minV).toFixed(1));
    const capacityMah = cell.capacityMah * liionConfig.parallel;
    const energyWh = Number(((nominalVoltage * capacityMah) / 1000).toFixed(1));
    const maxContinuousA = cell.maxAmps * liionConfig.parallel;

    const hardwareOverheadG = Math.round(totalCells * 2.2 + 28 + bms.weightG);
    const estWeightG = Math.round(totalCells * cell.weightG + hardwareOverheadG);

    const d = cell.diameterMm;
    const len = cell.lengthMm;
    const dimL = Math.round(len + 10);
    const dimW =
      effectiveShape === 'triangle' && triSide !== null
        ? Math.round(triSide * d + 4)
        : Math.round(activePair.x * d + 4);
    const dimH =
      effectiveShape === 'triangle' && triSide !== null
        ? Math.round(d * (1 + ((triSide - 1) * Math.sqrt(3)) / 2) + 4)
        : Math.round(activePair.y * d + 4);

    // Extreme single-row/column bridges require slightly longer folding busbars
    const layoutComplexityExtra =
      effectiveShape === 'grid' && (activePair.x === 1 || activePair.y === 1) ? 4 : 0;
    const laborAndBusbar = 22 + totalCells * 1.4;
    const totalPrice = Math.round(
      totalCells * cell.unitPrice +
        laborAndBusbar +
        layoutComplexityExtra +
        connector.price +
        wireGauge.price +
        bms.price
    );

    const connectorAmpWarning = maxContinuousA > connector.maxRecommendedAmps;
    const wireAmpWarning = maxContinuousA > wireGauge.maxRecommendedAmps;
    const voltageWarning = liionConfig.series > 6;

    return {
      cell,
      connector,
      wireGauge,
      bms,
      totalCells,
      factorPairs,
      activePairIndex,
      activePair,
      triSide,
      isTriangularSupported,
      effectiveShape,
      triRowsPattern,
      nominalVoltage,
      maxVoltage,
      minVoltage,
      capacityMah,
      energyWh,
      maxContinuousA,
      estWeightG,
      dimL,
      dimW,
      dimH,
      dimensions: `${dimL} × ${dimW} × ${dimH} mm`,
      totalPrice,
      connectorAmpWarning,
      wireAmpWarning,
      voltageWarning,
    };
  }, [
    filteredCells,
    liionConfig,
    effectiveLiionCells,
    effectiveConnectors,
    effectiveWireGauges,
    effectiveBmsOptions,
  ]);

  const createEmptyDronePart = (role: DronePartRole): Product => {
    const id = `custom-${role}-${Date.now()}`;
    const skuPrefix: Record<DronePartRole, string> = {
      video: 'VW-VID',
      frame: 'VW-FRM',
      motor: 'VW-MOT',
      prop: 'VW-PRP',
      rx: 'VW-RX',
      gps: 'VW-GPS',
    };
    const subcatMap: Record<DronePartRole, string> = {
      video: 'video',
      frame: 'frames',
      motor: 'motors',
      prop: 'propellers',
      rx: 'receivers',
      gps: 'gps',
    };
    const svgMap: Record<DronePartRole, Product['svgType']> = {
      video: 'video_vtx',
      frame: 'drone_frame',
      motor: 'drone_motor',
      prop: 'drone_prop',
      rx: 'elrs_rx',
      gps: 'gps_module',
    };

    const meta: Product['configuratorMeta'] = {
      role,
      weightG: role === 'frame' ? 85 : role === 'motor' ? 68 : role === 'video' ? 24 : 10,
      ...(role === 'video' ? { minPropSize: droneConfig.propSize } : {}),
      ...(role === 'frame'
        ? {
            styles: [droneConfig.propStyle],
            propSizes: [droneConfig.propSize],
            cells: [droneConfig.cellCount],
            videoIds: [],
            auwAllowanceG: 150,
            baseFlightMin: 12,
          }
        : {}),
      ...(role === 'motor'
        ? {
            propSizes: [droneConfig.propSize],
            cells: [droneConfig.cellCount],
            flightMultiplier: 1.0,
          }
        : {}),
      ...(role === 'prop'
        ? {
            styles: [droneConfig.propStyle],
            minPropSize: droneConfig.propSize,
            maxPropSize: droneConfig.propSize,
            flightMultiplier: 1.0,
          }
        : {}),
    };

    return {
      id,
      sku: `${skuPrefix[role]}-${Math.floor(100 + Math.random() * 899)}`,
      category: 'drone_parts',
      subcategory: subcatMap[role],
      condition: 'new',
      listingType: 'retail',
      name: { en: '', nl: '' },
      shortSpec: { en: '', nl: '' },
      description: { en: '', nl: '' },
      price: role === 'frame' ? 165 : role === 'video' ? 149 : role === 'motor' ? 79 : 29,
      stockStatus: 'in_stock',
      leadTimeDays: role === 'frame' ? 3 : 1,
      svgType: svgMap[role],
      variants: [
        {
          id: 'std',
          label: { en: 'Standard Configurator Spec', nl: 'Standaard Configurator Uitvoering' },
          priceDelta: 0,
          skuSuffix: 'STD',
        },
      ],
      specs: [],
      configuratorMeta: meta,
    };
  };

  const openEditDronePart = (role: DronePartRole, productId: string) => {
    const existing = products.find((p) => p.id === productId);
    if (!existing) return;
    setEditorPayload({
      kind: 'dronePart',
      isNew: false,
      role,
      value: existing,
      availablePropSizes: effectivePropSizeOptions.map((p) => p.size),
      availableCellCounts: effectiveCellCountOptions.map((c) => c.cells),
    });
  };

  const openAddDronePart = (role: DronePartRole) => {
    setEditorPayload({
      kind: 'dronePart',
      isNew: true,
      role,
      value: createEmptyDronePart(role),
      availablePropSizes: effectivePropSizeOptions.map((p) => p.size),
      availableCellCounts: effectiveCellCountOptions.map((c) => c.cells),
    });
  };

  const openDuplicateDronePart = (role: DronePartRole, productId: string) => {
    const existing = products.find((p) => p.id === productId);
    if (!existing) return;
    const cloned: Product = JSON.parse(JSON.stringify(existing));
    cloned.id = `custom-${role}-${Date.now()}`;
    cloned.sku = `${existing.sku}-COPY`;
    cloned.name = {
      en: `${existing.name.en} (Copy)`,
      nl: `${existing.name.nl || existing.name.en} (Kopie)`,
    };
    setEditorPayload({
      kind: 'dronePart',
      isNew: true,
      role,
      value: cloned,
      availablePropSizes: effectivePropSizeOptions.map((p) => p.size),
      availableCellCounts: effectiveCellCountOptions.map((c) => c.cells),
    });
  };

  const openDuplicatePropSize = (opt: DronePropSizeOption) => {
    const existingSizes = new Set(effectivePropSizeOptions.map((p) => p.size));
    let candidate = Math.round((opt.size + 0.5) * 10) / 10;
    while (existingSizes.has(candidate)) {
      candidate = Math.round((candidate + 0.5) * 10) / 10;
    }
    setEditorPayload({
      kind: 'propSize',
      isNew: true,
      value: {
        size: candidate,
        styles: [...opt.styles],
      },
    });
  };

  const openDuplicateCellCount = (opt: DroneCellCountOption) => {
    const existingCells = new Set(effectiveCellCountOptions.map((c) => c.cells));
    let candidate = opt.cells + 1;
    while (existingCells.has(candidate)) {
      candidate += 1;
    }
    setEditorPayload({
      kind: 'cellCount',
      isNew: true,
      value: {
        cells: candidate,
        minPropSize: opt.minPropSize,
        maxPropSize: opt.maxPropSize,
      },
    });
  };

  const handleDeleteClick = (key: string, onConfirmed: () => void) => {
    if (confirmDeleteKey === key) {
      setConfirmDeleteKey(null);
      onConfirmed();
    } else {
      setConfirmDeleteKey(key);
    }
  };

  const handleSaveEditorModal = (updated: ConfiguratorEditorPayload) => {
    if (updated.kind === 'propSize') {
      const nextList = updated.isNew
        ? [...effectivePropSizeOptions.filter((p) => p.size !== updated.value.size), updated.value]
        : effectivePropSizeOptions.map((p) =>
            p.size === updated.originalSize ? updated.value : p
          );
      const deduped = nextList
        .filter((item, idx, arr) => arr.findIndex((x) => x.size === item.size) === idx)
        .sort((a, b) => a.size - b.size);
      updateConfiguratorOverrides({ dronePropSizes: deduped });
      if (updated.value.styles.includes(droneConfig.propStyle)) {
        setDroneConfig((s) => ({ ...s, propSize: updated.value.size }));
      }
    } else if (updated.kind === 'cellCount') {
      const nextList = updated.isNew
        ? [...effectiveCellCountOptions.filter((c) => c.cells !== updated.value.cells), updated.value]
        : effectiveCellCountOptions.map((c) =>
            c.cells === updated.originalCells ? updated.value : c
          );
      const sorted = nextList
        .filter((item, idx, arr) => arr.findIndex((x) => x.cells === item.cells) === idx)
        .sort((a, b) => a.cells - b.cells);
      updateConfiguratorOverrides({ droneCellCounts: sorted });
      if (
        droneConfig.propSize >= updated.value.minPropSize &&
        droneConfig.propSize <= updated.value.maxPropSize
      ) {
        setDroneConfig((s) => ({ ...s, cellCount: updated.value.cells }));
      }
    } else if (updated.kind === 'dronePart') {
      onSaveProduct?.(updated.value, updated.isNew);
      if (updated.isNew) {
        const id = updated.value.id;
        setDroneConfig((s) => ({
          ...s,
          ...(updated.role === 'video' ? { videoId: id } : {}),
          ...(updated.role === 'frame' ? { frameId: id } : {}),
          ...(updated.role === 'motor' ? { motorId: id } : {}),
          ...(updated.role === 'prop' ? { propId: id } : {}),
          ...(updated.role === 'rx' ? { rxId: id } : {}),
          ...(updated.role === 'gps' ? { gpsId: id } : {}),
        }));
      }
    } else if (updated.kind === 'tuning') {
      const nextList = updated.isNew
        ? [...effectiveTuningOptions, updated.value]
        : effectiveTuningOptions.map((item) =>
            item.id === updated.value.id ? updated.value : item
          );
      updateConfiguratorOverrides({ droneTuningOptions: nextList });
      if (updated.isNew) {
        setDroneConfig((s) => ({ ...s, tuningId: updated.value.id }));
      }
    } else if (updated.kind === 'liionCell') {
      const nextList = updated.isNew
        ? [...effectiveLiionCells, updated.value]
        : effectiveLiionCells.map((item) =>
            item.id === updated.value.id ? updated.value : item
          );
      updateConfiguratorOverrides({ liionCells: nextList });
      setLiionConfig((s) => ({
        ...s,
        cellFormat: updated.value.format,
        cellId: updated.value.id,
      }));
    } else if (updated.kind === 'liionConnector') {
      const nextList = updated.isNew
        ? [...effectiveConnectors, updated.value]
        : effectiveConnectors.map((item) =>
            item.id === updated.value.id ? updated.value : item
          );
      updateConfiguratorOverrides({ liionConnectors: nextList });
      if (updated.isNew) {
        setLiionConfig((s) => ({ ...s, connectorId: updated.value.id }));
      }
    } else if (updated.kind === 'liionWireGauge') {
      const nextList = updated.isNew
        ? [...effectiveWireGauges, updated.value].sort((a, b) => b.awg - a.awg)
        : effectiveWireGauges.map((item) =>
            item.id === updated.value.id ? updated.value : item
          );
      updateConfiguratorOverrides({ liionWireGauges: nextList });
      if (updated.isNew) {
        setLiionConfig((s) => ({ ...s, wireGaugeId: updated.value.id }));
      }
    } else if (updated.kind === 'liionBms') {
      const nextList = updated.isNew
        ? [...effectiveBmsOptions, updated.value]
        : effectiveBmsOptions.map((item) =>
            item.id === updated.value.id ? updated.value : item
          );
      updateConfiguratorOverrides({ liionBmsOptions: nextList });
      if (updated.isNew) {
        setLiionConfig((s) => ({ ...s, bmsId: updated.value.id }));
      }
    }
    setEditorPayload(null);
  };

  const buildDroneSpecLines = () => [
    {
      label: 'Configuration',
      value: `${droneConfig.propSize}" ${droneConfig.propStyle === 'ducted' ? 'Ducted' : 'Open Prop'} · ${droneConfig.cellCount}S`,
    },
    { label: 'Video', value: droneMetrics.video.name[locale] },
    { label: 'Frame', value: droneMetrics.frame?.name[locale] ?? '—' },
    { label: 'Motors', value: droneMetrics.motor?.name[locale] ?? '—' },
    {
      label: 'Props',
      value: droneMetrics.prop ? `${droneConfig.propSize}" ${droneMetrics.prop.name[locale]}` : '—',
    },
    { label: 'RX', value: droneMetrics.rx?.name[locale] ?? '—' },
    { label: 'GPS', value: droneMetrics.gps.name[locale] },
    { label: 'Tuning', value: droneMetrics.tuning.name[locale] },
    { label: 'Est. Dry Mass', value: `${droneMetrics.dryWeightG} g` },
  ];

  const buildPackSpecLines = () => [
    {
      label: 'Topology',
      value: `${liionConfig.series}S${liionConfig.parallel}P (${packMetrics.totalCells} × ${packMetrics.cell.format})`,
    },
    { label: 'Cell', value: packMetrics.cell.name },
    {
      label: 'Rating',
      value: `${packMetrics.nominalVoltage}V · ${packMetrics.capacityMah} mAh · ${packMetrics.energyWh} Wh`,
    },
    { label: 'Max Draw', value: `${packMetrics.maxContinuousA}A continuous` },
    {
      label: 'Layout',
      value:
        packMetrics.effectiveShape === 'triangle'
          ? `${t.configurator.liion.triangleLabel} (${packMetrics.triRowsPattern}) · ${packMetrics.dimensions}`
          : `X=${packMetrics.activePair.x}, Y=${packMetrics.activePair.y} (${packMetrics.dimensions})`,
    },
    { label: 'Plug', value: packMetrics.connector.name },
    { label: 'Wire Gauge', value: packMetrics.wireGauge.name },
    { label: 'Protection', value: packMetrics.bms.name[locale] },
  ];

  const handleAddDrone = () => {
    if (!droneMetrics.isComplete || !droneMetrics.frame) return;
    onAddConfiguredItem({
      cartItemId: `custom-drone-${Date.now()}`,
      kind: 'custom_drone',
      title: `${t.configurator.drone.customDroneTitle} · ${droneConfig.propSize}" ${droneConfig.cellCount}S (${
        droneConfig.propStyle === 'ducted'
          ? t.configurator.drone.ductedProp
          : t.configurator.drone.openProp
      })`,
      subtitle: `${droneMetrics.frame.name[locale]} · ${droneMetrics.video.name[locale]}`,
      unitPrice: droneMetrics.totalPrice,
      quantity: 1,
      customSpecs: buildDroneSpecLines(),
      notes: droneConfig.notes.trim() || undefined,
    });
    setAddedBanner('drone');
    window.setTimeout(() => setAddedBanner(null), 1600);
  };

  const handleAddPack = () => {
    onAddConfiguredItem({
      cartItemId: `custom-pack-${Date.now()}`,
      kind: 'custom_liion',
      title: `${t.configurator.liion.customPackTitle} · ${liionConfig.series}S${liionConfig.parallel}P ${packMetrics.cell.format}`,
      subtitle: `${packMetrics.cell.name} · ${packMetrics.capacityMah} mAh · ${packMetrics.connector.name} · ${packMetrics.wireGauge.name}`,
      unitPrice: packMetrics.totalPrice,
      quantity: 1,
      customSpecs: buildPackSpecLines(),
      notes: liionConfig.notes.trim() || undefined,
    });
    setAddedBanner('liion');
    window.setTimeout(() => setAddedBanner(null), 1600);
  };

  const cardBase = 'bg-[#FFFFFF] dark:bg-[#181A1D] border';
  const cardSelected = 'border-[#D94E1F] ring-1 ring-[#D94E1F]';
  const cardIdle = 'border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#9CA0A8] dark:hover:border-[#6B7280]';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <EditableText
            as="h1"
            editKey={mode === 'drone' ? 'configurator.tabs.drone' : 'configurator.tabs.liion'}
            value={mode === 'drone' ? t.configurator.tabs.drone : t.configurator.tabs.liion}
            className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
          />
          <EditableText
            as="p"
            multiline
            editKey="configurator.sectionSubtitle"
            value={t.configurator.sectionSubtitle}
            className="mt-3 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
          />
        </div>

        {/* DRONE CONFIGURATOR */}
        {mode === 'drone' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
              {/* 01 Prop Style (Open vs Ducted) */}
              <div>
                <EditableText
                  as="h2"
                  editKey="configurator.drone.propStyle"
                  value={t.configurator.drone.propStyle}
                  className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['open', 'ducted'] as const).map((style) => {
                    const selected = droneConfig.propStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => handleDroneStyleChange(style)}
                        className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                            {style === 'open'
                              ? t.configurator.drone.openProp
                              : t.configurator.drone.ductedProp}
                          </span>
                          <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                            {style === 'open' ? '1.6"–5.0"' : '1.2"–3.5"'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                          {style === 'open'
                            ? t.configurator.drone.openPropDesc
                            : t.configurator.drone.ductedPropDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 Prop Size (1.2" - 5.0") */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <EditableText
                    as="h2"
                    editKey="configurator.drone.propSize"
                    value={t.configurator.drone.propSize}
                    className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditorPayload({
                          kind: 'propSize',
                          isNew: true,
                          value: { size: 6.0, styles: [droneConfig.propStyle] },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Maat' : 'Add Size'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {effectivePropSizeOptions.map((opt) => {
                    const size = opt.size;
                    const supported = droneMetrics.supportedPropSizes.includes(size);
                    const selected = droneConfig.propSize === size;
                    return (
                      <div key={size} className="flex flex-col gap-1">
                        <button
                          type="button"
                          disabled={!supported}
                          onClick={() => handlePropSizeChange(size)}
                          className={`py-2.5 px-2 rounded-lg border font-mono text-xs font-medium transition-colors tabular-nums ${
                            !supported
                              ? 'bg-[#F6F6F4] dark:bg-[#101113] text-[#9CA0A8] dark:text-[#525866] border-[#ECECE8] dark:border-[#24272D] opacity-50 cursor-not-allowed'
                              : selected
                              ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F] cursor-pointer'
                              : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                          }`}
                        >
                          {size.toFixed(1)}"
                        </button>
                        {isEditMode && (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => openDuplicatePropSize(opt)}
                              className="p-1 rounded text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              title={nl ? 'Dupliceren' : 'Duplicate'}
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditorPayload({
                                  kind: 'propSize',
                                  isNew: false,
                                  originalSize: size,
                                  value: opt,
                                })
                              }
                              className="p-1 rounded text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              title={nl ? 'Bewerken' : 'Edit'}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            {effectivePropSizeOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = effectivePropSizeOptions.filter(
                                    (p) => p.size !== size
                                  );
                                  updateConfiguratorOverrides({ dronePropSizes: next });
                                  if (droneConfig.propSize === size && next[0]) {
                                    handlePropSizeChange(next[0].size);
                                  }
                                }}
                                className="p-1 rounded text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                title={nl ? 'Verwijderen' : 'Remove'}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 03 Cell Count */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <EditableText
                    as="h2"
                    editKey="configurator.drone.cellCount"
                    value={t.configurator.drone.cellCount}
                    className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditorPayload({
                          kind: 'cellCount',
                          isNew: true,
                          value: { cells: 8, minPropSize: droneConfig.propSize, maxPropSize: 12 },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Cel-aantal' : 'Add S'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {effectiveCellCountOptions.map((opt) => {
                    const cells = opt.cells;
                    const supported = droneMetrics.supportedCells.includes(cells);
                    const selected = droneConfig.cellCount === cells;
                    return (
                      <div key={cells} className="flex flex-col gap-1">
                        <button
                          type="button"
                          disabled={!supported}
                          onClick={() => setDroneConfig((s) => ({ ...s, cellCount: cells }))}
                          className={`py-2.5 px-2.5 rounded-lg border font-mono text-xs font-medium transition-colors tabular-nums ${
                            !supported
                              ? 'bg-[#F6F6F4] dark:bg-[#101113] text-[#9CA0A8] dark:text-[#525866] border-[#ECECE8] dark:border-[#24272D] opacity-50 cursor-not-allowed'
                              : selected
                              ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F] cursor-pointer'
                              : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                          }`}
                        >
                          {cells}S ({(cells * 3.7).toFixed(1)}V)
                        </button>
                        {isEditMode && (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => openDuplicateCellCount(opt)}
                              className="p-1 rounded text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              title={nl ? 'Dupliceren' : 'Duplicate'}
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditorPayload({
                                  kind: 'cellCount',
                                  isNew: false,
                                  originalCells: cells,
                                  value: opt,
                                })
                              }
                              className="p-1 rounded text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              title={nl ? 'Bewerken' : 'Edit'}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            {effectiveCellCountOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = effectiveCellCountOptions.filter(
                                    (c) => c.cells !== cells
                                  );
                                  updateConfiguratorOverrides({ droneCellCounts: next });
                                  if (droneConfig.cellCount === cells && next[0]) {
                                    setDroneConfig((s) => ({ ...s, cellCount: next[0].cells }));
                                  }
                                }}
                                className="p-1 rounded text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                title={nl ? 'Verwijderen' : 'Remove'}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 04 Video System (including None) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <EditableText
                    as="h2"
                    editKey="configurator.drone.videoSystem"
                    value={t.configurator.drone.videoSystem}
                    className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openAddDronePart('video')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Optie toevoegen' : 'Add Option'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {catalogDroneParts.videoSystems.map((item) => {
                    const supported = droneConfig.propSize >= item.minPropSize;
                    const selected = droneMetrics.video.id === item.id;
                    const delKey = `video-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl transition-colors flex flex-col ${
                          !supported
                            ? 'bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] opacity-50'
                            : `${cardBase} ${selected ? cardSelected : cardIdle}`
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!supported}
                          onClick={() => setDroneConfig((s) => ({ ...s, videoId: item.id }))}
                          className={`text-left p-4 flex-1 ${
                            supported ? 'cursor-pointer' : 'cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {item.name[locale]}
                            </span>
                            <span className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums shrink-0">
                              {item.price === 0 ? '€0' : `+€${item.price}`}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                            {item.detail[locale]}
                          </div>
                        </button>
                        {isEditMode && item.id !== 'none' && (
                          <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                            <button
                              type="button"
                              onClick={() => openDuplicateDronePart('video', item.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditDronePart('video', item.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>{nl ? 'Bewerk' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>
                                {confirmDeleteKey === delKey
                                  ? nl
                                    ? 'Bevestig?'
                                    : 'Confirm?'
                                  : nl
                                  ? 'Verwijder'
                                  : 'Remove'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#ECECE8] dark:border-[#24272D]" />

              {/* 05 Compatible Frames */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-baseline gap-2.5">
                    <EditableText
                      as="h2"
                      editKey="configurator.drone.frames"
                      value={t.configurator.drone.frames}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                      {droneMetrics.compatibleFrames.length} {t.configurator.drone.compatibleLabel}
                    </span>
                  </div>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openAddDronePart('frame')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Frame toevoegen' : 'Add Frame'}</span>
                    </button>
                  )}
                </div>
                {droneMetrics.compatibleFrames.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleFrames}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {droneMetrics.compatibleFrames.map((item) => {
                      const selected = droneMetrics.frame?.id === item.id;
                      const delKey = `frame-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDroneConfig((s) => ({ ...s, frameId: item.id }))}
                            className="text-left p-4 flex-1 cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                                {item.name[locale]}
                              </span>
                              <span className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums shrink-0">
                                €{item.basePrice}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {item.detail[locale]}
                            </div>
                            <div className="mt-2 font-mono text-[11px] text-[#737780] dark:text-[#8E939D] tabular-nums">
                              {item.baseWeightG}g base · {item.leadDays}d lead
                            </div>
                          </button>
                          {isEditMode && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() => openDuplicateDronePart('frame', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDronePart('frame', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 06 Compatible Motors */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-baseline gap-2.5">
                    <EditableText
                      as="h2"
                      editKey="configurator.drone.motors"
                      value={t.configurator.drone.motors}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                      {droneMetrics.compatibleMotors.length} {t.configurator.drone.compatibleLabel}
                    </span>
                  </div>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openAddDronePart('motor')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Motor toevoegen' : 'Add Motor'}</span>
                    </button>
                  )}
                </div>
                {droneMetrics.compatibleMotors.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleMotors}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {droneMetrics.compatibleMotors.map((item) => {
                      const selected = droneMetrics.motor?.id === item.id;
                      const delKey = `motor-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDroneConfig((s) => ({ ...s, motorId: item.id }))}
                            className="text-left p-4 flex-1 cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                                {item.name[locale]}
                              </span>
                              <span className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums shrink-0">
                                +€{item.price}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {item.detail[locale]}
                            </div>
                          </button>
                          {isEditMode && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() => openDuplicateDronePart('motor', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDronePart('motor', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 07 Compatible Props */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-baseline gap-2.5">
                    <EditableText
                      as="h2"
                      editKey="configurator.drone.props"
                      value={t.configurator.drone.props}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                      {droneConfig.propSize.toFixed(1)}" · {droneMetrics.compatibleProps.length}{' '}
                      {t.configurator.drone.compatibleLabel}
                    </span>
                  </div>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openAddDronePart('prop')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Prop toevoegen' : 'Add Prop'}</span>
                    </button>
                  )}
                </div>
                {droneMetrics.compatibleProps.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleProps}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {droneMetrics.compatibleProps.map((item) => {
                      const selected = droneMetrics.prop?.id === item.id;
                      const delKey = `prop-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDroneConfig((s) => ({ ...s, propId: item.id }))}
                            className="text-left p-4 flex-1 cursor-pointer"
                          >
                            <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {droneConfig.propSize.toFixed(1)}" {item.name[locale]}
                            </div>
                            <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {item.detail[locale]}
                            </div>
                            <div className="mt-2 font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                              +€{item.price}
                            </div>
                          </button>
                          {isEditMode && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() => openDuplicateDronePart('prop', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDronePart('prop', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 08 Radio Link */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <EditableText
                    as="h2"
                    editKey="configurator.drone.radioLink"
                    value={t.configurator.drone.radioLink}
                    className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openAddDronePart('rx')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Ontvanger toevoegen' : 'Add RX'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {catalogDroneParts.rxOptions.map((item) => {
                    const selected = droneMetrics.rx?.id === item.id;
                    const delKey = `rx-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, rxId: item.id }))}
                          className="text-left p-4 flex-1 cursor-pointer"
                        >
                          <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                            {item.name[locale]}
                          </div>
                          <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                            {item.detail[locale]}
                          </div>
                          <div className="mt-2 font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                            +€{item.price}
                          </div>
                        </button>
                        {isEditMode && (
                          <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                            <button
                              type="button"
                              onClick={() => openDuplicateDronePart('rx', item.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditDronePart('rx', item.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>{nl ? 'Bewerk' : 'Edit'}</span>
                            </button>
                            {catalogDroneParts.rxOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 09 GPS & 10 Bench Tuning */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.drone.gpsModule"
                      value={t.configurator.drone.gpsModule}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => openAddDronePart('gps')}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'GPS' : 'Add GPS'}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {catalogDroneParts.gpsOptions.map((item) => {
                      const selected = droneMetrics.gps.id === item.id;
                      const delKey = `gps-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDroneConfig((s) => ({ ...s, gpsId: item.id }))}
                            className="w-full text-left p-3.5 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                                {item.name[locale]}
                              </span>
                              <span className="font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                                {item.price === 0 ? '€0' : `+€${item.price}`}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {item.detail[locale]}
                            </div>
                          </button>
                          {isEditMode && item.id !== 'none' && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() => openDuplicateDronePart('gps', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditDronePart('gps', item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => onRemoveDronePart?.(item.id))
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.drone.benchTuning"
                      value={t.configurator.drone.benchTuning}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditorPayload({
                            kind: 'tuning',
                            isNew: true,
                            value: {
                              id: `tuning-${Date.now()}`,
                              name: { en: '', nl: '' },
                              detail: { en: '', nl: '' },
                              price: 85,
                              leadExtraDays: 1,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'Tuning' : 'Add Tuning'}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {effectiveTuningOptions.map((item) => {
                      const selected = droneMetrics.tuning.id === item.id;
                      const delKey = `tuning-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDroneConfig((s) => ({ ...s, tuningId: item.id }))}
                            className="w-full text-left p-3.5 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                                {item.name[locale]}
                              </span>
                              <span className="font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                                +€{item.price}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {item.detail[locale]}
                            </div>
                          </button>
                          {isEditMode && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'tuning',
                                    isNew: true,
                                    value: {
                                      ...item,
                                      id: `tuning-${Date.now()}`,
                                      name: {
                                        en: `${item.name.en} (Copy)`,
                                        nl: `${item.name.nl || item.name.en} (Kopie)`,
                                      },
                                      detail: { ...item.detail },
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'tuning',
                                    isNew: false,
                                    value: item,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              {effectiveTuningOptions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteClick(delKey, () => {
                                      const next = effectiveTuningOptions.filter(
                                        (tn) => tn.id !== item.id
                                      );
                                      updateConfiguratorOverrides({ droneTuningOptions: next });
                                      if (droneConfig.tuningId === item.id && next[0]) {
                                        setDroneConfig((s) => ({ ...s, tuningId: next[0].id }));
                                      }
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>
                                    {confirmDeleteKey === delKey
                                      ? nl
                                        ? 'Bevestig?'
                                        : 'Confirm?'
                                      : nl
                                      ? 'Verwijder'
                                      : 'Remove'}
                                  </span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Pilot Notes */}
              <div>
                <label
                  htmlFor="drone-notes"
                  className="block text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2"
                >
                  <EditableText
                    as="span"
                    editKey="configurator.drone.pilotNotes"
                    value={t.configurator.drone.pilotNotes}
                  />
                </label>
                <textarea
                  id="drone-notes"
                  rows={2}
                  value={droneConfig.notes}
                  onChange={(e) => setDroneConfig((s) => ({ ...s, notes: e.target.value }))}
                  placeholder={t.configurator.drone.pilotNotesPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg text-[#111214] dark:text-[#F2F3F5] placeholder:text-[#737780] dark:placeholder:text-[#7E838C] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>
            </div>

            {/* Sticky Engineering Readout Panel */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#ECECE8] dark:border-[#24272D]">
                <EditableText
                  as="h2"
                  editKey="configurator.drone.summaryTitle"
                  value={t.configurator.drone.summaryTitle}
                  className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
                />
                <span className="font-mono text-xs text-[#D94E1F] font-medium tabular-nums">
                  {droneConfig.propSize.toFixed(1)}" · {droneConfig.cellCount}S ·{' '}
                  {droneConfig.propStyle === 'ducted'
                    ? t.configurator.drone.ductedProp
                    : t.configurator.drone.openProp}
                </span>
              </div>

              {/* Dynamic Drone Schematic */}
              <div className="my-5 bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg p-4 flex flex-col items-center">
                <svg
                  viewBox="0 0 280 150"
                  className="w-full max-w-[260px] h-auto text-[#111214] dark:text-[#E5E7EB]"
                  aria-hidden="true"
                >
                  {(() => {
                    const sizeRatio = Math.max(0, Math.min(1, (droneConfig.propSize - 1.2) / 3.8));
                    const rotorR = Math.round(14 + sizeRatio * 11);
                    const spreadX = Math.round(62 + sizeRatio * 18);
                    const spreadY = Math.round(38 + sizeRatio * 11);
                    const rotors: Array<[number, number]> = [
                      [140 - spreadX, 75 - spreadY],
                      [140 + spreadX, 75 - spreadY],
                      [140 - spreadX, 75 + spreadY],
                      [140 + spreadX, 75 + spreadY],
                    ];
                    const isDucted = droneConfig.propStyle === 'ducted';
                    return (
                      <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
                        {rotors.map(([cx, cy], idx) => (
                          <line
                            key={`arm-${idx}`}
                            x1={cx < 140 ? 120 : 160}
                            y1={cy < 75 ? 55 : 95}
                            x2={cx}
                            y2={cy}
                            strokeWidth={2.5 + sizeRatio * 1.6}
                          />
                        ))}
                        <rect
                          x="118"
                          y="42"
                          width="44"
                          height="66"
                          rx="5"
                          className="fill-[#FFFFFF] dark:fill-[#181A1D]"
                        />
                        {droneMetrics.video.id !== 'none' ? (
                          <rect
                            x="128"
                            y="50"
                            width="24"
                            height="18"
                            rx="2"
                            stroke="#D94E1F"
                            className="fill-[#FFF5F1] dark:fill-[#2B1B17]"
                          />
                        ) : (
                          <rect
                            x="128"
                            y="50"
                            width="24"
                            height="18"
                            rx="2"
                            strokeDasharray="2 2"
                            className="stroke-[#9CA0A8] dark:stroke-[#525866]"
                          />
                        )}
                        {droneMetrics.gps.id !== 'none' && (
                          <circle cx="140" cy="94" r="6" fill="currentColor" />
                        )}
                        {rotors.map(([cx, cy], idx) => (
                          <g key={`rotor-${idx}`}>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={rotorR}
                              className={
                                isDucted
                                  ? 'stroke-current'
                                  : 'stroke-[#9CA0A8] dark:stroke-[#6B7280]'
                              }
                              strokeDasharray={isDucted ? undefined : '3 3'}
                              strokeWidth={isDucted ? 2.5 : 1.2}
                            />
                            <circle cx={cx} cy={cy} r="5.5" fill="#D94E1F" stroke="none" />
                          </g>
                        ))}
                      </g>
                    );
                  })()}
                </svg>
                <span className="font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0] mt-1 text-center">
                  {droneMetrics.frame?.name[locale] ?? t.configurator.drone.noCompatibleFrames}
                </span>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.configurator.drone.dryWeight}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {droneMetrics.isComplete ? `${droneMetrics.dryWeightG} g` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.configurator.drone.targetAuw}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {droneMetrics.isComplete ? `~${droneMetrics.estAuwG} g` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.configurator.drone.flightTime}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {droneMetrics.isComplete ? `~${droneMetrics.estFlightMin} min` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.configurator.drone.leadTime}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {droneMetrics.leadDays} {t.modal.days}
                  </dd>
                </div>
              </dl>

              {!droneMetrics.isComplete && (
                <div className="mt-4 p-3 rounded-lg bg-[#FEF3C7] dark:bg-[#78350F]/30 border border-[#F59E0B]/40 text-xs text-[#92400E] dark:text-[#FCD34D] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.configurator.drone.noCompatibleSelection}</span>
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-[#D8D8D2] dark:border-[#2B2F36] flex items-baseline justify-between">
                <div>
                  <div className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.totalPrice}
                  </div>
                  <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                    {t.modal.vatIncluded}
                  </div>
                </div>
                <div className="font-mono text-2xl font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  € {droneMetrics.totalPrice.toFixed(2)}
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  disabled={!droneMetrics.isComplete}
                  onClick={handleAddDrone}
                  className={`w-full py-3 px-5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] ${
                    !droneMetrics.isComplete
                      ? 'bg-[#D8D8D2] dark:bg-[#2B2F36] text-[#737780] dark:text-[#8E939D] cursor-not-allowed'
                      : addedBanner === 'drone'
                      ? 'bg-[#15803D] text-[#FFFFFF] cursor-pointer'
                      : 'bg-[#D94E1F] text-[#FFFFFF] hover:bg-[#BF4117] cursor-pointer'
                  }`}
                >
                  {addedBanner === 'drone' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.catalog.addedFeedback}</span>
                    </>
                  ) : (
                    <span>{t.configurator.drone.addBuild}</span>
                  )}
                </button>
                <button
                  type="button"
                  disabled={!droneMetrics.isComplete}
                  onClick={() =>
                    onOpenQuoteModal(
                      `${t.configurator.drone.customDroneTitle} (${droneConfig.propSize}" ${droneConfig.cellCount}S · ${droneMetrics.frame?.name[locale] ?? ''})`,
                      buildDroneSpecLines()
                    )
                  }
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-medium border transition-colors ${
                    !droneMetrics.isComplete
                      ? 'text-[#9CA0A8] dark:text-[#525866] border-[#ECECE8] dark:border-[#24272D] cursor-not-allowed'
                      : 'text-[#111214] dark:text-[#F2F3F5] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                  }`}
                >
                  {t.configurator.drone.requestQuote}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LI-ION PACK CONFIGURATOR */}
        {mode === 'liion' && (
          <div id="liion-configurator" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
              {/* 01 Cell Format (21700 vs 18650) */}
              <div>
                <EditableText
                  as="h2"
                  editKey="configurator.liion.cellFormat"
                  value={t.configurator.liion.cellFormat}
                  className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['21700', '18650'] as const).map((fmt) => {
                    const selected = liionConfig.cellFormat === fmt;
                    const fmtCount = effectiveLiionCells.filter((c) => c.format === fmt).length;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          const matching = effectiveLiionCells.filter((c) => c.format === fmt);
                          const keepCurrent = matching.some((c) => c.id === liionConfig.cellId);
                          setLiionConfig((s) => ({
                            ...s,
                            cellFormat: fmt,
                            cellId: keepCurrent ? s.cellId : matching[0]?.id ?? s.cellId,
                          }));
                        }}
                        className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-base font-bold text-[#111214] dark:text-[#F2F3F5]">
                            {fmt}
                          </span>
                          <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                            {fmtCount}{' '}
                            {locale === 'nl'
                              ? fmtCount === 1
                                ? 'optie'
                                : 'opties'
                              : fmtCount === 1
                                ? 'option'
                                : 'options'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                          {fmt === '21700'
                            ? t.configurator.liion.format21700Desc
                            : t.configurator.liion.format18650Desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 Filtered Cell Models */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    <EditableText
                      as="span"
                      editKey="configurator.liion.cellModel"
                      value={t.configurator.liion.cellModel}
                    />{' '}
                    ({liionConfig.cellFormat})
                  </h2>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditorPayload({
                          kind: 'liionCell',
                          isNew: true,
                          value: {
                            id: `cell-${Date.now()}`,
                            name: '',
                            format: liionConfig.cellFormat,
                            capacityMah: liionConfig.cellFormat === '21700' ? 4500 : 3000,
                            maxAmps: 35,
                            nominalV: 3.7,
                            maxV: 4.2,
                            minV: 2.5,
                            weightG: liionConfig.cellFormat === '21700' ? 70 : 47,
                            diameterMm: liionConfig.cellFormat === '21700' ? 21.5 : 18.5,
                            lengthMm: liionConfig.cellFormat === '21700' ? 70.1 : 65.0,
                            unitPrice: 8.5,
                            note: { en: '', nl: '' },
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'Cel toevoegen' : 'Add Cell'}</span>
                    </button>
                  )}
                </div>
                {filteredCells.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {nl
                      ? `Geen cellen ingesteld voor formaat ${liionConfig.cellFormat}.`
                      : `No cells configured for format ${liionConfig.cellFormat}.`}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {filteredCells.map((cell) => {
                      const selected = packMetrics.cell.id === cell.id;
                      const delKey = `cell-${cell.id}`;
                      return (
                        <div
                          key={cell.id}
                          className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setLiionConfig((s) => ({ ...s, cellId: cell.id }))}
                            className="text-left p-4 flex-1 cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                                {cell.name}
                              </span>
                            </div>
                            <div className="mt-1.5 font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                              {cell.capacityMah} mAh · {cell.maxAmps}A
                            </div>
                            <div className="mt-0.5 font-mono text-xs text-[#D94E1F] tabular-nums">
                              €{cell.unitPrice.toFixed(2)}/{locale === 'nl' ? 'cel' : 'cell'}
                            </div>
                            <div className="mt-2 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                              {cell.note[locale]}
                            </div>
                          </button>
                          {isEditMode && (
                            <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionCell',
                                    isNew: true,
                                    value: {
                                      ...cell,
                                      id: `cell-${Date.now()}`,
                                      name: `${cell.name} (Copy)`,
                                      note: { ...cell.note },
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionCell',
                                    isNew: false,
                                    value: cell,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{nl ? 'Bewerk' : 'Edit'}</span>
                              </button>
                              {effectiveLiionCells.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteClick(delKey, () => {
                                      const next = effectiveLiionCells.filter(
                                        (c) => c.id !== cell.id
                                      );
                                      updateConfiguratorOverrides({ liionCells: next });
                                      if (liionConfig.cellId === cell.id && next[0]) {
                                        const nextMatch =
                                          next.find((c) => c.format === liionConfig.cellFormat) ??
                                          next[0];
                                        setLiionConfig((s) => ({
                                          ...s,
                                          cellFormat: nextMatch.format,
                                          cellId: nextMatch.id,
                                        }));
                                      }
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>
                                    {confirmDeleteKey === delKey
                                      ? nl
                                        ? 'Bevestig?'
                                        : 'Confirm?'
                                      : nl
                                      ? 'Verwijder'
                                      : 'Remove'}
                                  </span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 03 Series & 04 Parallel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.liion.seriesCount"
                      value={t.configurator.liion.seriesCount}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => setAddingSeries((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'S' : 'Add S'}</span>
                      </button>
                    )}
                  </div>
                  {isEditMode && addingSeries && (
                    <div className="mb-2.5 flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        step={1}
                        placeholder={nl ? 'Bijv. 5' : 'e.g. 5'}
                        value={newSeriesInput}
                        onChange={(e) => setNewSeriesInput(e.target.value)}
                        className="w-24 px-2.5 py-1 text-xs font-mono bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md text-[#111214] dark:text-[#F2F3F5]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = parseInt(newSeriesInput, 10);
                          if (Number.isInteger(val) && val >= 1 && val <= 30) {
                            const next = Array.from(
                              new Set([...effectiveSeriesOptions, val])
                            ).sort((a, b) => a - b);
                            updateConfiguratorOverrides({ liionSeriesOptions: next });
                            setLiionConfig((s) => ({
                              ...s,
                              series: val,
                              layoutShape: getTriangularSide(val * s.parallel)
                                ? s.layoutShape
                                : 'grid',
                            }));
                            setNewSeriesInput('');
                            setAddingSeries(false);
                          }
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#D94E1F] text-[#FFFFFF] cursor-pointer"
                      >
                        {nl ? 'Toevoegen' : 'Add'}
                      </button>
                    </div>
                  )}
                  {(() => {
                    const activeSeriesIdx = Math.max(
                      0,
                      effectiveSeriesOptions.indexOf(liionConfig.series)
                    );
                    return (
                      <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-4">
                        <div className="flex items-baseline justify-between gap-2 mb-2.5">
                          <span className="font-mono text-sm font-semibold text-[#D94E1F] tabular-nums">
                            {liionConfig.series}S ·{' '}
                            {(liionConfig.series * packMetrics.cell.nominalV).toFixed(1)}V
                          </span>
                          <span className="font-mono text-[11px] text-[#737780] dark:text-[#8E939D] tabular-nums">
                            {effectiveSeriesOptions[0]}S –{' '}
                            {effectiveSeriesOptions[effectiveSeriesOptions.length - 1]}S
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0, effectiveSeriesOptions.length - 1)}
                          step={1}
                          disabled={effectiveSeriesOptions.length <= 1}
                          value={activeSeriesIdx}
                          onChange={(e) => {
                            const chosen = effectiveSeriesOptions[Number(e.target.value)];
                            if (chosen !== undefined) {
                              setLiionConfig((s) => ({
                                ...s,
                                series: chosen,
                                layoutShape: getTriangularSide(chosen * s.parallel)
                                  ? s.layoutShape
                                  : 'grid',
                              }));
                            }
                          }}
                          aria-label={t.configurator.liion.seriesCount}
                          className="w-full accent-[#D94E1F] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        />
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {effectiveSeriesOptions.map((sVal) => {
                            const selected = liionConfig.series === sVal;
                            return (
                              <div key={sVal} className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLiionConfig((s) => ({
                                      ...s,
                                      series: sVal,
                                      layoutShape: getTriangularSide(sVal * s.parallel)
                                        ? s.layoutShape
                                        : 'grid',
                                    }))
                                  }
                                  className={`px-2 py-1 rounded border font-mono text-[11px] font-medium transition-colors cursor-pointer tabular-nums ${
                                    selected
                                      ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                      : 'bg-[#F6F6F4] dark:bg-[#101113] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280]'
                                  }`}
                                >
                                  {sVal}S
                                </button>
                                {isEditMode && effectiveSeriesOptions.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = effectiveSeriesOptions.filter((v) => v !== sVal);
                                      updateConfiguratorOverrides({ liionSeriesOptions: next });
                                      if (liionConfig.series === sVal && next[0] !== undefined) {
                                        const fallbackS = next[0];
                                        setLiionConfig((s) => ({
                                          ...s,
                                          series: fallbackS,
                                          layoutShape: getTriangularSide(fallbackS * s.parallel)
                                            ? s.layoutShape
                                            : 'grid',
                                        }));
                                      }
                                    }}
                                    className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#FFFFFF] dark:bg-[#24272D] border border-[#D8D8D2] dark:border-[#3A3D45] text-[#737780] hover:text-[#DC2626] flex items-center justify-center shadow-xs cursor-pointer"
                                    title={nl ? 'Verwijderen' : 'Remove'}
                                  >
                                    <X className="w-2 h-2" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.liion.parallelCount"
                      value={t.configurator.liion.parallelCount}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => setAddingParallel((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'P' : 'Add P'}</span>
                      </button>
                    )}
                  </div>
                  {isEditMode && addingParallel && (
                    <div className="mb-2.5 flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        step={1}
                        placeholder={nl ? 'Bijv. 5' : 'e.g. 5'}
                        value={newParallelInput}
                        onChange={(e) => setNewParallelInput(e.target.value)}
                        className="w-24 px-2.5 py-1 text-xs font-mono bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md text-[#111214] dark:text-[#F2F3F5]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = parseInt(newParallelInput, 10);
                          if (Number.isInteger(val) && val >= 1 && val <= 20) {
                            const next = Array.from(
                              new Set([...effectiveParallelOptions, val])
                            ).sort((a, b) => a - b);
                            updateConfiguratorOverrides({ liionParallelOptions: next });
                            setLiionConfig((s) => ({
                              ...s,
                              parallel: val,
                              layoutShape: getTriangularSide(s.series * val)
                                ? s.layoutShape
                                : 'grid',
                            }));
                            setNewParallelInput('');
                            setAddingParallel(false);
                          }
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#D94E1F] text-[#FFFFFF] cursor-pointer"
                      >
                        {nl ? 'Toevoegen' : 'Add'}
                      </button>
                    </div>
                  )}
                  {(() => {
                    const activeParallelIdx = Math.max(
                      0,
                      effectiveParallelOptions.indexOf(liionConfig.parallel)
                    );
                    return (
                      <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-4">
                        <div className="flex items-baseline justify-between gap-2 mb-2.5">
                          <span className="font-mono text-sm font-semibold text-[#D94E1F] tabular-nums">
                            {liionConfig.parallel}P · {packMetrics.capacityMah.toLocaleString()} mAh
                          </span>
                          <span className="font-mono text-[11px] text-[#737780] dark:text-[#8E939D] tabular-nums">
                            {packMetrics.maxContinuousA}A
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0, effectiveParallelOptions.length - 1)}
                          step={1}
                          disabled={effectiveParallelOptions.length <= 1}
                          value={activeParallelIdx}
                          onChange={(e) => {
                            const chosen = effectiveParallelOptions[Number(e.target.value)];
                            if (chosen !== undefined) {
                              setLiionConfig((s) => ({
                                ...s,
                                parallel: chosen,
                                layoutShape: getTriangularSide(s.series * chosen)
                                  ? s.layoutShape
                                  : 'grid',
                              }));
                            }
                          }}
                          aria-label={t.configurator.liion.parallelCount}
                          className="w-full accent-[#D94E1F] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        />
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {effectiveParallelOptions.map((pVal) => {
                            const selected = liionConfig.parallel === pVal;
                            return (
                              <div key={pVal} className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLiionConfig((s) => ({
                                      ...s,
                                      parallel: pVal,
                                      layoutShape: getTriangularSide(s.series * pVal)
                                        ? s.layoutShape
                                        : 'grid',
                                    }))
                                  }
                                  className={`px-2 py-1 rounded border font-mono text-[11px] font-medium transition-colors cursor-pointer tabular-nums ${
                                    selected
                                      ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                      : 'bg-[#F6F6F4] dark:bg-[#101113] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280]'
                                  }`}
                                >
                                  {pVal}P
                                </button>
                                {isEditMode && effectiveParallelOptions.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = effectiveParallelOptions.filter(
                                        (v) => v !== pVal
                                      );
                                      updateConfiguratorOverrides({ liionParallelOptions: next });
                                      if (liionConfig.parallel === pVal && next[0] !== undefined) {
                                        const fallbackP = next[0];
                                        setLiionConfig((s) => ({
                                          ...s,
                                          parallel: fallbackP,
                                          layoutShape: getTriangularSide(s.series * fallbackP)
                                            ? s.layoutShape
                                            : 'grid',
                                        }));
                                      }
                                    }}
                                    className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#FFFFFF] dark:bg-[#24272D] border border-[#D8D8D2] dark:border-[#3A3D45] text-[#737780] hover:text-[#DC2626] flex items-center justify-center shadow-xs cursor-pointer"
                                    title={nl ? 'Verwijderen' : 'Remove'}
                                  >
                                    <X className="w-2 h-2" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* 05 Pack Form Factor (Rectangular Grid or Triangular Bundle) */}
              <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <EditableText
                      as="h2"
                      editKey="configurator.liion.packShape"
                      value={t.configurator.liion.packShape}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    <EditableText
                      as="p"
                      editKey="configurator.liion.formFactorHint"
                      value={t.configurator.liion.formFactorHint}
                      className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]"
                    />
                  </div>
                  <div className="font-mono text-sm font-semibold text-[#D94E1F] tabular-nums">
                    {packMetrics.effectiveShape === 'triangle'
                      ? `△ ${packMetrics.triRowsPattern}`
                      : `${packMetrics.activePair.x} × ${packMetrics.activePair.y}`}
                  </div>
                </div>

                {/* Shape Mode Selector: Rectangular Grid vs Triangular */}
                <div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLiionConfig((s) => ({ ...s, layoutShape: 'grid' }))}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        packMetrics.effectiveShape === 'grid'
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:border-[#111214] dark:hover:border-[#6B7280]'
                      }`}
                    >
                      {t.configurator.liion.gridShapeLabel}
                    </button>
                    <button
                      type="button"
                      disabled={!packMetrics.isTriangularSupported}
                      onClick={() => setLiionConfig((s) => ({ ...s, layoutShape: 'triangle' }))}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        !packMetrics.isTriangularSupported
                          ? 'bg-[#F6F6F4] dark:bg-[#101113] text-[#9CA0A8] dark:text-[#525866] border-[#ECECE8] dark:border-[#24272D] opacity-60 cursor-not-allowed'
                          : packMetrics.effectiveShape === 'triangle'
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] cursor-pointer'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                      }`}
                    >
                      {t.configurator.liion.triangleShapeLabel}
                      {packMetrics.triRowsPattern ? ` (${packMetrics.triRowsPattern})` : ''}
                    </button>
                  </div>
                  {!packMetrics.isTriangularSupported && (
                    <p className="mt-1.5 text-[11px] text-[#737780] dark:text-[#8E939D]">
                      {t.configurator.liion.triangleUnavailableHint}
                    </p>
                  )}
                </div>

                {packMetrics.effectiveShape === 'grid' && (
                  <div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, packMetrics.factorPairs.length - 1)}
                      step={1}
                      disabled={packMetrics.factorPairs.length <= 1}
                      value={packMetrics.activePairIndex}
                      onChange={(e) => {
                        const idx = Number(e.target.value);
                        const chosen = packMetrics.factorPairs[idx];
                        if (chosen) {
                          setLiionConfig((s) => ({ ...s, layoutCols: chosen.x }));
                        }
                      }}
                      aria-label={t.configurator.liion.packShape}
                      className="w-full accent-[#D94E1F] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    />
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                      <span>{t.configurator.liion.flatLabel}</span>
                      <span>{t.configurator.liion.tallLabel}</span>
                    </div>
                  </div>
                )}

                {/* Live Pack Cross-Section Layout Diagram */}
                <div className="bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg p-4">
                  <svg
                    viewBox="0 0 360 170"
                    className="w-full max-w-[440px] mx-auto h-auto text-[#111214] dark:text-[#E5E7EB]"
                    role="img"
                    aria-label={
                      packMetrics.effectiveShape === 'triangle'
                        ? `${packMetrics.triRowsPattern} triangle ${packMetrics.cell.format}`
                        : `${packMetrics.activePair.x}x${packMetrics.activePair.y} ${packMetrics.cell.format}`
                    }
                  >
                    {(() => {
                      if (packMetrics.effectiveShape === 'triangle' && packMetrics.triSide) {
                        const k = packMetrics.triSide;
                        const sqrt3Over2 = Math.sqrt(3) / 2;
                        const maxRFromW = 216 / ((k - 1) * 2.16 + 2);
                        const maxRFromH = 100 / ((k - 1) * 2.16 * sqrt3Over2 + 2);
                        const r = Math.max(1.2, Math.min(16, maxRFromW, maxRFromH));
                        const spacing = r * 2.16;
                        const rowStepY = spacing * sqrt3Over2;
                        const spanW = (k - 1) * spacing;
                        const spanH = (k - 1) * rowStepY;
                        const centerX = 148;
                        const centerY = 72;
                        const bottomY = centerY + spanH / 2;
                        const topY = centerY - spanH / 2;
                        const blX = centerX - spanW / 2;
                        const brX = centerX + spanW / 2;

                        const pad = Math.max(3, Math.min(6, r * 0.45));
                        const rs = r + pad;
                        const boxX = blX - rs;
                        const boxY = topY - rs;
                        const boxW = spanW + rs * 2;
                        const boxH = spanH + rs * 2;
                        const dimLineY = Math.min(146, boxY + boxH + 14);
                        const dimLineX = Math.min(286, boxX + boxW + 14);

                        const triNodes = buildTriangleTopology(k, liionConfig.parallel);
                        const sleeveD = buildTriangleSleevePath(
                          centerX,
                          topY,
                          brX,
                          bottomY,
                          blX,
                          bottomY,
                          rs
                        );

                        return (
                          <g>
                            <path
                              d={sleeveD}
                              className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-[#9CA0A8] dark:stroke-[#525866]"
                              strokeWidth="1.25"
                              strokeDasharray="4 3"
                            />
                            {triNodes.map((node) => {
                              const cx = centerX + (node.col - (node.rowCount - 1) / 2) * spacing;
                              const cy = bottomY - node.row * rowStepY;
                              return (
                                <g key={`tri-${node.row}-${node.col}`}>
                                  <circle
                                    cx={cx}
                                    cy={cy}
                                    r={r}
                                    className="fill-[#F6F6F4] dark:fill-[#101113] stroke-current"
                                    strokeWidth={Math.max(0.55, Math.min(1.5, r * 0.14))}
                                  />
                                  <circle
                                    cx={cx}
                                    cy={cy}
                                    r={Math.max(0.4, r * 0.34)}
                                    className={node.positiveUp ? 'fill-[#D94E1F]' : 'fill-current'}
                                  />
                                </g>
                              );
                            })}

                            {/* Width dimension callout (W mm) */}
                            <g className="stroke-[#737780] dark:stroke-[#8E939D]" strokeWidth="1">
                              <line x1={boxX} y1={boxY + boxH + 4} x2={boxX} y2={dimLineY + 3} />
                              <line
                                x1={boxX + boxW}
                                y1={boxY + boxH + 4}
                                x2={boxX + boxW}
                                y2={dimLineY + 3}
                              />
                              <line x1={boxX} y1={dimLineY} x2={boxX + boxW} y2={dimLineY} />
                            </g>
                            <text
                              x={centerX}
                              y={dimLineY + 13}
                              textAnchor="middle"
                              fontSize="10"
                              fontFamily="IBM Plex Mono, monospace"
                              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
                            >
                              {`W ${packMetrics.dimW} mm`}
                            </text>

                            {/* Height dimension callout (H mm) */}
                            <g className="stroke-[#737780] dark:stroke-[#8E939D]" strokeWidth="1">
                              <line x1={boxX + boxW + 4} y1={boxY} x2={dimLineX + 3} y2={boxY} />
                              <line
                                x1={boxX + boxW + 4}
                                y1={boxY + boxH}
                                x2={dimLineX + 3}
                                y2={boxY + boxH}
                              />
                              <line x1={dimLineX} y1={boxY} x2={dimLineX} y2={boxY + boxH} />
                            </g>
                            <text
                              x={dimLineX + 8}
                              y={centerY + 3}
                              fontSize="10"
                              fontFamily="IBM Plex Mono, monospace"
                              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
                            >
                              {`H ${packMetrics.dimH} mm`}
                            </text>
                          </g>
                        );
                      }

                      const cols = packMetrics.activePair.x;
                      const rows = packMetrics.activePair.y;
                      const maxRFromW = 216 / ((cols - 1) * 2.22 + 2);
                      const maxRFromH = 100 / ((rows - 1) * 2.22 + 2);
                      const r = Math.max(0.9, Math.min(14, maxRFromW, maxRFromH));
                      const spacing = r * 2.22;
                      const spanW = (cols - 1) * spacing;
                      const spanH = (rows - 1) * spacing;
                      const centerX = 148;
                      const centerY = 72;
                      const startX = centerX - spanW / 2;
                      const startY = centerY - spanH / 2;

                      const pad = Math.max(3, Math.min(6, r * 0.45));
                      const boxX = startX - r - pad;
                      const boxY = startY - r - pad;
                      const boxW = spanW + r * 2 + pad * 2;
                      const boxH = spanH + r * 2 + pad * 2;
                      const dimLineY = Math.min(146, boxY + boxH + 14);
                      const dimLineX = Math.min(286, boxX + boxW + 14);

                      const { nodes } = buildPackTopology(cols, rows, liionConfig.parallel);

                      return (
                        <g>
                          {/* Heat-shrink outer sleeve */}
                          <rect
                            x={boxX}
                            y={boxY}
                            width={boxW}
                            height={boxH}
                            rx={Math.min(10, r + pad)}
                            className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-[#9CA0A8] dark:stroke-[#525866]"
                            strokeWidth="1.25"
                            strokeDasharray="4 3"
                          />

                          {/* Cylindrical cell cross-sections */}
                          {nodes.map((node) => {
                            const cx = startX + node.c * spacing;
                            const cy = startY + node.r * spacing;
                            return (
                              <g key={`${node.c}-${node.r}`}>
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r={r}
                                  className="fill-[#F6F6F4] dark:fill-[#101113] stroke-current"
                                  strokeWidth={Math.max(0.55, Math.min(1.5, r * 0.14))}
                                />
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r={Math.max(0.4, r * 0.34)}
                                  className={node.positiveUp ? 'fill-[#D94E1F]' : 'fill-current'}
                                />
                              </g>
                            );
                          })}

                          {/* Width dimension callout (W mm) */}
                          <g className="stroke-[#737780] dark:stroke-[#8E939D]" strokeWidth="1">
                            <line x1={boxX} y1={boxY + boxH + 4} x2={boxX} y2={dimLineY + 3} />
                            <line
                              x1={boxX + boxW}
                              y1={boxY + boxH + 4}
                              x2={boxX + boxW}
                              y2={dimLineY + 3}
                            />
                            <line x1={boxX} y1={dimLineY} x2={boxX + boxW} y2={dimLineY} />
                          </g>
                          <text
                            x={centerX}
                            y={dimLineY + 13}
                            textAnchor="middle"
                            fontSize="10"
                            fontFamily="IBM Plex Mono, monospace"
                            className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
                          >
                            {`W ${packMetrics.dimW} mm`}
                          </text>

                          {/* Height dimension callout (H mm) */}
                          <g className="stroke-[#737780] dark:stroke-[#8E939D]" strokeWidth="1">
                            <line x1={boxX + boxW + 4} y1={boxY} x2={dimLineX + 3} y2={boxY} />
                            <line
                              x1={boxX + boxW + 4}
                              y1={boxY + boxH}
                              x2={dimLineX + 3}
                              y2={boxY + boxH}
                            />
                            <line x1={dimLineX} y1={boxY} x2={dimLineX} y2={boxY + boxH} />
                          </g>
                          <text
                            x={dimLineX + 8}
                            y={centerY + 3}
                            fontSize="10"
                            fontFamily="IBM Plex Mono, monospace"
                            className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
                          >
                            {`H ${packMetrics.dimH} mm`}
                          </text>
                        </g>
                      );
                    })()}
                  </svg>

                  <div className="mt-2 pt-2 border-t border-[#ECECE8] dark:border-[#24272D] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    <span>
                      {liionConfig.series}S{liionConfig.parallel}P · {packMetrics.totalCells} ×{' '}
                      {packMetrics.cell.format}
                    </span>
                    <span>
                      {packMetrics.dimL} × {packMetrics.dimW} × {packMetrics.dimH} mm
                    </span>
                  </div>
                </div>
              </div>

              {/* 06 Connector Type & 07 Wire Gauge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.liion.connector"
                      value={t.configurator.liion.connector}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditorPayload({
                            kind: 'liionConnector',
                            isNew: true,
                            value: {
                              id: `conn-${Date.now()}`,
                              name: '',
                              maxRecommendedAmps: 60,
                              price: 5,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'Stekker' : 'Add Plug'}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {effectiveConnectors.map((item) => {
                      const selected = packMetrics.connector.id === item.id;
                      const delKey = `conn-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg transition-colors flex items-center justify-between gap-2 ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setLiionConfig((s) => ({ ...s, connectorId: item.id }))}
                            className="flex-1 text-left px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {item.name}
                            </span>
                            <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums shrink-0">
                              ≤{item.maxRecommendedAmps}A · +€{item.price}
                            </span>
                          </button>
                          {isEditMode && (
                            <div className="flex items-center gap-1 pr-2.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionConnector',
                                    isNew: true,
                                    value: {
                                      ...item,
                                      id: `conn-${Date.now()}`,
                                      name: `${item.name} (Copy)`,
                                    },
                                  })
                                }
                                className="p-1 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                                title={nl ? 'Dupliceren' : 'Duplicate'}
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionConnector',
                                    isNew: false,
                                    value: item,
                                  })
                                }
                                className="p-1 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                                title={nl ? 'Bewerk' : 'Edit'}
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              {effectiveConnectors.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteClick(delKey, () => {
                                      const next = effectiveConnectors.filter(
                                        (cn) => cn.id !== item.id
                                      );
                                      updateConfiguratorOverrides({ liionConnectors: next });
                                      if (liionConfig.connectorId === item.id && next[0]) {
                                        setLiionConfig((s) => ({
                                          ...s,
                                          connectorId: next[0].id,
                                        }));
                                      }
                                    })
                                  }
                                  className="p-1 text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                  title={
                                    confirmDeleteKey === delKey
                                      ? nl
                                        ? 'Klik nogmaals om te verwijderen'
                                        : 'Click again to confirm'
                                      : nl
                                      ? 'Verwijderen'
                                      : 'Remove'
                                  }
                                >
                                  {confirmDeleteKey === delKey ? (
                                    <span className="text-[10px] font-semibold text-[#DC2626]">
                                      {nl ? 'Ok?' : 'Del?'}
                                    </span>
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <EditableText
                      as="h2"
                      editKey="configurator.liion.wireGauge"
                      value={t.configurator.liion.wireGauge}
                      className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditorPayload({
                            kind: 'liionWireGauge',
                            isNew: true,
                            value: {
                              id: `awg-${Date.now()}`,
                              name: '',
                              awg: 12,
                              maxRecommendedAmps: 65,
                              price: 4,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{nl ? 'Kabel' : 'Add Wire'}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {effectiveWireGauges.map((item) => {
                      const selected = packMetrics.wireGauge.id === item.id;
                      const delKey = `wire-${item.id}`;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg transition-colors flex items-center justify-between gap-2 ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setLiionConfig((s) => ({ ...s, wireGaugeId: item.id }))}
                            className="flex-1 text-left px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {item.name}
                            </span>
                            <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums shrink-0">
                              ≤{item.maxRecommendedAmps}A · +€{item.price}
                            </span>
                          </button>
                          {isEditMode && (
                            <div className="flex items-center gap-1 pr-2.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionWireGauge',
                                    isNew: true,
                                    value: {
                                      ...item,
                                      id: `awg-${Date.now()}`,
                                      name: `${item.name} (Copy)`,
                                    },
                                  })
                                }
                                className="p-1 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                                title={nl ? 'Dupliceren' : 'Duplicate'}
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorPayload({
                                    kind: 'liionWireGauge',
                                    isNew: false,
                                    value: item,
                                  })
                                }
                                className="p-1 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                                title={nl ? 'Bewerk' : 'Edit'}
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              {effectiveWireGauges.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteClick(delKey, () => {
                                      const next = effectiveWireGauges.filter(
                                        (wg) => wg.id !== item.id
                                      );
                                      updateConfiguratorOverrides({ liionWireGauges: next });
                                      if (liionConfig.wireGaugeId === item.id && next[0]) {
                                        setLiionConfig((s) => ({
                                          ...s,
                                          wireGaugeId: next[0].id,
                                        }));
                                      }
                                    })
                                  }
                                  className="p-1 text-[#737780] hover:text-[#DC2626] cursor-pointer"
                                  title={
                                    confirmDeleteKey === delKey
                                      ? nl
                                        ? 'Klik nogmaals om te verwijderen'
                                        : 'Click again to confirm'
                                      : nl
                                      ? 'Verwijderen'
                                      : 'Remove'
                                  }
                                >
                                  {confirmDeleteKey === delKey ? (
                                    <span className="text-[10px] font-semibold text-[#DC2626]">
                                      {nl ? 'Ok?' : 'Del?'}
                                    </span>
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 08 BMS & Thermal Monitoring */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <EditableText
                    as="h2"
                    editKey="configurator.liion.protection"
                    value={t.configurator.liion.protection}
                    className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditorPayload({
                          kind: 'liionBms',
                          isNew: true,
                          value: {
                            id: `bms-${Date.now()}`,
                            name: { en: '', nl: '' },
                            detail: { en: '', nl: '' },
                            price: 25,
                            weightG: 30,
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-dashed border-[#D94E1F] text-[#D94E1F] hover:bg-[#FFF8F5] dark:hover:bg-[#241A17] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{nl ? 'BMS' : 'Add BMS'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {effectiveBmsOptions.map((item) => {
                    const selected = packMetrics.bms.id === item.id;
                    const delKey = `bms-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl transition-colors flex flex-col ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setLiionConfig((s) => ({ ...s, bmsId: item.id }))}
                          className="w-full text-left p-3.5 flex-1 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {item.name[locale]}
                            </span>
                            <span className="font-mono text-xs text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                              +€{item.price}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                            {item.detail[locale]}
                          </div>
                        </button>
                        {isEditMode && (
                          <div className="px-3 py-1.5 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2 bg-[#F6F6F4]/70 dark:bg-[#121417] rounded-b-xl">
                            <button
                              type="button"
                              onClick={() =>
                                setEditorPayload({
                                  kind: 'liionBms',
                                  isNew: true,
                                  value: {
                                    ...item,
                                    id: `bms-${Date.now()}`,
                                    name: {
                                      en: `${item.name.en} (Copy)`,
                                      nl: `${item.name.nl || item.name.en} (Kopie)`,
                                    },
                                    detail: { ...item.detail },
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{nl ? 'Dupliceer' : 'Duplicate'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditorPayload({
                                  kind: 'liionBms',
                                  isNew: false,
                                  value: item,
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#D94E1F] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>{nl ? 'Bewerk' : 'Edit'}</span>
                            </button>
                            {effectiveBmsOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteClick(delKey, () => {
                                    const next = effectiveBmsOptions.filter(
                                      (b) => b.id !== item.id
                                    );
                                    updateConfiguratorOverrides({ liionBmsOptions: next });
                                    if (liionConfig.bmsId === item.id && next[0]) {
                                      setLiionConfig((s) => ({ ...s, bmsId: next[0].id }));
                                    }
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737780] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>
                                  {confirmDeleteKey === delKey
                                    ? nl
                                      ? 'Bevestig?'
                                      : 'Confirm?'
                                    : nl
                                    ? 'Verwijder'
                                    : 'Remove'}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pack Notes */}
              <div>
                <label
                  htmlFor="pack-notes"
                  className="block text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2"
                >
                  <EditableText
                    as="span"
                    editKey="configurator.liion.packNotes"
                    value={t.configurator.liion.packNotes}
                  />
                </label>
                <textarea
                  id="pack-notes"
                  rows={2}
                  value={liionConfig.notes}
                  onChange={(e) => setLiionConfig((s) => ({ ...s, notes: e.target.value }))}
                  placeholder={t.configurator.liion.packNotesPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg text-[#111214] dark:text-[#F2F3F5] placeholder:text-[#737780] dark:placeholder:text-[#7E838C] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>
            </div>

            {/* Sticky Pack Electrical Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#ECECE8] dark:border-[#24272D]">
                <EditableText
                  as="h2"
                  editKey="configurator.liion.summaryTitle"
                  value={t.configurator.liion.summaryTitle}
                  className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
                />
                <span className="font-mono text-xs font-medium text-[#D94E1F] tabular-nums">
                  {liionConfig.series}S{liionConfig.parallel}P
                </span>
              </div>

              {/* Dynamic Cell Topology Matrix SVG */}
              <div className="my-5 bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg p-4 flex flex-col items-center">
                <svg
                  viewBox="0 0 280 140"
                  className="w-full max-w-[260px] h-auto text-[#111214] dark:text-[#E5E7EB]"
                  aria-hidden="true"
                >
                  {(() => {
                    if (packMetrics.effectiveShape === 'triangle' && packMetrics.triSide) {
                      const k = packMetrics.triSide;
                      const sqrt3Over2 = Math.sqrt(3) / 2;
                      const maxRFromW = 244 / ((k - 1) * 2.18 + 2);
                      const maxRFromH = 112 / ((k - 1) * 2.18 * sqrt3Over2 + 2);
                      const r = Math.max(0.9, Math.min(14, maxRFromW, maxRFromH));
                      const spacing = r * 2.18;
                      const rowStepY = spacing * sqrt3Over2;
                      const spanH = (k - 1) * rowStepY;
                      const bottomY = 70 + spanH / 2;
                      const triNodes = buildTriangleTopology(k, liionConfig.parallel);

                      return (
                        <g>
                          {triNodes.map((node) => {
                            const cx = 140 + (node.col - (node.rowCount - 1) / 2) * spacing;
                            const cy = bottomY - node.row * rowStepY;
                            return (
                              <g key={`summary-tri-${node.row}-${node.col}`}>
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r={r}
                                  className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-current"
                                  strokeWidth={Math.max(0.6, Math.min(1.5, r * 0.16))}
                                />
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r={Math.max(0.4, r * 0.34)}
                                  className={node.positiveUp ? 'fill-[#D94E1F]' : 'fill-current'}
                                />
                              </g>
                            );
                          })}
                        </g>
                      );
                    }

                    const cols = packMetrics.activePair.x;
                    const rows = packMetrics.activePair.y;
                    const maxRFromW = 244 / ((cols - 1) * 2.25 + 2);
                    const maxRFromH = 112 / ((rows - 1) * 2.25 + 2);
                    const r = Math.max(0.9, Math.min(12, maxRFromW, maxRFromH));
                    const spacing = r * 2.25;
                    const totalW = (cols - 1) * spacing;
                    const totalH = (rows - 1) * spacing;
                    const startX = 140 - totalW / 2;
                    const startY = 70 - totalH / 2;

                    const { nodes } = buildPackTopology(cols, rows, liionConfig.parallel);

                    return (
                      <g>
                        {nodes.map((node) => {
                          const cx = startX + node.c * spacing;
                          const cy = startY + node.r * spacing;
                          return (
                            <g key={`${node.c}-${node.r}`}>
                              <circle
                                cx={cx}
                                cy={cy}
                                r={r}
                                className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-current"
                                strokeWidth={Math.max(0.6, Math.min(1.5, r * 0.16))}
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={Math.max(0.4, r * 0.34)}
                                className={node.positiveUp ? 'fill-[#D94E1F]' : 'fill-current'}
                              />
                            </g>
                          );
                        })}
                      </g>
                    );
                  })()}
                </svg>
                <span className="font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0] mt-1 tabular-nums text-center">
                  {packMetrics.effectiveShape === 'triangle'
                    ? `△ ${packMetrics.triRowsPattern}`
                    : `${packMetrics.activePair.x}×${packMetrics.activePair.y}`}{' '}
                  · {packMetrics.totalCells} × {packMetrics.cell.format} · {packMetrics.connector.name} ·{' '}
                  {packMetrics.wireGauge.name}
                </span>
              </div>

              {(packMetrics.connectorAmpWarning ||
                packMetrics.wireAmpWarning ||
                packMetrics.voltageWarning) && (
                <div className="mb-4 p-3 rounded-lg bg-[#FEF3C7] dark:bg-[#78350F]/30 border border-[#F59E0B]/40 text-xs text-[#92400E] dark:text-[#FCD34D] space-y-1.5">
                  {packMetrics.connectorAmpWarning && (
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {t.configurator.liion.ampWarning} ({packMetrics.maxContinuousA}A &gt;{' '}
                        {packMetrics.connector.maxRecommendedAmps}A)
                      </span>
                    </div>
                  )}
                  {packMetrics.wireAmpWarning && (
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {t.configurator.liion.wireAmpWarning} ({packMetrics.maxContinuousA}A &gt;{' '}
                        {packMetrics.wireGauge.maxRecommendedAmps}A)
                      </span>
                    </div>
                  )}
                  {packMetrics.voltageWarning && (
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{t.configurator.liion.voltageWarning}</span>
                    </div>
                  )}
                </div>
              )}

              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.nominalVoltage}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.nominalVoltage} V
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.chargeCutoff}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.maxVoltage}V / {packMetrics.minVoltage}V
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.capacity}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.capacityMah.toLocaleString()} mAh
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.energy}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.energyWh} Wh
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.maxContinuous}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.maxContinuousA} A
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.estWeight}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    ~{packMetrics.estWeightG} g
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.estDimensions}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {packMetrics.dimensions}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-[#D8D8D2] dark:border-[#2B2F36] flex items-baseline justify-between">
                <div>
                  <div className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.liion.totalPrice}
                  </div>
                  <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                    {t.modal.vatIncluded}
                  </div>
                </div>
                <div className="font-mono text-2xl font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  € {packMetrics.totalPrice.toFixed(2)}
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddPack}
                  className={`w-full py-3 px-5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] ${
                    addedBanner === 'liion'
                      ? 'bg-[#15803D] text-[#FFFFFF]'
                      : 'bg-[#D94E1F] text-[#FFFFFF] hover:bg-[#BF4117]'
                  }`}
                >
                  {addedBanner === 'liion' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.catalog.addedFeedback}</span>
                    </>
                  ) : (
                    <span>{t.configurator.liion.addPack}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenQuoteModal(
                      `${t.configurator.liion.customPackTitle} (${liionConfig.series}S${liionConfig.parallel}P ${packMetrics.cell.name})`,
                      buildPackSpecLines()
                    )
                  }
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-medium text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
                >
                  {t.configurator.liion.requestQuote}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfiguratorOptionModal
        locale={locale}
        payload={editorPayload}
        onClose={() => setEditorPayload(null)}
        onSave={handleSaveEditorModal}
      />
    </section>
  );
};

