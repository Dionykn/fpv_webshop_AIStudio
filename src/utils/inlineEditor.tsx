import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import initialOverrides from '../data/contentOverrides.json';
import { LiIonCellOption } from '../data/catalog';
import { Dictionary } from '../i18n';
import {
  DroneCellCountOption,
  DronePropSizeOption,
  DroneTuningOption,
  LiIonBmsOption,
  LiIonConnectorOption,
  LiIonWireGaugeOption,
  Locale,
  Product,
} from '../types';
import { FilamentColorSpec, PrintMaterialSpec } from './printModelUtils';

export interface ConfiguratorOverrides {
  dronePropSizes?: DronePropSizeOption[];
  droneCellCounts?: DroneCellCountOption[];
  droneTuningOptions?: DroneTuningOption[];
  liionCells?: LiIonCellOption[];
  liionSeriesOptions?: number[];
  liionParallelOptions?: number[];
  liionConnectors?: LiIonConnectorOption[];
  liionWireGauges?: LiIonWireGaugeOption[];
  liionBmsOptions?: LiIonBmsOption[];
  printMaterials?: PrintMaterialSpec[];
  printColors?: FilamentColorSpec[];
  printLayerHeights?: number[];
  printWallLoops?: number[];
}

export interface ContentOverrides {
  dictionary: {
    en: Record<string, string>;
    nl: Record<string, string>;
  };
  products: Record<
    string,
    {
      name?: Partial<Record<Locale, string>>;
      shortSpec?: Partial<Record<Locale, string>>;
      description?: Partial<Record<Locale, string>>;
    }
  >;
  configurator?: ConfiguratorOverrides;
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const STORAGE_KEY = 'fpv_webshop_inline_overrides';

function normalizeOverrides(raw: unknown): ContentOverrides {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<ContentOverrides>;
  return {
    dictionary: {
      en: { ...(obj.dictionary?.en ?? {}) },
      nl: { ...(obj.dictionary?.nl ?? {}) },
    },
    products: { ...(obj.products ?? {}) },
    configurator: obj.configurator && typeof obj.configurator === 'object'
      ? { ...obj.configurator }
      : {},
  };
}

function setByPath(target: unknown, path: string, value: string): void {
  const parts = path.split('.');
  let curr: Record<string, unknown> | unknown[] = target as Record<string, unknown>;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (Array.isArray(curr)) {
      const idx = Number(key);
      if (!Number.isInteger(idx) || idx < 0 || idx >= curr.length) return;
      curr = curr[idx] as Record<string, unknown> | unknown[];
    } else if (curr && typeof curr === 'object' && key in curr) {
      curr = curr[key] as Record<string, unknown> | unknown[];
    } else {
      return;
    }
  }
  const last = parts[parts.length - 1];
  if (Array.isArray(curr)) {
    const idx = Number(last);
    if (Number.isInteger(idx) && idx >= 0 && idx < curr.length) {
      curr[idx] = value;
    }
  } else if (curr && typeof curr === 'object' && last in curr) {
    curr[last] = value;
  }
}

export function applyDictionaryOverrides(
  base: Dictionary,
  overrides: Record<string, string>
): Dictionary {
  const entries = Object.entries(overrides);
  if (entries.length === 0) return base;
  const cloned = structuredClone(base) as Dictionary;
  for (const [path, val] of entries) {
    if (typeof val === 'string') {
      setByPath(cloned, path, val);
    }
  }
  return cloned;
}

export function applyProductOverrides(
  products: Product[],
  productOverrides: ContentOverrides['products']
): Product[] {
  if (!productOverrides || Object.keys(productOverrides).length === 0) return products;
  return products.map((product) => {
    const ov = productOverrides[product.id];
    if (!ov) return product;
    return {
      ...product,
      name: ov.name ? { ...product.name, ...ov.name } : product.name,
      shortSpec: ov.shortSpec ? { ...product.shortSpec, ...ov.shortSpec } : product.shortSpec,
      description: ov.description
        ? { ...product.description, ...ov.description }
        : product.description,
    };
  });
}

interface EditModeContextValue {
  isEditMode: boolean;
  setEditMode: React.Dispatch<React.SetStateAction<boolean>>;
  saveStatus: SaveStatus;
  overrides: ContentOverrides;
  overrideCount: number;
  updateDictText: (path: string, value: string) => void;
  updateProductText: (
    productId: string,
    field: 'name' | 'shortSpec' | 'description',
    value: string
  ) => void;
  clearProductTextOverride: (productId: string) => void;
  updateConfiguratorOverrides: (patch: Partial<ConfiguratorOverrides>) => void;
  resetAllEdits: () => void;
}

const EditModeContext = createContext<EditModeContextValue | null>(null);

export const EditModeProvider: React.FC<{
  locale: Locale;
  children: React.ReactNode;
}> = ({ locale, children }) => {
  const [isEditMode, setEditMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [overrides, setOverrides] = useState<ContentOverrides>(() => {
    const fileOverrides = normalizeOverrides(initialOverrides);

    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          return normalizeOverrides(JSON.parse(saved));
        }
      } catch {
        // Ignore storage read errors
      }
    }
    return fileOverrides;
  });

  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const fileNormalized = normalizeOverrides(initialOverrides);
      const localNormalized = normalizeOverrides(JSON.parse(saved));
      if (JSON.stringify(localNormalized) !== JSON.stringify(fileNormalized)) {
        void fetch('/__fpv_webshop/save-edits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localNormalized),
        }).catch(() => {
          // Ignore sync errors
        });
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persistOverrides = useCallback(async (next: ContentOverrides) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }

    if (import.meta.env.DEV) {
      setSaveStatus('saving');
      try {
        const res = await fetch('/__fpv_webshop/save-edits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        });
        setSaveStatus(res.ok ? 'saved' : 'error');
      } catch {
        setSaveStatus('error');
      }
    } else {
      setSaveStatus('saved');
    }
  }, []);

  const updateDictText = useCallback(
    (path: string, value: string) => {
      setOverrides((prev) => {
        const next: ContentOverrides = {
          ...prev,
          dictionary: {
            ...prev.dictionary,
            [locale]: {
              ...prev.dictionary[locale],
              [path]: value,
            },
          },
        };
        void persistOverrides(next);
        return next;
      });
    },
    [locale, persistOverrides]
  );

  const updateProductText = useCallback(
    (productId: string, field: 'name' | 'shortSpec' | 'description', value: string) => {
      setOverrides((prev) => {
        const currentProduct = prev.products[productId] ?? {};
        const next: ContentOverrides = {
          ...prev,
          products: {
            ...prev.products,
            [productId]: {
              ...currentProduct,
              [field]: {
                ...(currentProduct[field] ?? {}),
                [locale]: value,
              },
            },
          },
        };
        void persistOverrides(next);
        return next;
      });
    },
    [locale, persistOverrides]
  );

  const clearProductTextOverride = useCallback(
    (productId: string) => {
      setOverrides((prev) => {
        if (!(productId in prev.products)) return prev;
        const restProducts = { ...prev.products };
        delete restProducts[productId];
        const next: ContentOverrides = {
          ...prev,
          products: restProducts,
        };
        void persistOverrides(next);
        return next;
      });
    },
    [persistOverrides]
  );

  const updateConfiguratorOverrides = useCallback(
    (patch: Partial<ConfiguratorOverrides>) => {
      setOverrides((prev) => {
        const next: ContentOverrides = {
          ...prev,
          configurator: {
            ...(prev.configurator ?? {}),
            ...patch,
          },
        };
        void persistOverrides(next);
        return next;
      });
    },
    [persistOverrides]
  );

  const resetAllEdits = useCallback(() => {
    const empty: ContentOverrides = {
      dictionary: { en: {}, nl: {} },
      products: {},
      configurator: {},
    };
    setOverrides(empty);
    void persistOverrides(empty);
  }, [persistOverrides]);

  const overrideCount = useMemo(() => {
    return (
      Object.keys(overrides.dictionary.en).length +
      Object.keys(overrides.dictionary.nl).length +
      Object.keys(overrides.products).length +
      Object.keys(overrides.configurator ?? {}).length
    );
  }, [overrides]);

  const value = useMemo<EditModeContextValue>(
    () => ({
      isEditMode,
      setEditMode,
      saveStatus,
      overrides,
      overrideCount,
      updateDictText,
      updateProductText,
      clearProductTextOverride,
      updateConfiguratorOverrides,
      resetAllEdits,
    }),
    [
      isEditMode,
      saveStatus,
      overrides,
      overrideCount,
      updateDictText,
      updateProductText,
      clearProductTextOverride,
      updateConfiguratorOverrides,
      resetAllEdits,
    ]
  );

  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
};

export function useEditMode(): EditModeContextValue {
  const ctx = useContext(EditModeContext);
  if (!ctx) {
    throw new Error('useEditMode must be used within an EditModeProvider');
  }
  return ctx;
}

