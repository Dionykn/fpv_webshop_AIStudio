import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Search,
  X,
  Upload,
} from 'lucide-react';
import { Dictionary } from '../i18n';
import {
  ConfiguratorPartMeta,
  DronePartRole,
  DronePropStyle,
  Locale,
  Product,
  ProductCategory,
  ProductSpecRow,
  ProductVariant,
} from '../types';
import { droneCellCounts, dronePropSizes } from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface AdminPanelProps {
  locale: Locale;
  t: Dictionary;
  products: Product[];
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onResetDefaults: () => void;
}

const STUDIO_VISUAL_PRESETS: Array<{
  key: string;
  label: string;
  image?: string;
  svgType?: Product['svgType'];
}> = [
  {
    key: 'photo_lr5',
    label: 'Photo: 5" Long-Range FPV Drone',
    image: '/src/assets/images/product_fpv_longrange_5_1796523067391.jpg',
  },
  {
    key: 'photo_cw35',
    label: 'Photo: 3.5" Cinewhoop FPV Drone',
    image: '/src/assets/images/product_fpv_cinewhoop_35_1796523067933.jpg',
  },
  {
    key: 'photo_6s2p',
    label: 'Photo: 6S2P 21700 Li-Ion Pack',
    image: '/src/assets/images/product_liion_pack_6s2p_1796523067446.jpg',
  },
  {
    key: 'photo_fc',
    label: 'Photo: F722 + 60A ESC Stack',
    image: '/src/assets/images/product_diy_fc_stack_1796523068262.jpg',
  },
  {
    key: 'photo_welder',
    label: 'Photo: PulseWeld Spot Welder',
    image: '/src/assets/images/product_diy_spot_welder_1796523067983.jpg',
  },
  {
    key: 'svg_cruiser_7',
    label: 'Schematic: 7" Twin-Arm Frame',
    svgType: 'cruiser_7',
  },
  {
    key: 'svg_pack_4s',
    label: 'Schematic: 4S1P 18650 Pack',
    svgType: 'pack_4s_18650',
  },
  {
    key: 'svg_elrs_rx',
    label: 'Schematic: Diversity ELRS RX',
    svgType: 'elrs_rx',
  },
  {
    key: 'svg_iron',
    label: 'Schematic: 100W PD Soldering Iron',
    svgType: 'soldering_iron',
  },
  {
    key: 'svg_drone_frame',
    label: 'Schematic: T700 Carbon Frame + Stack',
    svgType: 'drone_frame',
  },
  {
    key: 'svg_drone_motor',
    label: 'Schematic: Brushless Motor Set (4×)',
    svgType: 'drone_motor',
  },
  {
    key: 'svg_drone_prop',
    label: 'Schematic: Polycarbonate Prop Set',
    svgType: 'drone_prop',
  },
  {
    key: 'svg_video_vtx',
    label: 'Schematic: FPV VTX + Camera Module',
    svgType: 'video_vtx',
  },
  {
    key: 'svg_gps_module',
    label: 'Schematic: M10 GNSS + Compass',
    svgType: 'gps_module',
  },
];

type VisualMode = 'preset' | 'url' | 'upload';

function createEmptyProduct(): Product {
  return {
    id: `vw-custom-${Date.now()}`,
    sku: `VW-NEW-${Math.floor(100 + Math.random() * 900)}`,
    category: 'fpv_drones',
    name: { en: '', nl: '' },
    shortSpec: { en: '', nl: '' },
    description: { en: '', nl: '' },
    price: 99,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: STUDIO_VISUAL_PRESETS[0].image,
    variants: [
      {
        id: 'std',
        label: { en: 'Standard Edition', nl: 'Standaard Uitvoering' },
        priceDelta: 0,
        skuSuffix: 'STD',
      },
    ],
    specs: [
      {
        label: { en: 'Origin', nl: 'Herkomst' },
        value: { en: 'Eindhoven Workshop', nl: 'Werkplaats Eindhoven' },
      },
    ],
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  locale,
  t,
  products,
  onSaveProduct,
  onDeleteProduct,
  onResetDefaults,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | ProductCategory>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [visualMode, setVisualMode] = useState<VisualMode>('preset');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('photo_lr5');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat !== 'all' && p.category !== filterCat) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.name.nl.toLowerCase().includes(q)
      );
    });
  }, [products, filterCat, searchQuery]);

  const openCreateModal = () => {
    const fresh = createEmptyProduct();
    setEditingProduct(fresh);
    setIsNewProduct(true);
    setVisualMode('preset');
    setSelectedPresetKey('photo_lr5');
  };

  const openEditModal = (product: Product) => {
    const cloned: Product = JSON.parse(JSON.stringify(product));
    setEditingProduct(cloned);
    setIsNewProduct(false);

    const matchedPreset = STUDIO_VISUAL_PRESETS.find(
      (pr) =>
        (pr.image && pr.image === cloned.image) ||
        (pr.svgType && pr.svgType === cloned.svgType)
    );
    if (matchedPreset) {
      setVisualMode('preset');
      setSelectedPresetKey(matchedPreset.key);
    } else if (cloned.image?.startsWith('data:')) {
      setVisualMode('upload');
    } else {
      setVisualMode('url');
    }
  };

  const handlePresetChange = (key: string) => {
    setSelectedPresetKey(key);
    const found = STUDIO_VISUAL_PRESETS.find((p) => p.key === key);
    if (!found || !editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      image: found.image,
      svgType: found.svgType,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingProduct((curr) =>
          curr ? { ...curr, image: reader.result as string, svgType: undefined } : curr
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const normalized: Product = {
      ...editingProduct,
      name: {
        en: editingProduct.name.en.trim() || editingProduct.name.nl.trim(),
        nl: editingProduct.name.nl.trim() || editingProduct.name.en.trim(),
      },
      shortSpec: {
        en: editingProduct.shortSpec.en.trim() || editingProduct.shortSpec.nl.trim(),
        nl: editingProduct.shortSpec.nl.trim() || editingProduct.shortSpec.en.trim(),
      },
      description: {
        en: editingProduct.description.en.trim() || editingProduct.description.nl.trim(),
        nl: editingProduct.description.nl.trim() || editingProduct.description.en.trim(),
      },
      variants: editingProduct.variants.filter(
        (v) => v.label.en.trim() || v.label.nl.trim()
      ),
      specs: editingProduct.specs.filter(
        (s) => (s.label.en.trim() || s.label.nl.trim()) && (s.value.en.trim() || s.value.nl.trim())
      ),
    };

    onSaveProduct(normalized, isNewProduct);
    setEditingProduct(null);
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editingProduct) return;
    const next = [...editingProduct.variants];
    next[idx] = { ...next[idx], ...patch };
    setEditingProduct({ ...editingProduct, variants: next });
  };

  const updateSpec = (idx: number, patch: Partial<ProductSpecRow>) => {
    if (!editingProduct) return;
    const next = [...editingProduct.specs];
    next[idx] = { ...next[idx], ...patch };
    setEditingProduct({ ...editingProduct, specs: next });
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]">
              {t.admin.pageTitle}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
              {t.admin.pageSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {confirmReset ? (
              <div className="inline-flex items-center gap-2 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md cursor-pointer"
                >
                  {t.admin.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:text-[#111214] dark:hover:text-[#F2F3F5] hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.admin.resetDefaults}</span>
              </button>
            )}

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addProduct}</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit">
            {(['all', 'fpv_drones', 'liion_packs', 'drone_parts', 'diy_electronics'] as const).map((cat) => {
              const active = filterCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                      : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                  }`}
                >
                  {t.catalog.filters[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
              {filteredProducts.length} {t.admin.totalProducts}
            </span>
            <div className="relative">
              <Search className="w-4 h-4 text-[#4B4E54] dark:text-[#A4A8B0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.searchPlaceholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] placeholder:text-[#737780] dark:placeholder:text-[#7E838C] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
              />
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 p-12 text-center bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl text-sm text-[#4B4E54] dark:text-[#A4A8B0]">
            {t.admin.emptyState}
          </div>
        ) : (
          <div className="mt-6 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] text-xs font-semibold text-[#4B4E54] dark:text-[#A4A8B0]">
                    <th className="py-3.5 px-4">{t.admin.colProduct}</th>
                    <th className="py-3.5 px-4">{t.admin.colCategory}</th>
                    <th className="py-3.5 px-4">{t.admin.colStatus}</th>
                    <th className="py-3.5 px-4 text-right">{t.admin.colPrice}</th>
                    <th className="py-3.5 px-4 text-right">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECECE8] dark:divide-[#24272D] text-sm">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-[#F6F6F4]/60 dark:hover:bg-[#22252A]/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-16 h-12 rounded-md overflow-hidden border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8] dark:bg-[#22252A] shrink-0">
                            <ProductMedia product={product} alt={product.name[locale]} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111214] dark:text-[#F2F3F5] truncate max-w-[260px]">
                              {product.name[locale]}
                            </div>
                            <div className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] truncate max-w-[260px]">
                              {product.sku} · {product.shortSpec[locale]}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4B4E54] dark:text-[#A4A8B0] whitespace-nowrap">
                        {t.catalog.categoryNames[product.category]}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span
                          className={
                            product.stockStatus === 'in_stock'
                              ? 'text-[#15803D] dark:text-[#4ADE80] font-medium'
                              : 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                          }
                        >
                          {product.stockStatus === 'in_stock'
                            ? t.catalog.inStock
                            : `${t.catalog.builtToOrder} (${product.leadTimeDays}d)`}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] text-right tabular-nums whitespace-nowrap">
                        € {product.price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 text-xs font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md cursor-pointer"
                            >
                              {t.admin.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t.admin.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#DC2626] dark:text-[#F87171] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md hover:border-[#DC2626] dark:hover:border-[#F87171] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.admin.delete}</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit Product Card Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#111214]/65 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-editor-title"
        >
          <div
            className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-3xl w-full my-auto max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#D8D8D2] dark:border-[#2B2F36] flex items-center justify-between shrink-0">
              <h2
                id="admin-editor-title"
                className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
              >
                {isNewProduct ? t.admin.modalCreateTitle : t.admin.modalEditTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label={t.modal.close}
                className="p-1.5 -mr-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="admin-product-form"
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Core Metadata Row */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.skuLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProduct.sku}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sku: e.target.value })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.categoryLabel}
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="fpv_drones">{t.catalog.categoryNames.fpv_drones}</option>
                    <option value="liion_packs">{t.catalog.categoryNames.liion_packs}</option>
                    <option value="drone_parts">{t.catalog.categoryNames.drone_parts}</option>
                    <option value="diy_electronics">{t.catalog.categoryNames.diy_electronics}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.stockLabel}
                  </label>
                  <select
                    value={editingProduct.stockStatus}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockStatus: e.target.value as 'in_stock' | 'built_to_order',
                      })
                    }
                    className={inputClass}
                  >
                    <option value="in_stock">{t.catalog.inStock}</option>
                    <option value="built_to_order">{t.catalog.builtToOrder}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.priceLabel}
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Number(e.target.value) || 0,
                        })
                      }
                      className={`${inputClass} px-2.5 font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.leadTimeLabel}
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={editingProduct.leadTimeDays}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          leadTimeDays: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className={`${inputClass} px-2.5 font-mono`}
                    />
                  </div>
                </div>
              </div>

              {/* Names EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.nameEnLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProduct.name.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: { ...editingProduct.name, en: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.nameNlLabel}
                  </label>
                  <input
                    type="text"
                    value={editingProduct.name.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: { ...editingProduct.name, nl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Short Spec Line EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.shortSpecEnLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProduct.shortSpec.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortSpec: { ...editingProduct.shortSpec, en: e.target.value },
                      })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.shortSpecNlLabel}
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortSpec.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortSpec: { ...editingProduct.shortSpec, nl: e.target.value },
                      })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Full Descriptions EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.descEnLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: { ...editingProduct.description, en: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.descNlLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: { ...editingProduct.description, nl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Visual Source Picker + Preview */}
              <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113]">
                <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.admin.visualSourceLabel}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8] dark:bg-[#22252A]">
                    <ProductMedia product={editingProduct} alt={editingProduct.name[locale] || 'Preview'} />
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <div className="flex flex-wrap gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit">
                      {(['preset', 'url', 'upload'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setVisualMode(m)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                            visualMode === m
                              ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                              : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                          }`}
                        >
                          {m === 'preset'
                            ? t.admin.presetPhotoOption
                            : m === 'url'
                            ? t.admin.customUrlOption
                            : t.admin.uploadFileOption}
                        </button>
                      ))}
                    </div>

                    {visualMode === 'preset' && (
                      <select
                        value={selectedPresetKey}
                        onChange={(e) => handlePresetChange(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                      >
                        {STUDIO_VISUAL_PRESETS.map((preset) => (
                          <option key={preset.key} value={preset.key}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {visualMode === 'url' && (
                      <input
                        type="text"
                        value={editingProduct.image ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            image: e.target.value,
                            svgType: undefined,
                          })
                        }
                        placeholder={t.admin.imageUrlPlaceholder}
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                      />
                    )}

                    {visualMode === 'upload' && (
                      <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{t.admin.uploadFileOption}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Variants Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.variantsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...editingProduct.variants,
                          {
                            id: `var-${Date.now()}`,
                            label: { en: '', nl: '' },
                            priceDelta: 0,
                            skuSuffix: 'OPT',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.addVariant}</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.variants.map((variant, idx) => (
                    <div
                      key={variant.id}
                      className="grid grid-cols-12 gap-2 items-center bg-[#F6F6F4] dark:bg-[#101113] p-2 rounded-lg border border-[#ECECE8] dark:border-[#24272D]"
                    >
                      <input
                        type="text"
                        placeholder="Label (EN)"
                        value={variant.label.en}
                        onChange={(e) =>
                          updateVariant(idx, {
                            label: { ...variant.label, en: e.target.value },
                          })
                        }
                        className="col-span-4 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Label (NL)"
                        value={variant.label.nl}
                        onChange={(e) =>
                          updateVariant(idx, {
                            label: { ...variant.label, nl: e.target.value },
                          })
                        }
                        className="col-span-4 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="number"
                        placeholder="+€"
                        value={variant.priceDelta}
                        onChange={(e) =>
                          updateVariant(idx, { priceDelta: Number(e.target.value) || 0 })
                        }
                        className="col-span-2 px-2 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="SKU"
                        value={variant.skuSuffix}
                        onChange={(e) => updateVariant(idx, { skuSuffix: e.target.value })}
                        className="col-span-1 px-2 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: editingProduct.variants.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="col-span-1 flex justify-center text-[#737780] dark:text-[#8E939D] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specs Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.specsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: [
                          ...editingProduct.specs,
                          { label: { en: '', nl: '' }, value: { en: '', nl: '' } },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.addSpec}</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-[#F6F6F4] dark:bg-[#101113] p-2 rounded-lg border border-[#ECECE8] dark:border-[#24272D]"
                    >
                      <input
                        type="text"
                        placeholder="Spec (EN)"
                        value={spec.label.en}
                        onChange={(e) =>
                          updateSpec(idx, { label: { ...spec.label, en: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Value (EN)"
                        value={spec.value.en}
                        onChange={(e) =>
                          updateSpec(idx, { value: { ...spec.value, en: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Spec (NL)"
                        value={spec.label.nl}
                        onChange={(e) =>
                          updateSpec(idx, { label: { ...spec.label, nl: e.target.value } })
                        }
                        className="col-span-2 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Value (NL)"
                        value={spec.value.nl}
                        onChange={(e) =>
                          updateSpec(idx, { value: { ...spec.value, nl: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="col-span-1 flex justify-center text-[#737780] dark:text-[#8E939D] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Configurator Compatibility Metadata */}
              <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] space-y-4">
                <div>
                  <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.configuratorSectionTitle}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.admin.configuratorSectionHint}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.configuratorRole}
                    </label>
                    <select
                      value={editingProduct.configuratorMeta?.role ?? ''}
                      onChange={(e) => {
                        const val = e.target.value as '' | DronePartRole;
                        if (!val) {
                          setEditingProduct({ ...editingProduct, configuratorMeta: undefined });
                          return;
                        }
                        const curr = editingProduct.configuratorMeta;
                        const nextMeta: ConfiguratorPartMeta = {
                          role: val,
                          weightG: curr?.weightG ?? 20,
                          styles:
                            val === 'frame' || val === 'prop'
                              ? curr?.styles?.length
                                ? curr.styles
                                : ['open', 'ducted']
                              : undefined,
                          propSizes:
                            val === 'frame' || val === 'motor'
                              ? curr?.propSizes?.length
                                ? curr.propSizes
                                : [5.0]
                              : undefined,
                          cells:
                            val === 'frame' || val === 'motor'
                              ? curr?.cells?.length
                                ? curr.cells
                                : [4, 6]
                              : undefined,
                          minPropSize:
                            val === 'video' || val === 'prop' ? curr?.minPropSize ?? 1.2 : undefined,
                          maxPropSize: val === 'prop' ? curr?.maxPropSize ?? 5.0 : undefined,
                          auwAllowanceG:
                            val === 'frame' ? curr?.auwAllowanceG ?? 180 : undefined,
                          baseFlightMin:
                            val === 'frame' ? curr?.baseFlightMin ?? 10 : undefined,
                          flightMultiplier:
                            val === 'motor' || val === 'prop'
                              ? curr?.flightMultiplier ?? 1.0
                              : undefined,
                          videoIds: val === 'frame' ? curr?.videoIds : undefined,
                        };
                        setEditingProduct({ ...editingProduct, configuratorMeta: nextMeta });
                      }}
                      className={inputClass}
                    >
                      <option value="">{t.admin.roleNone}</option>
                      <option value="frame">{t.admin.roleFrame}</option>
                      <option value="motor">{t.admin.roleMotor}</option>
                      <option value="prop">{t.admin.roleProp}</option>
                      <option value="video">{t.admin.roleVideo}</option>
                      <option value="rx">{t.admin.roleRx}</option>
                      <option value="gps">{t.admin.roleGps}</option>
                    </select>
                  </div>

                  {editingProduct.configuratorMeta && (
                    <div>
                      <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                        {t.admin.weightGrams}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editingProduct.configuratorMeta.weightG}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            configuratorMeta: {
                              ...editingProduct.configuratorMeta!,
                              weightG: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  )}
                </div>

                {editingProduct.configuratorMeta &&
                  (editingProduct.configuratorMeta.role === 'frame' ||
                    editingProduct.configuratorMeta.role === 'prop') && (
                    <div>
                      <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                        {t.admin.propStylesLabel}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(['open', 'ducted'] as DronePropStyle[]).map((style) => {
                          const active =
                            editingProduct.configuratorMeta?.styles?.includes(style) ?? false;
                          return (
                            <button
                              key={style}
                              type="button"
                              onClick={() => {
                                const current = editingProduct.configuratorMeta?.styles ?? [];
                                const next = active
                                  ? current.filter((s) => s !== style)
                                  : [...current, style];
                                if (next.length === 0) return;
                                setEditingProduct({
                                  ...editingProduct,
                                  configuratorMeta: {
                                    ...editingProduct.configuratorMeta!,
                                    styles: next,
                                  },
                                });
                              }}
                              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                  : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                              }`}
                            >
                              {style === 'open'
                                ? t.configurator.drone.openProp
                                : t.configurator.drone.ductedProp}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  (editingProduct.configuratorMeta.role === 'frame' ||
                    editingProduct.configuratorMeta.role === 'motor') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {t.admin.propSizesLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {dronePropSizes.map((size) => {
                            const active =
                              editingProduct.configuratorMeta?.propSizes?.includes(size) ?? false;
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() => {
                                  const current = editingProduct.configuratorMeta?.propSizes ?? [];
                                  const next = active
                                    ? current.filter((s) => s !== size)
                                    : [...current, size];
                                  if (next.length === 0) return;
                                  setEditingProduct({
                                    ...editingProduct,
                                    configuratorMeta: {
                                      ...editingProduct.configuratorMeta!,
                                      propSizes: next.sort((a, b) => a - b),
                                    },
                                  });
                                }}
                                className={`px-2 py-1 text-xs font-mono rounded border cursor-pointer ${
                                  active
                                    ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                    : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                                }`}
                              >
                                {size.toFixed(1)}"
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {t.admin.cellsLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {droneCellCounts.map((cell) => {
                            const active =
                              editingProduct.configuratorMeta?.cells?.includes(cell) ?? false;
                            return (
                              <button
                                key={cell}
                                type="button"
                                onClick={() => {
                                  const current = editingProduct.configuratorMeta?.cells ?? [];
                                  const next = active
                                    ? current.filter((c) => c !== cell)
                                    : [...current, cell];
                                  if (next.length === 0) return;
                                  setEditingProduct({
                                    ...editingProduct,
                                    configuratorMeta: {
                                      ...editingProduct.configuratorMeta!,
                                      cells: next.sort((a, b) => a - b),
                                    },
                                  });
                                }}
                                className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer ${
                                  active
                                    ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                    : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                                }`}
                              >
                                {cell}S
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'video' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.minPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.minPropSize ?? 1.2}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                minPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'prop' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.minPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.minPropSize ?? 1.2}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                minPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.maxPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.maxPropSize ?? 5.0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                maxPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.flightMultiplierLabel}
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.5"
                          max="2"
                          value={editingProduct.configuratorMeta.flightMultiplier ?? 1.0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                flightMultiplier: Number(e.target.value) || 1.0,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'frame' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.auwAllowanceLabel}
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={editingProduct.configuratorMeta.auwAllowanceG ?? 150}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                auwAllowanceG: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.baseFlightMinLabel}
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editingProduct.configuratorMeta.baseFlightMin ?? 8}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                baseFlightMin: Math.max(1, Number(e.target.value) || 1),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'motor' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.flightMultiplierLabel}
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.5"
                          max="2"
                          value={editingProduct.configuratorMeta.flightMultiplier ?? 1.0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                flightMultiplier: Number(e.target.value) || 1.0,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}
              </div>
            </form>

            <div className="px-6 py-4 border-t border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
              >
                {t.admin.cancel}
              </button>
              <button
                type="submit"
                form="admin-product-form"
                className="px-5 py-2.5 bg-[#D94E1F] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
              >
                {t.admin.saveProduct}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
