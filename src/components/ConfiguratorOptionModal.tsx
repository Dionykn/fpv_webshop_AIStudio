import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LiIonCellOption } from '../data/catalog';
import {
  DroneCellCountOption,
  DronePartRole,
  DronePropSizeOption,
  DronePropStyle,
  DroneTuningOption,
  LiIonBmsOption,
  LiIonConnectorOption,
  LiIonWireGaugeOption,
  Locale,
  Product,
} from '../types';
import { DiscardConfirmDialog } from './DiscardConfirmDialog';

export type ConfiguratorEditorPayload =
  | {
      kind: 'propSize';
      isNew: boolean;
      originalSize?: number;
      value: DronePropSizeOption;
    }
  | {
      kind: 'cellCount';
      isNew: boolean;
      originalCells?: number;
      value: DroneCellCountOption;
    }
  | {
      kind: 'dronePart';
      isNew: boolean;
      role: DronePartRole;
      value: Product;
      availablePropSizes: number[];
      availableCellCounts: number[];
    }
  | {
      kind: 'tuning';
      isNew: boolean;
      value: DroneTuningOption;
    }
  | {
      kind: 'liionCell';
      isNew: boolean;
      value: LiIonCellOption;
    }
  | {
      kind: 'liionConnector';
      isNew: boolean;
      value: LiIonConnectorOption;
    }
  | {
      kind: 'liionWireGauge';
      isNew: boolean;
      value: LiIonWireGaugeOption;
    }
  | {
      kind: 'liionBms';
      isNew: boolean;
      value: LiIonBmsOption;
    };

interface ConfiguratorOptionModalProps {
  locale: Locale;
  payload: ConfiguratorEditorPayload | null;
  onClose: () => void;
  onSave: (updated: ConfiguratorEditorPayload) => void;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#D94E1F]';
const labelCls = 'block text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] mb-1';

export const ConfiguratorOptionModal: React.FC<ConfiguratorOptionModalProps> = ({
  locale,
  payload,
  onClose,
  onSave,
}) => {
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  useEffect(() => {
    setShowDiscardConfirm(false);
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showDiscardConfirm) {
        e.preventDefault();
        setShowDiscardConfirm(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, showDiscardConfirm]);

  if (!payload) return null;

  const requestClose = () => setShowDiscardConfirm(true);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111214]/60 backdrop-blur-xs"
      onClick={requestClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <EditorModalBody
          key={
            payload.kind +
            (payload.isNew ? '-new-' : '-edit-') +
            (payload.kind === 'dronePart'
              ? payload.value.id
              : payload.kind === 'propSize'
              ? String(payload.originalSize ?? payload.value.size)
              : payload.kind === 'cellCount'
              ? String(payload.originalCells ?? payload.value.cells)
              : payload.value.id)
          }
          locale={locale}
          payload={payload}
          onClose={requestClose}
          onSave={onSave}
        />
      </div>

      <DiscardConfirmDialog
        open={showDiscardConfirm}
        locale={locale}
        onKeepEditing={() => setShowDiscardConfirm(false)}
        onDiscard={() => {
          setShowDiscardConfirm(false);
          onClose();
        }}
      />
    </div>
  );
};

const EditorModalBody: React.FC<{
  locale: Locale;
  payload: ConfiguratorEditorPayload;
  onClose: () => void;
  onSave: (updated: ConfiguratorEditorPayload) => void;
}> = ({ locale, payload, onClose, onSave }) => {
  const nl = locale === 'nl';

  const [propSizeVal, setPropSizeVal] = useState<string>(
    payload.kind === 'propSize' ? String(payload.value.size) : '5.0'
  );
  const [propStyles, setPropStyles] = useState<DronePropStyle[]>(
    payload.kind === 'propSize'
      ? payload.value.styles
      : payload.kind === 'dronePart'
      ? payload.value.configuratorMeta?.styles ?? ['open']
      : ['open']
  );

  const [cellsVal, setCellsVal] = useState<string>(
    payload.kind === 'cellCount' ? String(payload.value.cells) : '6'
  );
  const [minPropVal, setMinPropVal] = useState<string>(
    payload.kind === 'cellCount'
      ? String(payload.value.minPropSize)
      : payload.kind === 'dronePart'
      ? String(payload.value.configuratorMeta?.minPropSize ?? 1.2)
      : '1.2'
  );
  const [maxPropVal, setMaxPropVal] = useState<string>(
    payload.kind === 'cellCount'
      ? String(payload.value.maxPropSize)
      : payload.kind === 'dronePart'
      ? String(payload.value.configuratorMeta?.maxPropSize ?? 5.0)
      : '12'
  );

  // Bilingual text fields shared across parts / tuning / BMS
  const [nameEn, setNameEn] = useState<string>(() => {
    if (payload.kind === 'dronePart' || payload.kind === 'tuning' || payload.kind === 'liionBms') {
      return payload.value.name.en;
    }
    if (
      payload.kind === 'liionCell' ||
      payload.kind === 'liionConnector' ||
      payload.kind === 'liionWireGauge'
    ) {
      return payload.value.name;
    }
    return '';
  });
  const [nameNl, setNameNl] = useState<string>(() => {
    if (payload.kind === 'dronePart' || payload.kind === 'tuning' || payload.kind === 'liionBms') {
      return payload.value.name.nl;
    }
    return '';
  });
  const [detailEn, setDetailEn] = useState<string>(() => {
    if (payload.kind === 'dronePart') return payload.value.shortSpec.en;
    if (payload.kind === 'tuning' || payload.kind === 'liionBms') return payload.value.detail.en;
    if (payload.kind === 'liionCell') return payload.value.note.en;
    return '';
  });
  const [detailNl, setDetailNl] = useState<string>(() => {
    if (payload.kind === 'dronePart') return payload.value.shortSpec.nl;
    if (payload.kind === 'tuning' || payload.kind === 'liionBms') return payload.value.detail.nl;
    if (payload.kind === 'liionCell') return payload.value.note.nl;
    return '';
  });

  const [priceStr, setPriceStr] = useState<string>(() => {
    if (
      payload.kind === 'dronePart' ||
      payload.kind === 'tuning' ||
      payload.kind === 'liionConnector' ||
      payload.kind === 'liionWireGauge' ||
      payload.kind === 'liionBms'
    ) {
      return String(payload.value.price);
    }
    if (payload.kind === 'liionCell') return String(payload.value.unitPrice);
    return '0';
  });

  const [weightStr, setWeightStr] = useState<string>(() => {
    if (payload.kind === 'dronePart') return String(payload.value.configuratorMeta?.weightG ?? 0);
    if (payload.kind === 'liionCell' || payload.kind === 'liionBms') {
      return String(payload.value.weightG);
    }
    return '0';
  });

  const [leadDaysStr, setLeadDaysStr] = useState<string>(() => {
    if (payload.kind === 'dronePart') return String(payload.value.leadTimeDays);
    if (payload.kind === 'tuning') return String(payload.value.leadExtraDays);
    return '0';
  });

  const [partPropSizes, setPartPropSizes] = useState<number[]>(
    payload.kind === 'dronePart' ? payload.value.configuratorMeta?.propSizes ?? [5.0] : [5.0]
  );
  const [partCells, setPartCells] = useState<number[]>(
    payload.kind === 'dronePart' ? payload.value.configuratorMeta?.cells ?? [4, 6] : [4, 6]
  );
  const [auwStr, setAuwStr] = useState<string>(
    payload.kind === 'dronePart'
      ? String(payload.value.configuratorMeta?.auwAllowanceG ?? 150)
      : '150'
  );
  const [baseFlightStr, setBaseFlightStr] = useState<string>(
    payload.kind === 'dronePart'
      ? String(payload.value.configuratorMeta?.baseFlightMin ?? 12)
      : '12'
  );
  const [flightMultStr, setFlightMultStr] = useState<string>(
    payload.kind === 'dronePart'
      ? String(payload.value.configuratorMeta?.flightMultiplier ?? 1.0)
      : '1.0'
  );

  // Li-Ion specific
  const [cellFormat, setCellFormat] = useState<'21700' | '18650'>(
    payload.kind === 'liionCell' ? payload.value.format : '21700'
  );
  const [capMahStr, setCapMahStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.capacityMah) : '4500'
  );
  const [maxAmpsStr, setMaxAmpsStr] = useState<string>(
    payload.kind === 'liionCell'
      ? String(payload.value.maxAmps)
      : payload.kind === 'liionConnector' || payload.kind === 'liionWireGauge'
      ? String(payload.value.maxRecommendedAmps)
      : '45'
  );
  const [awgStr, setAwgStr] = useState<string>(
    payload.kind === 'liionWireGauge' ? String(payload.value.awg) : '12'
  );
  const [nomVStr, setNomVStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.nominalV) : '3.7'
  );
  const [maxVStr, setMaxVStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.maxV) : '4.2'
  );
  const [minVStr, setMinVStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.minV) : '2.5'
  );
  const [diamMmStr, setDiamMmStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.diameterMm) : '21.5'
  );
  const [lenMmStr, setLenMmStr] = useState<string>(
    payload.kind === 'liionCell' ? String(payload.value.lengthMm) : '70.1'
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getTitle = () => {
    if (payload.kind === 'propSize') {
      return payload.isNew
        ? nl
          ? 'Propellergrootte toevoegen'
          : 'Add Prop Size'
        : nl
        ? 'Propellergrootte bewerken'
        : 'Edit Prop Size';
    }
    if (payload.kind === 'cellCount') {
      return payload.isNew
        ? nl
          ? 'Cel-aantal (S) toevoegen'
          : 'Add Cell Count (S)'
        : nl
        ? 'Cel-aantal (S) bewerken'
        : 'Edit Cell Count (S)';
    }
    if (payload.kind === 'tuning') {
      return payload.isNew
        ? nl
          ? 'Tuning-optie toevoegen'
          : 'Add Tuning Option'
        : nl
        ? 'Tuning-optie bewerken'
        : 'Edit Tuning Option';
    }
    if (payload.kind === 'liionCell') {
      return payload.isNew
        ? nl
          ? 'Li-Ion cel toevoegen'
          : 'Add Li-Ion Cell'
        : nl
        ? 'Li-Ion cel bewerken'
        : 'Edit Li-Ion Cell';
    }
    if (payload.kind === 'liionConnector') {
      return payload.isNew
        ? nl
          ? 'Stekker toevoegen'
          : 'Add Connector'
        : nl
        ? 'Stekker bewerken'
        : 'Edit Connector';
    }
    if (payload.kind === 'liionWireGauge') {
      return payload.isNew
        ? nl
          ? 'Kabeldikte (AWG) toevoegen'
          : 'Add Wire Gauge'
        : nl
        ? 'Kabeldikte (AWG) bewerken'
        : 'Edit Wire Gauge';
    }
    if (payload.kind === 'liionBms') {
      return payload.isNew
        ? nl
          ? 'BMS / Beveiliging toevoegen'
          : 'Add BMS Option'
        : nl
        ? 'BMS / Beveiliging bewerken'
        : 'Edit BMS Option';
    }
    const roleMap: Record<DronePartRole, string> = nl
      ? {
          video: 'Videosysteem',
          frame: 'Frame',
          motor: 'Motorenset',
          prop: 'Propellerset',
          rx: 'Ontvanger (RX)',
          gps: 'GPS-module',
        }
      : {
          video: 'Video System',
          frame: 'Frame',
          motor: 'Motor Set',
          prop: 'Propeller Set',
          rx: 'Receiver (RX)',
          gps: 'GPS Module',
        };
    return `${payload.isNew ? (nl ? 'Toevoegen: ' : 'Add ') : nl ? 'Bewerken: ' : 'Edit '}${
      roleMap[payload.role]
    }`;
  };

  const toggleStyle = (style: DronePropStyle) => {
    setPropStyles((prev) =>
      prev.includes(style)
        ? prev.length > 1
          ? prev.filter((s) => s !== style)
          : prev
        : [...prev, style]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (payload.kind === 'propSize') {
      const num = parseFloat(propSizeVal);
      if (!Number.isFinite(num) || num <= 0 || num > 24) {
        setErrorMsg(nl ? 'Voer een geldige propmaat in (bijv. 5.0).' : 'Enter a valid prop size (e.g. 5.0).');
        return;
      }
      onSave({
        ...payload,
        value: {
          size: Math.round(num * 10) / 10,
          styles: propStyles.length > 0 ? propStyles : ['open'],
        },
      });
      return;
    }

    if (payload.kind === 'cellCount') {
      const c = parseInt(cellsVal, 10);
      const minP = parseFloat(minPropVal);
      const maxP = parseFloat(maxPropVal);
      if (!Number.isInteger(c) || c < 1 || c > 24) {
        setErrorMsg(nl ? 'Voer een geldig aantal cellen in (1–24S).' : 'Enter a valid cell count (1–24S).');
        return;
      }
      onSave({
        ...payload,
        value: {
          cells: c,
          minPropSize: Number.isFinite(minP) ? minP : 1.2,
          maxPropSize: Number.isFinite(maxP) && maxP >= (Number.isFinite(minP) ? minP : 1.2) ? maxP : 12,
        },
      });
      return;
    }

    const cleanNameEn = nameEn.trim() || nameNl.trim();
    const cleanNameNl = nameNl.trim() || cleanNameEn;
    if (!cleanNameEn) {
      setErrorMsg(nl ? 'Naam mag niet leeg zijn.' : 'Name is required.');
      return;
    }

    const cleanDetEn = detailEn.trim() || detailNl.trim();
    const cleanDetNl = detailNl.trim() || cleanDetEn;
    const priceNum = Math.max(0, Number(priceStr) || 0);
    const weightNum = Math.max(0, Math.round(Number(weightStr) || 0));

    if (payload.kind === 'tuning') {
      onSave({
        ...payload,
        value: {
          ...payload.value,
          name: { en: cleanNameEn, nl: cleanNameNl },
          detail: { en: cleanDetEn, nl: cleanDetNl },
          price: Math.round(priceNum * 100) / 100,
          leadExtraDays: Math.max(0, Math.round(Number(leadDaysStr) || 0)),
        },
      });
      return;
    }

    if (payload.kind === 'liionConnector') {
      onSave({
        ...payload,
        value: {
          ...payload.value,
          name: cleanNameEn,
          maxRecommendedAmps: Math.max(1, Math.round(Number(maxAmpsStr) || 30)),
          price: Math.round(priceNum * 100) / 100,
        },
      });
      return;
    }

    if (payload.kind === 'liionWireGauge') {
      onSave({
        ...payload,
        value: {
          ...payload.value,
          name: cleanNameEn,
          awg: Math.max(2, Math.min(28, Math.round(Number(awgStr) || 12))),
          maxRecommendedAmps: Math.max(1, Math.round(Number(maxAmpsStr) || 45)),
          price: Math.round(priceNum * 100) / 100,
        },
      });
      return;
    }

    if (payload.kind === 'liionBms') {
      onSave({
        ...payload,
        value: {
          ...payload.value,
          name: { en: cleanNameEn, nl: cleanNameNl },
          detail: { en: cleanDetEn, nl: cleanDetNl },
          price: Math.round(priceNum * 100) / 100,
          weightG: weightNum,
        },
      });
      return;
    }

    if (payload.kind === 'liionCell') {
      onSave({
        ...payload,
        value: {
          ...payload.value,
          name: cleanNameEn,
          format: cellFormat,
          capacityMah: Math.max(100, Math.round(Number(capMahStr) || 3000)),
          maxAmps: Math.max(1, Math.round(Number(maxAmpsStr) || 20)),
          nominalV: Number(nomVStr) || 3.7,
          maxV: Number(maxVStr) || 4.2,
          minV: Number(minVStr) || 2.5,
          weightG: Math.max(1, weightNum || 45),
          diameterMm: Number(diamMmStr) || (cellFormat === '21700' ? 21.5 : 18.5),
          lengthMm: Number(lenMmStr) || (cellFormat === '21700' ? 70.1 : 65.0),
          unitPrice: Math.round(priceNum * 100) / 100,
          note: { en: cleanDetEn, nl: cleanDetNl },
        },
      });
      return;
    }

    // dronePart -> Product
    const baseProduct = payload.value;
    const role = payload.role;
    const nextMeta = { ...(baseProduct.configuratorMeta ?? { role, weightG: 0 }) };
    nextMeta.role = role;
    nextMeta.weightG = weightNum;

    if (role === 'video') {
      nextMeta.minPropSize = Number(minPropVal) || 1.2;
    } else if (role === 'frame') {
      nextMeta.styles = propStyles.length > 0 ? propStyles : ['open'];
      nextMeta.propSizes = partPropSizes.length > 0 ? partPropSizes : [5.0];
      nextMeta.cells = partCells.length > 0 ? partCells : [4];
      nextMeta.auwAllowanceG = Math.max(0, Math.round(Number(auwStr) || 0));
      nextMeta.baseFlightMin = Math.max(1, Math.round(Number(baseFlightStr) || 8));
    } else if (role === 'motor') {
      nextMeta.propSizes = partPropSizes.length > 0 ? partPropSizes : [5.0];
      nextMeta.cells = partCells.length > 0 ? partCells : [4];
      nextMeta.flightMultiplier = Math.max(0.2, Number(flightMultStr) || 1.0);
    } else if (role === 'prop') {
      const minP = Number(minPropVal) || 1.2;
      const maxP = Math.max(minP, Number(maxPropVal) || minP);
      nextMeta.styles = propStyles.length > 0 ? propStyles : ['open'];
      nextMeta.minPropSize = minP;
      nextMeta.maxPropSize = maxP;
      nextMeta.flightMultiplier = Math.max(0.2, Number(flightMultStr) || 1.0);
    }

    const updatedProduct: Product = {
      ...baseProduct,
      name: { en: cleanNameEn, nl: cleanNameNl },
      shortSpec: { en: cleanDetEn, nl: cleanDetNl },
      description: payload.isNew
        ? {
            en: `${cleanNameEn}: ${cleanDetEn}`,
            nl: `${cleanNameNl}: ${cleanDetNl}`,
          }
        : baseProduct.description,
      price: Math.round(priceNum * 100) / 100,
      leadTimeDays:
        role === 'frame'
          ? Math.max(0, Math.round(Number(leadDaysStr) || 0))
          : baseProduct.leadTimeDays,
      configuratorMeta: nextMeta,
    };

    onSave({
      ...payload,
      value: updatedProduct,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#ECECE8] dark:border-[#24272D]">
        <h3 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">{getTitle()}</h3>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#737780] hover:text-[#111214] dark:hover:text-[#F2F3F5] hover:bg-[#F6F6F4] dark:hover:bg-[#24272D] cursor-pointer"
          aria-label={nl ? 'Sluiten' : 'Close'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-lg bg-[#FEF2F2] dark:bg-[#2D1618] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
          {errorMsg}
        </div>
      )}

      {payload.kind === 'propSize' && (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>
              {nl ? 'Propeller diameter (inch)' : 'Propeller Diameter (inches)'}
            </label>
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="24"
              value={propSizeVal}
              onChange={(e) => setPropSizeVal(e.target.value)}
              className={`${inputCls} font-mono`}
              required
            />
          </div>
          <div>
            <div className={labelCls}>{nl ? 'Geschikte Prop Types' : 'Supported Prop Styles'}</div>
            <div className="flex gap-2">
              {(['open', 'ducted'] as const).map((st) => {
                const active = propStyles.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleStyle(st)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F]'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {st === 'open' ? 'Open Prop' : 'Ducted'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {payload.kind === 'cellCount' && (
        <div className="space-y-4">
          <div>
            <label className={labelCls}>
              {nl ? 'Aantal in serie (S)' : 'Series Cell Count (S)'}
            </label>
            <input
              type="number"
              step="1"
              min="1"
              max="24"
              value={cellsVal}
              onChange={(e) => setCellsVal(e.target.value)}
              className={`${inputCls} font-mono`}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>
                {nl ? 'Min. Propmaat (")' : 'Min Prop Size (")'}
              </label>
              <input
                type="number"
                step="0.1"
                value={minPropVal}
                onChange={(e) => setMinPropVal(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>
                {nl ? 'Max. Propmaat (")' : 'Max Prop Size (")'}
              </label>
              <input
                type="number"
                step="0.1"
                value={maxPropVal}
                onChange={(e) => setMaxPropVal(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      )}

      {(payload.kind === 'dronePart' || payload.kind === 'tuning' || payload.kind === 'liionBms') && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{nl ? 'Naam (Engels)' : 'Name (EN)'}</label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Naam (Nederlands)' : 'Name (NL)'}</label>
              <input
                type="text"
                value={nameNl}
                onChange={(e) => setNameNl(e.target.value)}
                placeholder={nameEn}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>
                {nl ? 'Korte specificatie (EN)' : 'Short Spec / Detail (EN)'}
              </label>
              <input
                type="text"
                value={detailEn}
                onChange={(e) => setDetailEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                {nl ? 'Korte specificatie (NL)' : 'Short Spec / Detail (NL)'}
              </label>
              <input
                type="text"
                value={detailNl}
                onChange={(e) => setDetailNl(e.target.value)}
                placeholder={detailEn}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>{nl ? 'Prijs (€)' : 'Price (€)'}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            {(payload.kind === 'dronePart' || payload.kind === 'liionBms') && (
              <div>
                <label className={labelCls}>{nl ? 'Gewicht (g)' : 'Weight (g)'}</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={weightStr}
                  onChange={(e) => setWeightStr(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            )}
            {(payload.kind === 'tuning' ||
              (payload.kind === 'dronePart' && payload.role === 'frame')) && (
              <div>
                <label className={labelCls}>
                  {payload.kind === 'tuning'
                    ? nl
                      ? 'Extra bouwdagen'
                      : 'Extra Lead Days'
                    : nl
                    ? 'Bouwtijd (dagen)'
                    : 'Lead Time (days)'}
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={leadDaysStr}
                  onChange={(e) => setLeadDaysStr(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            )}
          </div>
        </>
      )}

      {payload.kind === 'dronePart' && payload.role === 'video' && (
        <div>
          <label className={labelCls}>
            {nl ? 'Min. Compatibele Propmaat (")' : 'Min Compatible Prop Size (")'}
          </label>
          <input
            type="number"
            step="0.1"
            min="0.5"
            value={minPropVal}
            onChange={(e) => setMinPropVal(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
      )}

      {payload.kind === 'dronePart' && payload.role === 'frame' && (
        <div className="space-y-3 pt-2 border-t border-[#ECECE8] dark:border-[#24272D]">
          <div>
            <div className={labelCls}>{nl ? 'Prop Styles' : 'Supported Prop Styles'}</div>
            <div className="flex gap-2">
              {(['open', 'ducted'] as const).map((st) => {
                const active = propStyles.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleStyle(st)}
                    className={`px-3 py-1 rounded-md border text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {st === 'open' ? 'Open Prop' : 'Ducted'}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className={labelCls}>{nl ? 'Propmaten (")' : 'Supported Prop Sizes (")'}</div>
            <div className="flex flex-wrap gap-1.5">
              {payload.availablePropSizes.map((sz) => {
                const active = partPropSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      setPartPropSizes((prev) =>
                        prev.includes(sz)
                          ? prev.length > 1
                            ? prev.filter((x) => x !== sz)
                            : prev
                          : [...prev, sz]
                      )
                    }
                    className={`px-2.5 py-1 rounded-md border font-mono text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {sz.toFixed(1)}"
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className={labelCls}>{nl ? 'Ondersteunde Cellen (S)' : 'Supported Cells (S)'}</div>
            <div className="flex flex-wrap gap-1.5">
              {payload.availableCellCounts.map((c) => {
                const active = partCells.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setPartCells((prev) =>
                        prev.includes(c)
                          ? prev.length > 1
                            ? prev.filter((x) => x !== c)
                            : prev
                          : [...prev, c]
                      )
                    }
                    className={`px-2.5 py-1 rounded-md border font-mono text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {c}S
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>
                {nl ? 'Accugewicht Toeslag (g)' : 'Battery Allowance (g)'}
              </label>
              <input
                type="number"
                min="0"
                value={auwStr}
                onChange={(e) => setAuwStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>
                {nl ? 'Basis Vliegtijd (min)' : 'Base Flight Time (min)'}
              </label>
              <input
                type="number"
                min="1"
                value={baseFlightStr}
                onChange={(e) => setBaseFlightStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      )}

      {payload.kind === 'dronePart' && payload.role === 'motor' && (
        <div className="space-y-3 pt-2 border-t border-[#ECECE8] dark:border-[#24272D]">
          <div>
            <div className={labelCls}>{nl ? 'Propmaten (")' : 'Supported Prop Sizes (")'}</div>
            <div className="flex flex-wrap gap-1.5">
              {payload.availablePropSizes.map((sz) => {
                const active = partPropSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      setPartPropSizes((prev) =>
                        prev.includes(sz)
                          ? prev.length > 1
                            ? prev.filter((x) => x !== sz)
                            : prev
                          : [...prev, sz]
                      )
                    }
                    className={`px-2.5 py-1 rounded-md border font-mono text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {sz.toFixed(1)}"
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className={labelCls}>{nl ? 'Ondersteunde Cellen (S)' : 'Supported Cells (S)'}</div>
            <div className="flex flex-wrap gap-1.5">
              {payload.availableCellCounts.map((c) => {
                const active = partCells.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setPartCells((prev) =>
                        prev.includes(c)
                          ? prev.length > 1
                            ? prev.filter((x) => x !== c)
                            : prev
                          : [...prev, c]
                      )
                    }
                    className={`px-2.5 py-1 rounded-md border font-mono text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {c}S
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className={labelCls}>
              {nl ? 'Vliegtijd Factor (bijv. 1.0)' : 'Flight Efficiency Multiplier'}
            </label>
            <input
              type="number"
              step="0.05"
              min="0.3"
              max="2.5"
              value={flightMultStr}
              onChange={(e) => setFlightMultStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>
      )}

      {payload.kind === 'dronePart' && payload.role === 'prop' && (
        <div className="space-y-3 pt-2 border-t border-[#ECECE8] dark:border-[#24272D]">
          <div>
            <div className={labelCls}>{nl ? 'Prop Types' : 'Supported Prop Styles'}</div>
            <div className="flex gap-2">
              {(['open', 'ducted'] as const).map((st) => {
                const active = propStyles.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleStyle(st)}
                    className={`px-3 py-1 rounded-md border text-xs cursor-pointer ${
                      active
                        ? 'border-[#D94E1F] bg-[#FFF8F5] dark:bg-[#241A17] text-[#D94E1F] font-medium'
                        : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                    }`}
                  >
                    {st === 'open' ? 'Open Prop' : 'Ducted'}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>{nl ? 'Min. Maat (")' : 'Min Size (")'}</label>
              <input
                type="number"
                step="0.1"
                value={minPropVal}
                onChange={(e) => setMinPropVal(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Max. Maat (")' : 'Max Size (")'}</label>
              <input
                type="number"
                step="0.1"
                value={maxPropVal}
                onChange={(e) => setMaxPropVal(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Vliegtijd Factor' : 'Efficiency'}</label>
              <input
                type="number"
                step="0.05"
                min="0.3"
                max="2.5"
                value={flightMultStr}
                onChange={(e) => setFlightMultStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      )}

      {payload.kind === 'liionCell' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{nl ? 'Cel Modelnaam' : 'Cell Model Name'}</label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Formaat' : 'Cell Format'}</label>
              <select
                value={cellFormat}
                onChange={(e) => setCellFormat(e.target.value as '21700' | '18650')}
                className={inputCls}
              >
                <option value="21700">21700</option>
                <option value="18650">18650</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelCls}>mAh</label>
              <input
                type="number"
                step="50"
                min="100"
                value={capMahStr}
                onChange={(e) => setCapMahStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Max. A (CDR)' : 'Max Amps (CDR)'}</label>
              <input
                type="number"
                step="1"
                min="1"
                value={maxAmpsStr}
                onChange={(e) => setMaxAmpsStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Prijs / cel (€)' : 'Unit Price (€)'}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Gewicht (g)' : 'Weight (g)'}</label>
              <input
                type="number"
                step="1"
                min="1"
                value={weightStr}
                onChange={(e) => setWeightStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            <div>
              <label className={labelCls}>Nom. V</label>
              <input
                type="number"
                step="0.1"
                value={nomVStr}
                onChange={(e) => setNomVStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Max V</label>
              <input
                type="number"
                step="0.1"
                value={maxVStr}
                onChange={(e) => setMaxVStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Min V</label>
              <input
                type="number"
                step="0.1"
                value={minVStr}
                onChange={(e) => setMinVStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Ø (mm)</label>
              <input
                type="number"
                step="0.1"
                value={diamMmStr}
                onChange={(e) => setDiamMmStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Lengte (mm)' : 'Length (mm)'}</label>
              <input
                type="number"
                step="0.1"
                value={lenMmStr}
                onChange={(e) => setLenMmStr(e.target.value)}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{nl ? 'Notitie (EN)' : 'Note (EN)'}</label>
              <input
                type="text"
                value={detailEn}
                onChange={(e) => setDetailEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>{nl ? 'Notitie (NL)' : 'Note (NL)'}</label>
              <input
                type="text"
                value={detailNl}
                onChange={(e) => setDetailNl(e.target.value)}
                placeholder={detailEn}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {payload.kind === 'liionConnector' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className={labelCls}>{nl ? 'Stekker Naam' : 'Connector Name'}</label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className={inputCls}
              required
            />
          </div>
          <div>
            <label className={labelCls}>{nl ? 'Max. Stroom (A)' : 'Max Amps (A)'}</label>
            <input
              type="number"
              step="1"
              min="1"
              value={maxAmpsStr}
              onChange={(e) => setMaxAmpsStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>{nl ? 'Meerprijs (€)' : 'Price Delta (€)'}</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>
      )}

      {payload.kind === 'liionWireGauge' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className={labelCls}>{nl ? 'Kabelnaam / Isolatie' : 'Wire Gauge Label'}</label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. 12 AWG Silicone"
              className={inputCls}
              required
            />
          </div>
          <div>
            <label className={labelCls}>AWG</label>
            <input
              type="number"
              step="1"
              min="4"
              max="26"
              value={awgStr}
              onChange={(e) => setAwgStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>{nl ? 'Max. Stroom (A)' : 'Max Amps (A)'}</label>
            <input
              type="number"
              step="1"
              min="1"
              value={maxAmpsStr}
              onChange={(e) => setMaxAmpsStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>{nl ? 'Meerprijs (€)' : 'Price Delta (€)'}</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
        >
          {nl ? 'Annuleren' : 'Cancel'}
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D94E1F] hover:bg-[#BF4117] text-[#FFFFFF] cursor-pointer"
        >
          {nl ? 'Optie Opslaan' : 'Save Option'}
        </button>
      </div>
    </form>
  );
};
