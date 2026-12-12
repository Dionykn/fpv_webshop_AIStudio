import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileUp,
  RotateCcw,
  ShoppingBag,
  Sliders,
  Upload,
} from 'lucide-react';
import { Dictionary } from '../i18n';
import { CartItem, Locale } from '../types';
import { EditableText } from './EditableText';
import { PrintViewport3D } from './PrintViewport3D';
import {
  analyzeModelGeometry,
  calculatePrintQuote,
  createSampleModelGroup,
  FILAMENT_COLORS,
  formatPrintDuration,
  INFILL_STEPS,
  InfillPattern,
  LayerHeightMm,
  parseUploaded3DFile,
  PRINT_MATERIALS,
  PrintMaterialId,
  PrintParameters,
  RECOMMENDED_PRINT_PARAMS,
  SampleModelId,
  SupportMode,
  UnitScale,
} from '../utils/printModelUtils';

interface PrintStudioPageProps {
  locale: Locale;
  t: Dictionary;
  isDarkTheme: boolean;
  onAddToCart: (item: CartItem) => void;
  onOpenCart: () => void;
}

const LAYER_HEIGHTS: LayerHeightMm[] = [0.12, 0.16, 0.2, 0.28];
const INFILL_PATTERNS: Array<{ id: InfillPattern; label: string }> = [
  { id: 'gyroid', label: 'Gyroid' },
  { id: 'grid', label: 'Grid' },
  { id: 'cubic', label: 'Cubic' },
];
const WALL_LOOPS = [2, 3, 5];

export const PrintStudioPage: React.FC<PrintStudioPageProps> = ({
  locale,
  t,
  isDarkTheme,
  onAddToCart,
  onOpenCart,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [modelGroup, setModelGroup] = useState<THREE.Group | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileFormat, setFileFormat] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const [profileMode, setProfileMode] = useState<'recommended' | 'custom'>('recommended');
  const [params, setParams] = useState<PrintParameters>(RECOMMENDED_PRINT_PARAMS);
  const [rotationDeg, setRotationDeg] = useState<{ x: number; y: number; z: number }>({
    x: 0,
    y: 0,
    z: 0,
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [scaleInput, setScaleInput] = useState<string>(String(RECOMMENDED_PRINT_PARAMS.scalePct));
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [notes, setNotes] = useState<string>('');
  const [justAdded, setJustAdded] = useState(false);

  const selectedMaterial = useMemo(
    () => PRINT_MATERIALS.find((m) => m.id === params.materialId) ?? PRINT_MATERIALS[0],
    [params.materialId]
  );

  const availableColors = useMemo(
    () => FILAMENT_COLORS.filter((c) => selectedMaterial.availableColorIds.includes(c.id)),
    [selectedMaterial]
  );

  const selectedColor = useMemo(
    () => availableColors.find((c) => c.id === params.colorId) ?? availableColors[0],
    [availableColors, params.colorId]
  );

  const effectiveParams: PrintParameters = useMemo(() => {
    if (profileMode === 'recommended') {
      return {
        ...RECOMMENDED_PRINT_PARAMS,
        materialId: params.materialId,
        colorId: selectedColor.id,
        unitScale: params.unitScale,
        scalePct: params.scalePct,
      };
    }
    return {
      ...params,
      colorId: selectedColor.id,
    };
  }, [profileMode, params, selectedColor.id]);

  // Recompute geometry metrics whenever model, unit scale, scale %, or tilt/roll changes
  const metrics = useMemo(() => {
    if (!modelGroup) return null;
    return analyzeModelGeometry(
      modelGroup,
      effectiveParams.unitScale,
      effectiveParams.scalePct,
      rotationDeg
    );
  }, [modelGroup, rotationDeg, effectiveParams.unitScale, effectiveParams.scalePct]);

  const quote = useMemo(() => {
    if (!metrics) return null;
    return calculatePrintQuote(metrics, effectiveParams, quantity, locale);
  }, [metrics, effectiveParams, quantity, locale]);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setParseError(null);
    setJustAdded(false);
    try {
      const parsed = await parseUploaded3DFile(file);
      setModelGroup(parsed.group);
      setFileName(parsed.fileName);
      setFileFormat(parsed.format);
      setRotationDeg({ x: 0, y: 0, z: 0 });
      setParams((prev) => ({ ...prev, scalePct: 100 }));
      setScaleInput('100');
    } catch {
      setParseError(t.print3d.parseError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = (sampleId: SampleModelId) => {
    setParseError(null);
    setJustAdded(false);
    const sample = createSampleModelGroup(sampleId);
    setModelGroup(sample.group);
    setFileName(sample.fileName);
    setFileFormat(sample.format);
    setRotationDeg({ x: 0, y: 0, z: 0 });
    setParams((prev) => ({ ...prev, scalePct: 100 }));
    setScaleInput('100');
  };

  const handleSnapAngle = (axis: 'x' | 'z', deg: number) => {
    setRotationDeg((prev) => ({
      ...prev,
      [axis]: deg,
    }));
  };

  const handleSelectMaterial = (materialId: PrintMaterialId) => {
    const nextMat = PRINT_MATERIALS.find((m) => m.id === materialId) ?? PRINT_MATERIALS[0];
    setParams((prev) => ({
      ...prev,
      materialId,
      colorId: nextMat.availableColorIds.includes(prev.colorId)
        ? prev.colorId
        : nextMat.availableColorIds[0],
    }));
  };

  const handleResetRecommended = () => {
    setProfileMode('recommended');
    setParams((prev) => ({
      ...RECOMMENDED_PRINT_PARAMS,
      unitScale: prev.unitScale,
      scalePct: prev.scalePct,
    }));
  };

  const handleAddPrintToCart = () => {
    if (!modelGroup || !metrics || !quote) return;

    const supportLabel =
      effectiveParams.supports === 'auto_tree'
        ? t.print3d.supportsAuto
        : effectiveParams.supports === 'build_plate'
        ? t.print3d.supportsPlate
        : t.print3d.supportsNone;

    const profileLabel =
      profileMode === 'recommended' ? t.print3d.recommendedBadge : t.print3d.customMode;

    const specHash = [
      fileName,
      effectiveParams.materialId,
      selectedColor.id,
      effectiveParams.layerHeightMm,
      effectiveParams.infillPct,
      effectiveParams.infillPattern,
      effectiveParams.wallLoops,
      effectiveParams.supports,
      effectiveParams.unitScale,
      effectiveParams.scalePct,
      rotationDeg.x,
      rotationDeg.y,
      rotationDeg.z,
      notes.trim(),
    ].join('|');

    onAddToCart({
      cartItemId: `3d-print-${specHash}`,
      kind: 'custom_3d_print',
      title: `3D Print: ${fileName}`,
      subtitle: `${selectedMaterial.name} (${selectedColor.label[locale]}) · ${metrics.sizeMm.x} × ${metrics.sizeMm.y} × ${metrics.sizeMm.z} mm`,
      unitPrice: quote.unitPrice,
      quantity,
      customSpecs: [
        { label: locale === 'nl' ? 'Profiel' : 'Profile', value: profileLabel },
        { label: locale === 'nl' ? 'Formaat' : 'Format', value: fileFormat || '3D' },
        {
          label: locale === 'nl' ? 'Afmetingen' : 'Dimensions',
          value: `${metrics.sizeMm.x} × ${metrics.sizeMm.y} × ${metrics.sizeMm.z} mm`,
        },
        { label: locale === 'nl' ? 'Materiaal' : 'Material', value: selectedMaterial.name },
        { label: locale === 'nl' ? 'Kleur' : 'Color', value: selectedColor.label[locale] },
        {
          label: locale === 'nl' ? 'Laaghoogte' : 'Layer Height',
          value: `${effectiveParams.layerHeightMm.toFixed(2)} mm`,
        },
        {
          label: locale === 'nl' ? 'Vulling' : 'Infill',
          value: `${effectiveParams.infillPct}% (${effectiveParams.infillPattern})`,
        },
        {
          label: locale === 'nl' ? 'Wandlagen' : 'Wall Loops',
          value: `${effectiveParams.wallLoops}×`,
        },
        { label: 'Supports', value: supportLabel },
        {
          label: locale === 'nl' ? 'Oriëntatie (X / Z)' : 'Orientation (X / Z)',
          value: `${rotationDeg.x}° / ${rotationDeg.z}°`,
        },
        {
          label: locale === 'nl' ? 'Geschatte massa' : 'Est. Mass',
          value: `${quote.estimatedMassG} g`,
        },
      ],
      notes: notes.trim() || undefined,
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2600);
  };

  return (
    <section className="py-10 md:py-14">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Page Header */}
        <div className="max-w-3xl mb-8">
          <EditableText
            as="h1"
            editKey="print3d.pageTitle"
            value={t.print3d.pageTitle}
            className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
          />
          <EditableText
            as="p"
            multiline
            editKey="print3d.pageSubtitle"
            value={t.print3d.pageSubtitle}
            className="mt-2.5 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: File Upload + Interactive 3D Viewport + Mesh Specs */}
          <div className="lg:col-span-7 space-y-5">
            {/* Upload Dropzone & Sample Parts */}
            <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) void handleFileUpload(dropped);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-5 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDragging
                    ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17]'
                    : 'border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280] bg-[#F6F6F4] dark:bg-[#121417]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".stl,.obj,.3mf,.glb,.gltf,.ply"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) void handleFileUpload(selected);
                    e.target.value = '';
                  }}
                />

                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] flex items-center justify-center shrink-0">
                    <FileUp className="w-5 h-5 text-[#D94E1F]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      {t.print3d.uploadTitle}
                    </div>
                    <p className="mt-0.5 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.print3d.uploadHint}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#737780] dark:text-[#8E939D]">
                      {t.print3d.supportedFormats}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.print3d.chooseFile}</span>
                </span>
              </div>

              {parseError && (
                <div className="mt-3 p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2D1618] border border-[#FECACA] dark:border-[#7F1D1D] flex items-center gap-2 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}

              {/* Workshop Sample Models */}
              <div className="mt-4 pt-3.5 border-t border-[#ECECE8] dark:border-[#24272D] flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                  {t.print3d.sampleModelsLabel}
                </span>
                <button
                  type="button"
                  onClick={() => handleLoadSample('gopro_mount')}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#121417] text-[#111214] dark:text-[#F2F3F5] hover:border-[#D94E1F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.print3d.sampleGoPro}
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample('arm_bumper')}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#121417] text-[#111214] dark:text-[#F2F3F5] hover:border-[#D94E1F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.print3d.sampleArmSkid}
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample('cell_cradle')}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#121417] text-[#111214] dark:text-[#F2F3F5] hover:border-[#D94E1F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.print3d.sampleCellCradle}
                </button>
              </div>
            </div>

            {/* 3D Interactive Viewport */}
            <PrintViewport3D
              modelGroup={modelGroup}
              fileName={fileName}
              metrics={metrics}
              materialId={effectiveParams.materialId}
              colorId={effectiveParams.colorId}
              unitScale={effectiveParams.unitScale}
              scalePct={effectiveParams.scalePct}
              rotationDeg={rotationDeg}
              isDarkTheme={isDarkTheme}
              isLoading={isLoading}
              t={t}
            />

            {/* Print Orientation (Tilt & Roll Sliders) */}
            {modelGroup && (
              <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.print3d.orientationLabel}
                  </h2>
                  {(rotationDeg.x !== 0 || rotationDeg.z !== 0) && (
                    <button
                      type="button"
                      onClick={() => setRotationDeg({ x: 0, y: 0, z: 0 })}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.print3d.resetOrientation}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Tilt (X-Axis) Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="orientation-tilt-slider"
                        className="font-medium text-[#111214] dark:text-[#F2F3F5]"
                      >
                        {t.print3d.tiltLabel}
                      </label>
                      <span className="font-mono font-semibold text-[#D94E1F] tabular-nums">
                        {rotationDeg.x}°
                      </span>
                    </div>
                    <input
                      id="orientation-tilt-slider"
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={rotationDeg.x}
                      onChange={(e) =>
                        setRotationDeg((prev) => ({ ...prev, x: Number(e.target.value) }))
                      }
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                      {[-90, 0, 90, 180].map((deg) => (
                        <button
                          key={deg}
                          type="button"
                          onClick={() => handleSnapAngle('x', deg)}
                          className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                            rotationDeg.x === deg
                              ? 'border-[#D94E1F] text-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17]'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                          }`}
                        >
                          {deg}°
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Roll (Z-Axis) Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="orientation-roll-slider"
                        className="font-medium text-[#111214] dark:text-[#F2F3F5]"
                      >
                        {t.print3d.rollLabel}
                      </label>
                      <span className="font-mono font-semibold text-[#D94E1F] tabular-nums">
                        {rotationDeg.z}°
                      </span>
                    </div>
                    <input
                      id="orientation-roll-slider"
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={rotationDeg.z}
                      onChange={(e) =>
                        setRotationDeg((prev) => ({ ...prev, z: Number(e.target.value) }))
                      }
                      className="w-full accent-[#D94E1F] cursor-pointer"
                    />
                    <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                      {[-90, 0, 90, 180].map((deg) => (
                        <button
                          key={deg}
                          type="button"
                          onClick={() => handleSnapAngle('z', deg)}
                          className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                            rotationDeg.z === deg
                              ? 'border-[#D94E1F] text-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17]'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                          }`}
                        >
                          {deg}°
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Geometry Metrics Strip */}
            {metrics && (
              <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D8D8D2] dark:divide-[#2B2F36]">
                  <div className="p-4">
                    <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                      {t.print3d.dimsLabel}
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {metrics.sizeMm.x} × {metrics.sizeMm.y} × {metrics.sizeMm.z} mm
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                      {t.print3d.volumeLabel}
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {metrics.volumeCm3} cm³
                    </div>
                  </div>
                  <div className="p-4 col-span-2 sm:col-span-1">
                    <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                      {t.print3d.trianglesLabel}
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      {metrics.triangleCount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {(!metrics.fitsBuildPlate || metrics.isOpenMesh) && (
                  <div className="px-4 py-3 border-t border-[#ECECE8] dark:border-[#24272D] bg-[#F6F6F4] dark:bg-[#121417] flex flex-wrap items-center justify-between gap-3 text-xs">
                    {!metrics.fitsBuildPlate ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-[#B45309] dark:text-[#FBBF24] font-medium">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{t.print3d.buildPlateOversize}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setParams((p) => ({
                              ...p,
                              scalePct: metrics.suggestedFitScalePct,
                            }));
                            setScaleInput(String(metrics.suggestedFitScalePct));
                          }}
                          className="px-3 py-1.5 bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] text-xs font-medium rounded-md hover:bg-[#D94E1F] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.print3d.scaleToFit} ({metrics.suggestedFitScalePct}%)
                        </button>
                      </>
                    ) : (
                      <span className="text-[#4B4E54] dark:text-[#A4A8B0]">
                        {t.print3d.openMeshNote}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Printing Parameters + Engineering Quote Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 space-y-6">
              {/* 01. Recommended vs Custom Toggle */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <label className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.print3d.presetModeLabel}
                  </label>
                  {profileMode === 'custom' && (
                    <button
                      type="button"
                      onClick={handleResetRecommended}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.print3d.resetRecommended}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F6F6F4] dark:bg-[#121417] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setProfileMode('recommended')}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      profileMode === 'recommended'
                        ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#111214] dark:text-[#F2F3F5] shadow-sm'
                        : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                    }`}
                  >
                    {t.print3d.recommendedMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileMode('custom')}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      profileMode === 'custom'
                        ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#111214] dark:text-[#F2F3F5] shadow-sm'
                        : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>{t.print3d.customMode}</span>
                  </button>
                </div>

                {profileMode === 'recommended' && (
                  <div className="mt-3 p-3.5 rounded-lg bg-[#F6F6F4] dark:bg-[#121417] border border-[#ECECE8] dark:border-[#24272D]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                      <span>{t.print3d.recommendedSummaryTitle}</span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                      0.20 mm Layer · 25% Gyroid Infill · 3 Wall Loops · {t.print3d.supportsAuto}
                    </p>
                  </div>
                )}
              </div>

              {/* 02. Material & Filament */}
              <div>
                <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2.5">
                  {t.print3d.materialLabel}
                </div>
                <div className="space-y-2">
                  {PRINT_MATERIALS.map((mat) => {
                    const active = effectiveParams.materialId === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => handleSelectMaterial(mat.id)}
                        className={`w-full p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                          active
                            ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17]'
                            : 'border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#9CA3AF] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                            <span>{mat.name}</span>
                            {mat.recommended && (
                              <>
                                <span className="text-[#737780]" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-[#D94E1F] font-medium">
                                  {t.print3d.recommendedBadge}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                            {mat.subtitle[locale]}
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums shrink-0">
                          €{mat.pricePerCm3.toFixed(2)}/cm³
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 03. Filament Color */}
              <div>
                <div className="flex items-center justify-between text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2.5">
                  <span>{t.print3d.colorLabel}</span>
                  <span className="text-xs font-normal text-[#4B4E54] dark:text-[#A4A8B0]">
                    {selectedColor.label[locale]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((col) => {
                    const active = selectedColor.id === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setParams((p) => ({ ...p, colorId: col.id }))}
                        aria-label={col.label[locale]}
                        title={col.label[locale]}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] text-[#111214] dark:text-[#F2F3F5] bg-[#FFFDFB] dark:bg-[#241A17]'
                            : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:border-[#9CA3AF]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="whitespace-nowrap">{col.label[locale]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Technical Slicing Parameters (shown when Customize Parameters is active) */}
              {profileMode === 'custom' && (
                <div className="space-y-5 pt-4 border-t border-[#ECECE8] dark:border-[#24272D]">
                  {/* 04. Layer Height */}
                  <div>
                    <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2">
                      {t.print3d.layerHeightLabel}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {LAYER_HEIGHTS.map((lh) => {
                        const active = params.layerHeightMm === lh;
                        return (
                          <button
                            key={lh}
                            type="button"
                            onClick={() => setParams((p) => ({ ...p, layerHeightMm: lh }))}
                            className={`py-2 px-2 rounded-lg border font-mono text-xs transition-colors cursor-pointer ${
                              active
                                ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] font-semibold'
                                : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                            }`}
                          >
                            {lh.toFixed(2)} mm
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 05. Infill Density (1% steps to 25%, then 5% steps to 100%) & Pattern */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      <label htmlFor="infill-density-slider">{t.print3d.infillLabel}</label>
                      <span className="font-mono text-xs text-[#D94E1F] tabular-nums">
                        {params.infillPct}%
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <input
                        id="infill-density-slider"
                        type="range"
                        min={0}
                        max={INFILL_STEPS.length - 1}
                        step={1}
                        value={Math.max(
                          0,
                          INFILL_STEPS.indexOf(params.infillPct) !== -1
                            ? INFILL_STEPS.indexOf(params.infillPct)
                            : INFILL_STEPS.findIndex((v) => v >= params.infillPct)
                        )}
                        onChange={(e) => {
                          const idx = Number(e.target.value);
                          const nextVal = INFILL_STEPS[idx] ?? 25;
                          setParams((p) => ({ ...p, infillPct: nextVal }));
                        }}
                        className="w-full accent-[#D94E1F] cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#737780] dark:text-[#8E939D]">
                        {[1, 15, 25, 60, 100].map((mark) => (
                          <button
                            key={mark}
                            type="button"
                            onClick={() => setParams((p) => ({ ...p, infillPct: mark }))}
                            className={`hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer ${
                              params.infillPct === mark ? 'text-[#D94E1F] font-semibold' : ''
                            }`}
                          >
                            {mark}%
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                        {t.print3d.infillStepHint}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {INFILL_PATTERNS.map((pat) => (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, infillPattern: pat.id }))}
                          className={`py-1.5 px-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                            params.infillPattern === pat.id
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] font-semibold'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                          }`}
                        >
                          {pat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 06. Wall Loops */}
                  <div>
                    <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2">
                      {t.print3d.wallsLabel}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {WALL_LOOPS.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, wallLoops: w }))}
                          className={`py-2 px-2 rounded-lg border font-mono text-xs transition-colors cursor-pointer ${
                            params.wallLoops === w
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] font-semibold'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                          }`}
                        >
                          {w}× walls
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 07. Supports */}
                  <div>
                    <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2">
                      {t.print3d.supportsLabel}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'auto_tree', label: t.print3d.supportsAuto },
                          { id: 'build_plate', label: t.print3d.supportsPlate },
                          { id: 'none', label: t.print3d.supportsNone },
                        ] as Array<{ id: SupportMode; label: string }>
                      ).map((sup) => (
                        <button
                          key={sup.id}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, supports: sup.id }))}
                          className={`py-2 px-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                            params.supports === sup.id
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5] font-semibold'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                          }`}
                        >
                          {sup.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 08. Units, Scale & Quantity */}
              <div className="pt-4 border-t border-[#ECECE8] dark:border-[#24272D] space-y-4">
                <div className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.print3d.unitsScaleLabel}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] mb-1">
                      {t.print3d.inputUnitsLabel}
                    </label>
                    <select
                      value={params.unitScale}
                      onChange={(e) =>
                        setParams((p) => ({ ...p, unitScale: e.target.value as UnitScale }))
                      }
                      className="w-full px-2.5 py-2 text-xs font-mono border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214]"
                    >
                      <option value="mm">mm</option>
                      <option value="cm">cm</option>
                      <option value="inch">inch</option>
                      <option value="m">m</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="print-scale-input"
                      className="block text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] mb-1"
                    >
                      {t.print3d.scalePercentLabel}
                    </label>
                    <input
                      id="print-scale-input"
                      type="number"
                      min={1}
                      max={1000}
                      step={5}
                      value={scaleInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setScaleInput(raw);
                        if (raw.trim() === '') return;
                        const val = Number(raw);
                        if (!Number.isNaN(val) && val >= 1) {
                          const clamped = Math.min(1000, Math.max(1, val));
                          setParams((p) => ({ ...p, scalePct: clamped }));
                        }
                      }}
                      onBlur={() => {
                        const parsed = Number(scaleInput);
                        const finalVal =
                          scaleInput.trim() === '' || Number.isNaN(parsed)
                            ? 100
                            : Math.min(1000, Math.max(1, Math.round(parsed)));
                        setParams((p) => ({ ...p, scalePct: finalVal }));
                        setScaleInput(String(finalVal));
                      }}
                      className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="print-quantity-input"
                      className="block text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] mb-1"
                    >
                      {t.print3d.quantityLabel}
                    </label>
                    <input
                      id="print-quantity-input"
                      type="number"
                      min={1}
                      max={100}
                      value={quantityInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setQuantityInput(raw);
                        if (raw.trim() === '') return;
                        const val = parseInt(raw, 10);
                        if (!Number.isNaN(val) && val >= 1) {
                          setQuantity(Math.min(100, val));
                        }
                      }}
                      onBlur={() => {
                        const parsed = parseInt(quantityInput, 10);
                        const finalQty =
                          quantityInput.trim() === '' || Number.isNaN(parsed) || parsed < 1
                            ? 1
                            : Math.min(100, parsed);
                        setQuantity(finalQty);
                        setQuantityInput(String(finalQty));
                      }}
                      className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214]"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                  {t.print3d.batchDiscountNote}
                </p>
              </div>

              {/* Workshop Notes */}
              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                  {t.print3d.notesLabel}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.print3d.notesPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>
            </div>

            {/* Quote & Add to Cart Summary */}
            <div className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
                {t.print3d.summaryTitle}
              </h2>

              <dl className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                  <dt>{t.print3d.estMass}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {quote ? `${quote.estimatedMassG} g` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                  <dt>{t.print3d.estPrintTime}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {quote ? formatPrintDuration(quote.estimatedPrintMin) : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                  <dt>{t.print3d.leadTime}</dt>
                  <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5]">
                    {quote ? quote.leadTimeLabel : t.print3d.leadTimeStandard}
                  </dd>
                </div>
                {quote && quantity > 1 && (
                  <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                    <dt>
                      {t.print3d.unitPrice}
                      {quote.discountPct > 0 ? ` (-${quote.discountPct}%)` : ''}
                    </dt>
                    <dd className="font-mono font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                      € {quote.unitPrice.toFixed(2)}
                    </dd>
                  </div>
                )}

                <div className="pt-3 border-t border-[#ECECE8] dark:border-[#24272D] flex items-baseline justify-between">
                  <dt className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.print3d.totalPrice}{' '}
                    <span className="text-[11px] font-normal text-[#737780] dark:text-[#8E939D]">
                      ({t.modal.vatIncluded})
                    </span>
                  </dt>
                  <dd className="font-mono text-xl font-bold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                    {quote ? `€ ${quote.totalPrice.toFixed(2)}` : '€ 0.00'}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={!modelGroup || !metrics}
                  onClick={handleAddPrintToCart}
                  className={`w-full py-3 px-5 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    !modelGroup || !metrics
                      ? 'bg-[#D8D8D2] dark:bg-[#262930] text-[#737780] dark:text-[#6B7280] cursor-not-allowed'
                      : justAdded
                      ? 'bg-[#15803D] text-[#FFFFFF] cursor-pointer'
                      : 'bg-[#D94E1F] text-[#FFFFFF] hover:bg-[#BF4117] cursor-pointer'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.print3d.addedToCart}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t.print3d.addToCart}</span>
                    </>
                  )}
                </button>

                {justAdded && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="w-full py-2.5 px-4 text-xs font-medium rounded-lg border border-[#D8D8D2] dark:border-[#2B2F36] text-[#111214] dark:text-[#F2F3F5] hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
                  >
                    {t.print3d.openCart}
                  </button>
                )}

                {!modelGroup && (
                  <p className="text-center text-[11px] text-[#737780] dark:text-[#8E939D]">
                    {t.print3d.uploadFirstHint}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
