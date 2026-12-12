import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { EditableText } from './EditableText';
import { Dictionary } from '../i18n';
import {
  CartItem,
  DroneConfigState,
  DronePropStyle,
  LiIonConfigState,
  Locale,
  Product,
} from '../types';
import {
  droneCellCounts,
  dronePropSizes,
  droneTuningOptions,
  getSupportedCellsForPropSize,
  getSupportedPropSizesForStyle,
  liionBmsOptions,
  liionCells,
  liionConnectors,
} from '../data/catalog';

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
}

export const ConfiguratorStudio: React.FC<ConfiguratorStudioProps> = ({
  locale,
  t,
  mode,
  products,
  onAddConfiguredItem,
  onOpenQuoteModal,
}) => {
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
    connectorId: 'xt60',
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

  const handleDroneStyleChange = (style: DronePropStyle) => {
    setDroneConfig((prev) => {
      const validSizes = getSupportedPropSizesForStyle(style);
      let nextSize = prev.propSize;
      if (!validSizes.includes(nextSize)) {
        nextSize = validSizes.reduce((best, s) =>
          Math.abs(s - prev.propSize) < Math.abs(best - prev.propSize) ? s : best
        );
      }
      const validCells = getSupportedCellsForPropSize(nextSize);
      const nextCells = validCells.includes(prev.cellCount)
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
      const validCells = getSupportedCellsForPropSize(size);
      let nextCells = prev.cellCount;
      if (!validCells.includes(nextCells)) {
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
    const supportedPropSizes = getSupportedPropSizesForStyle(droneConfig.propStyle);
    const supportedCells = getSupportedCellsForPropSize(droneConfig.propSize);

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
      droneTuningOptions.find((tn) => tn.id === droneConfig.tuningId) ?? droneTuningOptions[0];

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
  }, [catalogDroneParts, droneConfig]);

  const filteredCells = useMemo(
    () => liionCells.filter((c) => c.format === liionConfig.cellFormat),
    [liionConfig.cellFormat]
  );

  const packMetrics = useMemo(() => {
    const cell =
      filteredCells.find((c) => c.id === liionConfig.cellId) ??
      filteredCells[0] ??
      liionCells[0];
    const connector =
      liionConnectors.find((cn) => cn.id === liionConfig.connectorId) ?? liionConnectors[1];
    const bms = liionBmsOptions.find((b) => b.id === liionConfig.bmsId) ?? liionBmsOptions[0];

    const totalCells = liionConfig.series * liionConfig.parallel;
    const factorPairs = getGridFactorPairs(totalCells);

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
    const dimW = Math.round(activePair.x * d + 4);
    const dimH = Math.round(activePair.y * d + 4);

    // Extreme single-row/column bridges require slightly longer folding busbars
    const layoutComplexityExtra = activePair.x === 1 || activePair.y === 1 ? 4 : 0;
    const laborAndBusbar = 22 + totalCells * 1.4;
    const totalPrice = Math.round(
      totalCells * cell.unitPrice +
        laborAndBusbar +
        layoutComplexityExtra +
        connector.price +
        bms.price
    );

    const ampWarning = maxContinuousA > connector.maxRecommendedAmps;
    const voltageWarning = liionConfig.series > 6;

    return {
      cell,
      connector,
      bms,
      totalCells,
      factorPairs,
      activePairIndex,
      activePair,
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
      ampWarning,
      voltageWarning,
    };
  }, [filteredCells, liionConfig]);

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
      label: 'Grid',
      value: `X=${packMetrics.activePair.x}, Y=${packMetrics.activePair.y} (${packMetrics.dimensions})`,
    },
    { label: 'Plug', value: packMetrics.connector.name },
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
      subtitle: `${packMetrics.cell.name} · ${packMetrics.capacityMah} mAh · ${packMetrics.connector.name}`,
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
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.drone.propStyle}
                </h2>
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
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.drone.propSize}
                </h2>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {dronePropSizes.map((size) => {
                    const supported = droneMetrics.supportedPropSizes.includes(size);
                    const selected = droneConfig.propSize === size;
                    return (
                      <button
                        key={size}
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
                    );
                  })}
                </div>
              </div>

              {/* 03 Cell Count */}
              <div>
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.drone.cellCount}
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {droneCellCounts.map((cells) => {
                    const supported = droneMetrics.supportedCells.includes(cells);
                    const selected = droneConfig.cellCount === cells;
                    return (
                      <button
                        key={cells}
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
                    );
                  })}
                </div>
              </div>

              {/* 04 Video System (including None) */}
              <div>
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.drone.videoSystem}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {catalogDroneParts.videoSystems.map((item) => {
                    const supported = droneConfig.propSize >= item.minPropSize;
                    const selected = droneMetrics.video.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!supported}
                        onClick={() => setDroneConfig((s) => ({ ...s, videoId: item.id }))}
                        className={`text-left p-4 rounded-xl transition-colors ${
                          !supported
                            ? 'bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] opacity-50 cursor-not-allowed'
                            : `cursor-pointer ${cardBase} ${selected ? cardSelected : cardIdle}`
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
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#ECECE8] dark:border-[#24272D]" />

              {/* 05 Compatible Frames */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.configurator.drone.frames}
                  </h2>
                  <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    {droneMetrics.compatibleFrames.length} {t.configurator.drone.compatibleLabel}
                  </span>
                </div>
                {droneMetrics.compatibleFrames.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleFrames}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {droneMetrics.compatibleFrames.map((item) => {
                      const selected = droneMetrics.frame?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, frameId: item.id }))}
                          className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 06 Compatible Motors */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.configurator.drone.motors}
                  </h2>
                  <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    {droneMetrics.compatibleMotors.length} {t.configurator.drone.compatibleLabel}
                  </span>
                </div>
                {droneMetrics.compatibleMotors.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleMotors}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {droneMetrics.compatibleMotors.map((item) => {
                      const selected = droneMetrics.motor?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, motorId: item.id }))}
                          className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 07 Compatible Props */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.configurator.drone.props}
                  </h2>
                  <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    {droneConfig.propSize.toFixed(1)}" · {droneMetrics.compatibleProps.length}{' '}
                    {t.configurator.drone.compatibleLabel}
                  </span>
                </div>
                {droneMetrics.compatibleProps.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.configurator.drone.noCompatibleProps}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {droneMetrics.compatibleProps.map((item) => {
                      const selected = droneMetrics.prop?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, propId: item.id }))}
                          className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 08 Radio Link */}
              <div>
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.drone.radioLink}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {catalogDroneParts.rxOptions.map((item) => {
                    const selected = droneMetrics.rx?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDroneConfig((s) => ({ ...s, rxId: item.id }))}
                        className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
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
                    );
                  })}
                </div>
              </div>

              {/* 09 GPS & 10 Bench Tuning */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.drone.gpsModule}
                  </h2>
                  <div className="space-y-2.5">
                    {catalogDroneParts.gpsOptions.map((item) => {
                      const selected = droneMetrics.gps.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, gpsId: item.id }))}
                          className={`w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.drone.benchTuning}
                  </h2>
                  <div className="space-y-2.5">
                    {droneTuningOptions.map((item) => {
                      const selected = droneConfig.tuningId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDroneConfig((s) => ({ ...s, tuningId: item.id }))}
                          className={`w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                  {t.configurator.drone.pilotNotes}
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
                <h2 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.configurator.drone.summaryTitle}
                </h2>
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
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.liion.cellFormat}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['21700', '18650'] as const).map((fmt) => {
                    const selected = liionConfig.cellFormat === fmt;
                    const fmtCount = liionCells.filter((c) => c.format === fmt).length;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          const matching = liionCells.filter((c) => c.format === fmt);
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
                <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.configurator.liion.cellModel} ({liionConfig.cellFormat})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {filteredCells.map((cell) => {
                    const selected = packMetrics.cell.id === cell.id;
                    return (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => setLiionConfig((s) => ({ ...s, cellId: cell.id }))}
                        className={`text-left p-4 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                          selected ? cardSelected : cardIdle
                        }`}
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
                    );
                  })}
                </div>
              </div>

              {/* 03 Series & 04 Parallel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.liion.seriesCount}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 6, 8, 10, 12].map((sVal) => {
                      const selected = liionConfig.series === sVal;
                      return (
                        <button
                          key={sVal}
                          type="button"
                          onClick={() => setLiionConfig((s) => ({ ...s, series: sVal }))}
                          className={`py-2.5 px-2.5 rounded-lg border font-mono text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                            selected
                              ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                              : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280]'
                          }`}
                        >
                          {sVal}S ({(sVal * 3.7).toFixed(1)}V)
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.liion.parallelCount}
                  </h2>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((pVal) => {
                      const selected = liionConfig.parallel === pVal;
                      return (
                        <button
                          key={pVal}
                          type="button"
                          onClick={() => setLiionConfig((s) => ({ ...s, parallel: pVal }))}
                          className={`py-2.5 px-3 rounded-lg border font-mono text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                            selected
                              ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                              : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280]'
                          }`}
                        >
                          {pVal}P
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 05 Pack Form Factor Slider (X=n,Y=1 -> X=1,Y=n) */}
              <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      {t.configurator.liion.packShape}
                    </h2>
                    <p className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.configurator.liion.formFactorHint}
                    </p>
                  </div>
                  <div className="font-mono text-sm font-semibold text-[#D94E1F] tabular-nums">
                    {packMetrics.activePair.x} × {packMetrics.activePair.y}
                  </div>
                </div>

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

                {/* Live Pack Cross-Section Layout Diagram */}
                <div className="bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg p-4">
                  <svg
                    viewBox="0 0 360 170"
                    className="w-full max-w-[440px] mx-auto h-auto text-[#111214] dark:text-[#E5E7EB]"
                    role="img"
                    aria-label={`${packMetrics.activePair.x}x${packMetrics.activePair.y} ${packMetrics.cell.format}`}
                  >
                    {(() => {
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

              {/* 05 Connector & 06 Protection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.liion.connector}
                  </h2>
                  <div className="space-y-2">
                    {liionConnectors.map((item) => {
                      const selected = liionConfig.connectorId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLiionConfig((s) => ({ ...s, connectorId: item.id }))}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                            {item.name}
                          </span>
                          <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                            ≤{item.maxRecommendedAmps}A · +€{item.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                    {t.configurator.liion.protection}
                  </h2>
                  <div className="space-y-2.5">
                    {liionBmsOptions.map((item) => {
                      const selected = liionConfig.bmsId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLiionConfig((s) => ({ ...s, bmsId: item.id }))}
                          className={`w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer ${cardBase} ${
                            selected ? cardSelected : cardIdle
                          }`}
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
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Pack Notes */}
              <div>
                <label
                  htmlFor="pack-notes"
                  className="block text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2"
                >
                  {t.configurator.liion.packNotes}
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
                <h2 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.configurator.liion.summaryTitle}
                </h2>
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
                <span className="font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0] mt-1 tabular-nums">
                  {packMetrics.activePair.x}×{packMetrics.activePair.y} · {packMetrics.totalCells} ×{' '}
                  {packMetrics.cell.format} · {packMetrics.connector.name}
                </span>
              </div>

              {(packMetrics.ampWarning || packMetrics.voltageWarning) && (
                <div className="mb-4 p-3 rounded-lg bg-[#FEF3C7] dark:bg-[#78350F]/30 border border-[#F59E0B]/40 text-xs text-[#92400E] dark:text-[#FCD34D] space-y-1">
                  {packMetrics.ampWarning && (
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{t.configurator.liion.ampWarning}</span>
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
    </section>
  );
};
