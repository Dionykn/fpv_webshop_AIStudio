import React, { useMemo, useState } from 'react';
import { Cable, Flame, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Dictionary } from '../i18n';
import { Locale } from '../types';
import { EditableText } from './EditableText';

interface DiyToolsPageProps {
  locale: Locale;
  t: Dictionary;
}

type ToolTab = 'awg' | 'heatshrink' | 'busbar';

interface AwgSpec {
  awg: number;
  areaMm2: number;
  resMilliOhmPerM: number;
  siliconeContA: number;
  siliconeBurstA: number;
  pvcContA: number;
  pvcBurstA: number;
  plug: string;
}

const AWG_TABLE: AwgSpec[] = [
  { awg: 8, areaMm2: 8.37, resMilliOhmPerM: 2.06, siliconeContA: 135, siliconeBurstA: 210, pvcContA: 80, pvcBurstA: 130, plug: 'QS8 / AS150' },
  { awg: 10, areaMm2: 5.26, resMilliOhmPerM: 3.28, siliconeContA: 95, siliconeBurstA: 150, pvcContA: 55, pvcBurstA: 90, plug: 'XT90-S' },
  { awg: 12, areaMm2: 3.31, resMilliOhmPerM: 5.21, siliconeContA: 65, siliconeBurstA: 110, pvcContA: 40, pvcBurstA: 65, plug: 'XT60 / XT90' },
  { awg: 14, areaMm2: 2.08, resMilliOhmPerM: 8.29, siliconeContA: 45, siliconeBurstA: 75, pvcContA: 28, pvcBurstA: 45, plug: 'XT60 / XT30' },
  { awg: 16, areaMm2: 1.31, resMilliOhmPerM: 13.17, siliconeContA: 28, siliconeBurstA: 48, pvcContA: 18, pvcBurstA: 30, plug: 'XT30U' },
  { awg: 18, areaMm2: 0.82, resMilliOhmPerM: 20.95, siliconeContA: 18, siliconeBurstA: 30, pvcContA: 11, pvcBurstA: 20, plug: 'XT30 / JST' },
  { awg: 20, areaMm2: 0.52, resMilliOhmPerM: 33.31, siliconeContA: 11, siliconeBurstA: 18, pvcContA: 7, pvcBurstA: 12, plug: 'JST-RCY / GH' },
  { awg: 22, areaMm2: 0.33, resMilliOhmPerM: 52.96, siliconeContA: 6, siliconeBurstA: 10, pvcContA: 4, pvcBurstA: 7, plug: 'JST-XH / SH' },
];

interface CellDimensions {
  id: '18650' | '21700' | '26650';
  label: string;
  diameterMm: number;
  lengthMm: number;
}

const CELL_FORMATS: CellDimensions[] = [
  { id: '18650', label: '18650 (18.5 × 65.2 mm)', diameterMm: 18.5, lengthMm: 65.2 },
  { id: '21700', label: '21700 (21.5 × 70.2 mm)', diameterMm: 21.5, lengthMm: 70.2 },
  { id: '26650', label: '26650 (26.5 × 65.2 mm)', diameterMm: 26.5, lengthMm: 65.2 },
];

const COMMERCIAL_PVC_LAYFLAT_MM = [
  30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 95, 105, 115, 125, 135, 150, 165, 180, 200, 225, 250, 280, 320,
];

function getTriangularSide(totalCells: number): number | null {
  if (totalCells < 3) return null;
  const k = Math.floor((-1 + Math.sqrt(1 + 8 * totalCells)) / 2);
  return k >= 2 && (k * (k + 1)) / 2 === totalCells ? k : null;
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

function computeHeatShrinkMetrics(
  format: CellDimensions,
  series: number,
  parallel: number,
  stacking: 'brick' | 'flat' | 'inline' | 'triangle',
  spacer: 'bare' | 'holders'
) {
  const spacerPerCell = spacer === 'holders' ? 2.5 : 0.4;
  const endWrapMargin = spacer === 'holders' ? 4.0 : 2.5;
  const effectiveD = format.diameterMm + spacerPerCell;

  const triSide = stacking === 'triangle' ? getTriangularSide(series * parallel) : null;
  const isTriangle = triSide !== null;
  const triRowsPattern =
    triSide !== null ? Array.from({ length: triSide }, (_, idx) => triSide - idx).join('+') : '';

  let cols = series;
  let rows = parallel;
  let lengthCells = 1;

  if (isTriangle && triSide !== null) {
    cols = triSide;
    rows = triSide;
  } else if (stacking === 'brick') {
    if (series >= 4 && parallel === 1) {
      cols = Math.ceil(series / 2);
      rows = 2;
    } else if (series >= 4 && parallel >= 2) {
      cols = Math.ceil(series / 2);
      rows = 2 * parallel;
    }
  } else if (stacking === 'inline') {
    if (series >= 4) {
      lengthCells = 2;
      cols = Math.ceil(series / 2);
      rows = parallel;
    }
  }

  const lengthMm = Math.round(format.lengthMm * lengthCells + (lengthCells - 1) * 2 + 4);
  const widthMm =
    isTriangle && triSide !== null
      ? Math.round(triSide * effectiveD + endWrapMargin)
      : Math.round(cols * effectiveD + endWrapMargin);
  const heightMm =
    isTriangle && triSide !== null
      ? Math.round(effectiveD * (1 + ((triSide - 1) * Math.sqrt(3)) / 2) + endWrapMargin)
      : Math.round(rows * effectiveD + endWrapMargin);

  // Exact convex-hull perimeter for an equilateral triangular bundle of cylinders
  const perimeterMm =
    isTriangle && triSide !== null
      ? Math.round(3 * (triSide - 1) * effectiveD + Math.PI * effectiveD + Math.PI * endWrapMargin)
      : 2 * (widthMm + heightMm);
  const minLayFlatMm = Math.ceil(perimeterMm / 2);
  // Commercial PVC shrinks ~40-48% horizontally; give +8% clearance (min +6mm) so pack slides in cleanly over busbars/fishpaper
  const targetWithClearanceMm = Math.ceil(minLayFlatMm * 1.08 + 4);
  const recommendedLayFlatMm =
    COMMERCIAL_PVC_LAYFLAT_MM.find((size) => size >= targetWithClearanceMm) ??
    Math.ceil(targetWithClearanceMm / 10) * 10;

  const cutLengthMm = lengthMm + 28; // +14mm fold-over per end

  const busbarRec =
    parallel === 1
      ? '0.15 × 8 mm Pure Nickel'
      : parallel === 2
      ? '0.15 × 10 mm Cu-Ni Sandwich'
      : '0.20 × 12 mm Cu-Ni Sandwich (2-layer)';

  return {
    isTriangle,
    triSide,
    triRowsPattern,
    cols,
    rows,
    lengthCells,
    lengthMm,
    widthMm,
    heightMm,
    perimeterMm,
    minLayFlatMm,
    recommendedLayFlatMm,
    cutLengthMm,
    busbarRec,
  };
}

export const DiyToolsPage: React.FC<DiyToolsPageProps> = ({ t }) => {
  const [activeTab, setActiveTab] = useState<ToolTab>('awg');

  // Tool 1: Current vs AWG state
  const [contAmps, setContAmps] = useState<number>(45);
  const [burstAmps, setBurstAmps] = useState<number>(80);
  const [leadLengthCm, setLeadLengthCm] = useState<number>(30);
  const [sysVoltage, setSysVoltage] = useState<number>(22.2);
  const [jacket, setJacket] = useState<'silicone' | 'pvc'>('silicone');

  // Tool 2: Pack vs Heat-Shrink state
  const [cellFormatId, setCellFormatId] = useState<'18650' | '21700' | '26650'>('21700');
  const [series, setSeries] = useState<number>(6);
  const [parallel, setParallel] = useState<number>(2);
  const [stacking, setStacking] = useState<'brick' | 'flat' | 'inline' | 'triangle'>('brick');
  const [spacer, setSpacer] = useState<'bare' | 'holders'>('bare');

  // Tool 3: Busbar Ampacity state
  const [busMaterial, setBusMaterial] = useState<'nickel' | 'sandwich' | 'copper'>('sandwich');
  const [busThickness, setBusThickness] = useState<number>(0.15);
  const [busWidth, setBusWidth] = useState<number>(10);
  const [busLayers, setBusLayers] = useState<number>(1);
  const [busTargetAmps, setBusTargetAmps] = useState<number>(60);

  // Derived AWG Calculation
  const awgResult = useMemo(() => {
    // Pick smallest wire (highest AWG number) whose continuous AND burst ratings satisfy load
    const orderedAsc = [...AWG_TABLE].sort((a, b) => b.awg - a.awg); // 22 -> 8
    const match =
      orderedAsc.find((row) => {
        const contCap = jacket === 'silicone' ? row.siliconeContA : row.pvcContA;
        const burstCap = jacket === 'silicone' ? row.siliconeBurstA : row.pvcBurstA;
        return contCap >= contAmps && burstCap >= burstAmps;
      }) ?? AWG_TABLE[0];

    const lengthM = leadLengthCm / 100;
    const wireResistanceOhm = (match.resMilliOhmPerM / 1000) * lengthM;
    const voltageDropV = contAmps * wireResistanceOhm;
    const dropPct = sysVoltage > 0 ? (voltageDropV / sysVoltage) * 100 : 0;
    const powerLossW = contAmps * contAmps * wireResistanceOhm;

    return {
      match,
      voltageDropV,
      dropPct,
      powerLossW,
      lengthM,
    };
  }, [contAmps, burstAmps, leadLengthCm, sysVoltage, jacket]);

  // Derived Heat-Shrink Calculation
  const selectedCellFormat =
    CELL_FORMATS.find((f) => f.id === cellFormatId) ?? CELL_FORMATS[1];

  const currentTriSide = getTriangularSide(series * parallel);

  const shrinkResult = useMemo(
    () => computeHeatShrinkMetrics(selectedCellFormat, series, parallel, stacking, spacer),
    [selectedCellFormat, series, parallel, stacking, spacer]
  );

  // Quick reference table rows
  const quickShrinkRows = useMemo(() => {
    const presets: Array<{
      s: number;
      p: number;
      fmt: '18650' | '21700';
      stack: 'brick' | 'flat' | 'inline' | 'triangle';
    }> = [
      { s: 3, p: 1, fmt: '18650', stack: 'triangle' },
      { s: 3, p: 1, fmt: '21700', stack: 'triangle' },
      { s: 2, p: 2, fmt: '18650', stack: 'flat' },
      { s: 4, p: 1, fmt: '18650', stack: 'flat' },
      { s: 4, p: 2, fmt: '21700', stack: 'brick' },
      { s: 6, p: 1, fmt: '21700', stack: 'triangle' },
      { s: 6, p: 2, fmt: '21700', stack: 'brick' },
      { s: 6, p: 3, fmt: '21700', stack: 'brick' },
      { s: 8, p: 2, fmt: '21700', stack: 'brick' },
      { s: 12, p: 2, fmt: '21700', stack: 'brick' },
    ];
    return presets.map((pr) => {
      const fmtObj = CELL_FORMATS.find((c) => c.id === pr.fmt)!;
      const calc = computeHeatShrinkMetrics(fmtObj, pr.s, pr.p, pr.stack, 'bare');
      return { ...pr, calc };
    });
  }, []);

  // Derived Busbar Ampacity Calculation
  const busbarResult = useMemo(() => {
    const totalThickness = busThickness * busLayers;
    const areaMm2 = busWidth * totalThickness;
    // Conservative continuous ampacity density (~13 A/mm² for pure Ni, ~32 A/mm² for Cu, ~24 A/mm² for Cu-Ni sandwich)
    const ampPerMm2 =
      busMaterial === 'nickel' ? 13 : busMaterial === 'copper' ? 32 : 24;
    const resistivityMilliOhmMm =
      busMaterial === 'nickel' ? 0.0699 : busMaterial === 'copper' ? 0.0172 : 0.026;

    const maxContAmps = Math.round(areaMm2 * ampPerMm2);
    // R per cm (10mm): rho(mOhm*mm) * 10 / area(mm2)
    const resistancePerCmMilliOhm = (resistivityMilliOhmMm * 10) / Math.max(0.1, areaMm2);
    const withinMargin = maxContAmps >= busTargetAmps;

    const weldGuidance =
      busMaterial === 'nickel'
        ? `${Math.round(busThickness * 28)} ms @ ${Math.round(550 + busThickness * 1400)} A`
        : `${Math.round(busThickness * 42)} ms dual-pulse @ 850–1100 A`;

    return {
      areaMm2,
      maxContAmps,
      resistancePerCmMilliOhm,
      withinMargin,
      weldGuidance,
    };
  }, [busMaterial, busThickness, busWidth, busLayers, busTargetAmps]);

  const inputClass =
    'w-full px-3 py-2 text-sm font-mono bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <EditableText
              as="h1"
              editKey="tools.pageTitle"
              value={t.tools.pageTitle}
              className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
            />
            <EditableText
              as="p"
              multiline
              editKey="tools.pageSubtitle"
              value={t.tools.pageSubtitle}
              className="mt-3 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
            />
          </div>

          {/* Tool Selector Tabs */}
          <div
            role="tablist"
            aria-label={t.tools.pageTitle}
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'awg'}
              onClick={() => setActiveTab('awg')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'awg'
                  ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                  : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
              }`}
            >
              <Cable className="w-3.5 h-3.5" />
              <span>{t.tools.tabs.awg}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'heatshrink'}
              onClick={() => setActiveTab('heatshrink')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'heatshrink'
                  ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                  : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{t.tools.tabs.heatshrink}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'busbar'}
              onClick={() => setActiveTab('busbar')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'busbar'
                  ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                  : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.tools.tabs.busbar}</span>
            </button>
          </div>
        </div>

        {/* TOOL 1: CURRENT VS. AWG WIRE CALCULATOR */}
        {activeTab === 'awg' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Inputs */}
              <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 space-y-6">
                <div>
                  <EditableText
                    as="h2"
                    editKey="tools.awg.title"
                    value={t.tools.awg.title}
                    className="text-lg font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    editKey="tools.awg.subtitle"
                    value={t.tools.awg.subtitle}
                    className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                        <EditableText
                          as="span"
                          editKey="tools.awg.continuousAmps"
                          value={t.tools.awg.continuousAmps}
                        />
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#D94E1F] tabular-nums">
                        {contAmps} A
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={135}
                      step={5}
                      value={contAmps}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setContAmps(val);
                        if (burstAmps < val) setBurstAmps(val);
                      }}
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={contAmps}
                      onChange={(e) => setContAmps(Math.max(1, Number(e.target.value) || 1))}
                      className={`${inputClass} mt-2`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                        <EditableText
                          as="span"
                          editKey="tools.awg.burstAmps"
                          value={t.tools.awg.burstAmps}
                        />
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                        {burstAmps} A
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={210}
                      step={5}
                      value={burstAmps}
                      onChange={(e) => setBurstAmps(Number(e.target.value))}
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <input
                      type="number"
                      min={1}
                      max={250}
                      value={burstAmps}
                      onChange={(e) => setBurstAmps(Math.max(1, Number(e.target.value) || 1))}
                      className={`${inputClass} mt-2`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                      <EditableText
                        as="span"
                        editKey="tools.awg.leadLengthCm"
                        value={t.tools.awg.leadLengthCm}
                      />
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={leadLengthCm}
                      onChange={(e) => setLeadLengthCm(Math.max(1, Number(e.target.value) || 1))}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                      <EditableText
                        as="span"
                        editKey="tools.awg.systemVoltage"
                        value={t.tools.awg.systemVoltage}
                      />
                    </label>
                    <select
                      value={sysVoltage}
                      onChange={(e) => setSysVoltage(Number(e.target.value))}
                      className={inputClass}
                    >
                      <option value={11.1}>3S Li-Ion / LiPo (11.1V)</option>
                      <option value={14.8}>4S Li-Ion / LiPo (14.8V)</option>
                      <option value={22.2}>6S Li-Ion / LiPo (22.2V)</option>
                      <option value={29.6}>8S Li-Ion / LiPo (29.6V)</option>
                      <option value={44.4}>12S Pack (44.4V)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-2">
                    <EditableText
                      as="span"
                      editKey="tools.awg.jacketType"
                      value={t.tools.awg.jacketType}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setJacket('silicone')}
                      className={`p-3 text-left rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        jacket === 'silicone'
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                      }`}
                    >
                      {t.tools.awg.jacketSilicone}
                    </button>
                    <button
                      type="button"
                      onClick={() => setJacket('pvc')}
                      className={`p-3 text-left rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        jacket === 'pvc'
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                      }`}
                    >
                      {t.tools.awg.jacketPvc}
                    </button>
                  </div>
                </div>
              </div>

              {/* Output Readout */}
              <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6">
                <div className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                  {t.tools.awg.recommendedGauge}
                </div>
                <div className="mt-2 flex items-baseline gap-3 pb-5 border-b border-[#ECECE8] dark:border-[#24272D]">
                  <span className="font-display text-4xl font-bold text-[#D94E1F] tabular-nums">
                    {awgResult.match.awg} AWG
                  </span>
                  <span className="font-mono text-sm text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    ({awgResult.match.areaMm2.toFixed(2)} mm²)
                  </span>
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.tools.awg.recommendedPlug}</dt>
                    <dd className="font-mono font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      {awgResult.match.plug}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.tools.awg.crossSection}</dt>
                    <dd className="font-mono text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {awgResult.match.areaMm2.toFixed(2)} mm²
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.tools.awg.voltageDrop}</dt>
                    <dd className="font-mono text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {awgResult.voltageDropV.toFixed(3)} V ({awgResult.dropPct.toFixed(2)}%)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{t.tools.awg.powerLoss}</dt>
                    <dd className="font-mono text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {awgResult.powerLossW.toFixed(2)} W
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Full AWG Reference Table */}
            <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                <h3 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.tools.awg.tableTitle}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] text-xs font-semibold text-[#4B4E54] dark:text-[#A4A8B0]">
                      <th className="py-3 px-4">{t.tools.awg.colAwg}</th>
                      <th className="py-3 px-4">{t.tools.awg.colMm2}</th>
                      <th className="py-3 px-4">{t.tools.awg.colCont}</th>
                      <th className="py-3 px-4">{t.tools.awg.colBurst}</th>
                      <th className="py-3 px-4">{t.tools.awg.colRes}</th>
                      <th className="py-3 px-4">{t.tools.awg.colDrop}</th>
                      <th className="py-3 px-4">{t.tools.awg.colPlug}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECE8] dark:divide-[#24272D] font-mono text-xs tabular-nums">
                    {AWG_TABLE.map((row) => {
                      const isMatch = row.awg === awgResult.match.awg;
                      const cont = jacket === 'silicone' ? row.siliconeContA : row.pvcContA;
                      const burst = jacket === 'silicone' ? row.siliconeBurstA : row.pvcBurstA;
                      const dropAtLoad = contAmps * (row.resMilliOhmPerM / 1000) * (leadLengthCm / 100);
                      return (
                        <tr
                          key={row.awg}
                          className={
                            isMatch
                              ? 'bg-[#FFF5F1] dark:bg-[#2B1B17]/70 text-[#111214] dark:text-[#F2F3F5] font-semibold'
                              : 'text-[#4B4E54] dark:text-[#A4A8B0]'
                          }
                        >
                          <td className="py-3 px-4 text-[#111214] dark:text-[#F2F3F5]">
                            {row.awg} AWG{' '}
                            {isMatch && (
                              <span className="ml-2 text-[#D94E1F] font-sans">
                                · {t.tools.awg.recommendedTag}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">{row.areaMm2.toFixed(2)} mm²</td>
                          <td className="py-3 px-4">{cont} A</td>
                          <td className="py-3 px-4">{burst} A</td>
                          <td className="py-3 px-4">{row.resMilliOhmPerM.toFixed(2)} mΩ/m</td>
                          <td className="py-3 px-4">{dropAtLoad.toFixed(3)} V</td>
                          <td className="py-3 px-4 font-sans">{row.plug}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TOOL 2: LI-ION PACK VS. HEAT SHRINK SIZE CALCULATOR */}
        {activeTab === 'heatshrink' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Inputs */}
              <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 space-y-6">
                <div>
                  <EditableText
                    as="h2"
                    editKey="tools.heatshrink.title"
                    value={t.tools.heatshrink.title}
                    className="text-lg font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    editKey="tools.heatshrink.subtitle"
                    value={t.tools.heatshrink.subtitle}
                    className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]"
                  />
                </div>

                {/* Cell Format */}
                <div>
                  <div className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-2">
                    <EditableText
                      as="span"
                      editKey="tools.heatshrink.cellFormat"
                      value={t.tools.heatshrink.cellFormat}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {CELL_FORMATS.map((fmt) => {
                      const active = cellFormatId === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => setCellFormatId(fmt.id)}
                          className={`p-3 rounded-lg border text-left text-xs font-mono transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] font-semibold'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Series & Parallel Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="hs-series-slider"
                        className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]"
                      >
                        <EditableText
                          as="span"
                          editKey="tools.heatshrink.seriesLabel"
                          value={t.tools.heatshrink.seriesLabel}
                        />
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#D94E1F] tabular-nums">
                        {series}S ({(series * 3.7).toFixed(1)}V)
                      </span>
                    </div>
                    <input
                      id="hs-series-slider"
                      type="range"
                      min={1}
                      max={14}
                      step={1}
                      value={series}
                      onChange={(e) => {
                        const sVal = Number(e.target.value);
                        setSeries(sVal);
                        if (stacking === 'triangle' && !getTriangularSide(sVal * parallel)) {
                          setStacking('brick');
                        }
                      }}
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-1 font-mono text-[11px] text-[#737780] dark:text-[#8E939D] tabular-nums">
                      {[1, 3, 4, 6, 8, 10, 12, 14].map((sVal) => (
                        <button
                          key={sVal}
                          type="button"
                          onClick={() => {
                            setSeries(sVal);
                            if (stacking === 'triangle' && !getTriangularSide(sVal * parallel)) {
                              setStacking('brick');
                            }
                          }}
                          className={`px-1 py-0.5 rounded hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer ${
                            series === sVal ? 'text-[#D94E1F] font-semibold' : ''
                          }`}
                        >
                          {sVal}S
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="hs-parallel-slider"
                        className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]"
                      >
                        <EditableText
                          as="span"
                          editKey="tools.heatshrink.parallelLabel"
                          value={t.tools.heatshrink.parallelLabel}
                        />
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#D94E1F] tabular-nums">
                        {parallel}P ({series * parallel} cells)
                      </span>
                    </div>
                    <input
                      id="hs-parallel-slider"
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={parallel}
                      onChange={(e) => {
                        const pVal = Number(e.target.value);
                        setParallel(pVal);
                        if (stacking === 'triangle' && !getTriangularSide(series * pVal)) {
                          setStacking('brick');
                        }
                      }}
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-1 font-mono text-[11px] text-[#737780] dark:text-[#8E939D] tabular-nums">
                      {[1, 2, 3, 4, 5, 6].map((pVal) => (
                        <button
                          key={pVal}
                          type="button"
                          onClick={() => {
                            setParallel(pVal);
                            if (stacking === 'triangle' && !getTriangularSide(series * pVal)) {
                              setStacking('brick');
                            }
                          }}
                          className={`px-1 py-0.5 rounded hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer ${
                            parallel === pVal ? 'text-[#D94E1F] font-semibold' : ''
                          }`}
                        >
                          {pVal}P
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Stacking & Spacers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-2">
                      <EditableText
                        as="span"
                        editKey="tools.heatshrink.stackingLabel"
                        value={t.tools.heatshrink.stackingLabel}
                      />
                    </div>
                    <div className="space-y-2">
                      {(
                        [
                          { id: 'brick', label: t.tools.heatshrink.stackBrick, disabled: false },
                          { id: 'flat', label: t.tools.heatshrink.stackFlat, disabled: false },
                          { id: 'inline', label: t.tools.heatshrink.stackInline, disabled: false },
                          {
                            id: 'triangle',
                            label: t.tools.heatshrink.stackTriangle,
                            disabled: currentTriSide === null,
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={opt.disabled}
                          onClick={() => setStacking(opt.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                            opt.disabled
                              ? 'bg-[#F6F6F4] dark:bg-[#101113] text-[#9CA0A8] dark:text-[#525866] border-[#ECECE8] dark:border-[#24272D] opacity-60 cursor-not-allowed'
                              : stacking === opt.id
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] cursor-pointer'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] cursor-pointer'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {currentTriSide === null && (
                      <p className="mt-1.5 text-[11px] text-[#737780] dark:text-[#8E939D]">
                        {t.tools.heatshrink.triangleUnavailableHint}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-2">
                      <EditableText
                        as="span"
                        editKey="tools.heatshrink.spacerLabel"
                        value={t.tools.heatshrink.spacerLabel}
                      />
                    </div>
                    <div className="space-y-2">
                      {(
                        [
                          { id: 'bare', label: t.tools.heatshrink.spacerBare },
                          { id: 'holders', label: t.tools.heatshrink.spacerHolders },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSpacer(opt.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            spacer === opt.id
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Heat-Shrink Result & Cross-Section Preview */}
              <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.tools.heatshrink.recommendedWidth}
                  </span>
                  <span className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                    {series}S{parallel}P · {cellFormatId}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline gap-3 pb-4 border-b border-[#ECECE8] dark:border-[#24272D]">
                  <span className="font-display text-4xl font-bold text-[#D94E1F] tabular-nums">
                    {shrinkResult.recommendedLayFlatMm} mm
                  </span>
                  <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                    × {shrinkResult.cutLengthMm} mm
                  </span>
                </div>

                {/* Cross-Section SVG inside Shrink Sleeve */}
                <div className="my-5 bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg p-4 flex flex-col items-center">
                  <svg
                    viewBox="0 0 280 140"
                    className="w-full max-w-[260px] h-auto text-[#111214] dark:text-[#E5E7EB]"
                    aria-hidden="true"
                  >
                    {(() => {
                      if (shrinkResult.isTriangle && shrinkResult.triSide) {
                        const k = shrinkResult.triSide;
                        const sqrt3Over2 = Math.sqrt(3) / 2;
                        const maxR = 14;
                        const r = Math.min(
                          maxR,
                          Math.floor(Math.min(180 / (k * 2.15), 86 / (k * 2.15 * sqrt3Over2)))
                        );
                        const pitch = r * 2.15;
                        const rowStepY = pitch * sqrt3Over2;
                        const spanW = (k - 1) * pitch;
                        const spanH = (k - 1) * rowStepY;
                        const centerX = 140;
                        const centerY = 70;
                        const bottomY = centerY + spanH / 2;
                        const topY = centerY - spanH / 2;
                        const blX = centerX - spanW / 2;
                        const brX = centerX + spanW / 2;
                        const sleeveD = buildTriangleSleevePath(
                          centerX,
                          topY,
                          brX,
                          bottomY,
                          blX,
                          bottomY,
                          r + 6
                        );

                        return (
                          <g>
                            <path
                              d={sleeveD}
                              fill="none"
                              stroke="#D94E1F"
                              strokeWidth="2"
                              strokeDasharray="5 3"
                            />
                            {Array.from({ length: k }).map((_, rowIdx) => {
                              const rowCount = k - rowIdx;
                              return Array.from({ length: rowCount }).map((__, colIdx) => {
                                const cx = centerX + (colIdx - (rowCount - 1) / 2) * pitch;
                                const cy = bottomY - rowIdx * rowStepY;
                                return (
                                  <circle
                                    key={`hs-tri-${rowIdx}-${colIdx}`}
                                    cx={cx}
                                    cy={cy}
                                    r={r}
                                    className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-current"
                                    strokeWidth="1.4"
                                  />
                                );
                              });
                            })}
                          </g>
                        );
                      }

                      const cols = shrinkResult.cols;
                      const rows = shrinkResult.rows;
                      const maxR = 12;
                      const r = Math.min(
                        maxR,
                        Math.floor(Math.min(180 / (cols * 2.2), 86 / (rows * 2.2)))
                      );
                      const pitch = r * 2.18;
                      const gridW = cols * pitch;
                      const gridH = rows * pitch;
                      const startX = 140 - gridW / 2 + pitch / 2;
                      const startY = 70 - gridH / 2 + pitch / 2;

                      return (
                        <g>
                          {/* Shrink wrap perimeter */}
                          <rect
                            x={140 - gridW / 2 - 7}
                            y={70 - gridH / 2 - 7}
                            width={gridW + 14}
                            height={gridH + 14}
                            rx={8}
                            fill="none"
                            stroke="#D94E1F"
                            strokeWidth="2"
                            strokeDasharray="5 3"
                          />
                          {Array.from({ length: cols }).map((_, c) =>
                            Array.from({ length: rows }).map((__, rw) => (
                              <circle
                                key={`${c}-${rw}`}
                                cx={startX + c * pitch}
                                cy={startY + rw * pitch}
                                r={r}
                                className="fill-[#FFFFFF] dark:fill-[#181A1D] stroke-current"
                                strokeWidth="1.4"
                              />
                            ))
                          )}
                        </g>
                      );
                    })()}
                  </svg>
                  <span className="font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0] mt-1 tabular-nums">
                    {shrinkResult.isTriangle
                      ? `△ ${shrinkResult.triRowsPattern} (${t.tools.heatshrink.triangleLabel})`
                      : `${shrinkResult.cols} × ${shrinkResult.rows}`}{' '}
                    · {shrinkResult.perimeterMm} mm perimeter
                  </span>
                </div>

                <dl className="space-y-2 text-sm">
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.tools.heatshrink.coreDimensions}
                    </dt>
                    <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {shrinkResult.lengthMm} × {shrinkResult.widthMm} × {shrinkResult.heightMm} mm
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.tools.heatshrink.perimeter}
                    </dt>
                    <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {shrinkResult.perimeterMm} mm
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.tools.heatshrink.minLayFlat}
                    </dt>
                    <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {shrinkResult.minLayFlatMm} mm
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F1EE] dark:border-[#24272D]">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.tools.heatshrink.cutLength}
                    </dt>
                    <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {shrinkResult.cutLengthMm} mm
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.tools.heatshrink.suggestedBusbar}
                    </dt>
                    <dd className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] text-right">
                      {shrinkResult.busbarRec}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Common Configurations Reference Table */}
            <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                <h3 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.tools.heatshrink.referenceTitle}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] text-xs font-semibold text-[#4B4E54] dark:text-[#A4A8B0]">
                      <th className="py-3 px-4">{t.tools.heatshrink.colConfig}</th>
                      <th className="py-3 px-4">{t.tools.heatshrink.colFormat}</th>
                      <th className="py-3 px-4">{t.tools.heatshrink.colDims}</th>
                      <th className="py-3 px-4">{t.tools.heatshrink.colLayFlat}</th>
                      <th className="py-3 px-4">{t.tools.heatshrink.colCut}</th>
                      <th className="py-3 px-4 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECE8] dark:divide-[#24272D] font-mono text-xs tabular-nums">
                    {quickShrinkRows.map((row, idx) => (
                      <tr
                        key={idx}
                        onClick={() => {
                          setCellFormatId(row.fmt);
                          setSeries(row.s);
                          setParallel(row.p);
                          setStacking(row.stack);
                          setSpacer('bare');
                        }}
                        className="hover:bg-[#F6F6F4] dark:hover:bg-[#22252A]/60 cursor-pointer text-[#4B4E54] dark:text-[#A4A8B0]"
                      >
                        <td className="py-3 px-4 font-semibold text-[#111214] dark:text-[#F2F3F5]">
                          {row.s}S{row.p}P{row.stack === 'triangle' ? ' · △' : ''}
                        </td>
                        <td className="py-3 px-4">{row.fmt}</td>
                        <td className="py-3 px-4">
                          {row.calc.lengthMm} × {row.calc.widthMm} × {row.calc.heightMm} mm
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#D94E1F]">
                          {row.calc.recommendedLayFlatMm} mm
                        </td>
                        <td className="py-3 px-4">{row.calc.cutLengthMm} mm</td>
                        <td className="py-3 px-4 text-right font-sans text-[#111214] dark:text-[#F2F3F5]">
                          {t.tools.heatshrink.applyPreset}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TOOL 3: BUSBAR AMPACITY CALCULATOR */}
        {activeTab === 'busbar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 space-y-6">
              <div>
                <EditableText
                  as="h2"
                  editKey="tools.busbar.title"
                  value={t.tools.busbar.title}
                  className="text-lg font-semibold text-[#111214] dark:text-[#F2F3F5]"
                />
                <EditableText
                  as="p"
                  multiline
                  editKey="tools.busbar.subtitle"
                  value={t.tools.busbar.subtitle}
                  className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]"
                />
              </div>

              <div>
                <div className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-2">
                  <EditableText
                    as="span"
                    editKey="tools.busbar.materialLabel"
                    value={t.tools.busbar.materialLabel}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'nickel', label: t.tools.busbar.matPureNickel },
                      { id: 'sandwich', label: t.tools.busbar.matSandwich },
                      { id: 'copper', label: t.tools.busbar.matCopper },
                    ] as const
                  ).map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => setBusMaterial(mat.id)}
                      className={`p-3 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                        busMaterial === mat.id
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                      }`}
                    >
                      {mat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                    <EditableText
                      as="span"
                      editKey="tools.busbar.thicknessLabel"
                      value={t.tools.busbar.thicknessLabel}
                    />
                  </label>
                  <select
                    value={busThickness}
                    onChange={(e) => setBusThickness(Number(e.target.value))}
                    className={inputClass}
                  >
                    <option value={0.1}>0.10 mm</option>
                    <option value={0.15}>0.15 mm</option>
                    <option value={0.2}>0.20 mm</option>
                    <option value={0.3}>0.30 mm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                    <EditableText
                      as="span"
                      editKey="tools.busbar.widthLabel"
                      value={t.tools.busbar.widthLabel}
                    />
                  </label>
                  <select
                    value={busWidth}
                    onChange={(e) => setBusWidth(Number(e.target.value))}
                    className={inputClass}
                  >
                    <option value={6}>6 mm</option>
                    <option value={8}>8 mm</option>
                    <option value={10}>10 mm</option>
                    <option value={12}>12 mm</option>
                    <option value={16}>16 mm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                    <EditableText
                      as="span"
                      editKey="tools.busbar.layersLabel"
                      value={t.tools.busbar.layersLabel}
                    />
                  </label>
                  <select
                    value={busLayers}
                    onChange={(e) => setBusLayers(Number(e.target.value))}
                    className={inputClass}
                  >
                    <option value={1}>1 Layer</option>
                    <option value={2}>2 Layers</option>
                    <option value={3}>3 Layers</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                    <EditableText
                      as="span"
                      editKey="tools.busbar.targetDrawLabel"
                      value={t.tools.busbar.targetDrawLabel}
                    />
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#D94E1F] tabular-nums">
                    {busTargetAmps} A
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={150}
                  step={5}
                  value={busTargetAmps}
                  onChange={(e) => setBusTargetAmps(Number(e.target.value))}
                  className="w-full accent-[#D94E1F] cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6">
              <div className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                {t.tools.busbar.maxContinuous}
              </div>
              <div className="mt-2 pb-4 border-b border-[#ECECE8] dark:border-[#24272D]">
                <span className="font-display text-4xl font-bold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  {busbarResult.maxContAmps} A
                </span>
              </div>

              <div
                className={`my-4 p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  busbarResult.withinMargin
                    ? 'bg-[#DCFCE7] dark:bg-[#14532D]/30 border-[#15803D]/30 text-[#15803D] dark:text-[#4ADE80]'
                    : 'bg-[#FEF3C7] dark:bg-[#78350F]/30 border-[#F59E0B]/40 text-[#92400E] dark:text-[#FCD34D]'
                }`}
              >
                {busbarResult.withinMargin ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>
                  {busbarResult.withinMargin
                    ? t.tools.busbar.safetyPass
                    : t.tools.busbar.safetyWarn}
                </span>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.tools.busbar.crossSectionArea}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {busbarResult.areaMm2.toFixed(2)} mm²
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#F1F1EE] dark:border-[#24272D]">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.tools.busbar.resistancePerCm}
                  </dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {busbarResult.resistancePerCmMilliOhm.toFixed(3)} mΩ/cm
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.tools.busbar.weldGuidance}
                  </dt>
                  <dd className="font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] text-right">
                    {busbarResult.weldGuidance}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
