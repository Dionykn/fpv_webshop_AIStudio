import React, { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { Dictionary } from '../i18n';
import {
  AvailabilityStatusOption,
  CartItem,
  CategoryOption,
  Locale,
  Product,
} from '../types';
import {
  formatUnifiedProductStatus,
  getCategoryLabel,
  getStatusOption,
  getStatusTextClass,
  getSubcategoryLabel,
  getUnifiedStatusBadgeClass,
  resolveProductCondition,
  resolveProductListingType,
} from '../data/taxonomy';
import { ProductMedia } from './ProductMedia';

interface ProductModalProps {
  product: Product | null;
  locale: Locale;
  t: Dictionary;
  categories: CategoryOption[];
  availabilityStatuses: AvailabilityStatusOption[];
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  locale,
  t,
  categories,
  availabilityStatuses,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const finalPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const fullSku = activeVariant ? `${product.sku}-${activeVariant.skuSuffix}` : product.sku;
  const statusOpt = getStatusOption(availabilityStatuses, product.stockStatus);
  const subLabel = getSubcategoryLabel(categories, product.category, product.subcategory, locale);
  const condition = resolveProductCondition(product);
  const listingType = resolveProductListingType(product);
  const isOutOfStock = product.stockStatus === 'out_of_stock';

  const statusLabel = formatUnifiedProductStatus(listingType, condition, t.catalog);

  const assuranceText =
    listingType === 'custom'
      ? t.modal.assurance.custom
      : listingType === 'resale'
        ? condition === 'opened'
          ? t.modal.assurance.resale_opened
          : t.modal.assurance.resale_used
        : t.modal.assurance.retail;

  const handleAdd = () => {
    if (isOutOfStock) return;
    const baseSub = activeVariant ? activeVariant.label[locale] : product.shortSpec[locale];
    onAddToCart({
      cartItemId: `${product.id}-${activeVariant?.id ?? 'default'}`,
      kind: 'catalog',
      title: product.name[locale],
      subtitle: `${statusLabel} — ${baseSub}`,
      unitPrice: finalPrice,
      quantity: 1,
      image: product.image,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111214]/65 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-4xl w-full overflow-hidden shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECECE8] dark:border-[#24272D]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
            <span>{getCategoryLabel(categories, product.category, locale)}</span>
            {subLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{subLabel}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              {t.modal.sku}: {fullSku}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="p-2 -mr-2 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Media Column */}
          <div className="md:col-span-6 bg-[#ECECE8] dark:bg-[#22252A] border-b md:border-b-0 md:border-r border-[#D8D8D2] dark:border-[#2B2F36] aspect-[4/3] md:aspect-auto flex items-center justify-center">
            <ProductMedia product={product} alt={product.name[locale]} />
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className={`text-xs ${getStatusTextClass(statusOpt.tone)}`}>
                  {statusOpt.id === 'in_stock'
                    ? `${statusOpt.label[locale] || statusOpt.label.en} · ${t.modal.readyToShip}`
                    : statusOpt.id === 'built_to_order'
                      ? `${statusOpt.label[locale] || statusOpt.label.en} · ${product.leadTimeDays} ${t.modal.days}`
                      : isOutOfStock || product.leadTimeDays <= 1
                        ? statusOpt.label[locale] || statusOpt.label.en
                        : `${statusOpt.label[locale] || statusOpt.label.en} · ${product.leadTimeDays} ${t.modal.days}`}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${getUnifiedStatusBadgeClass(listingType, condition)}`}
                  >
                    {statusLabel}
                  </span>
                </div>
              </div>

              <h2
                id="pdp-title"
                className="mt-2.5 text-xl md:text-2xl font-semibold text-[#111214] dark:text-[#F2F3F5]"
              >
                {product.name[locale]}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
                {product.description[locale]}
              </p>

              <div className="mt-4 px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed bg-[#F6F6F4] dark:bg-[#101113] border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]">
                <span className="font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {statusLabel}:
                </span>{' '}
                {assuranceText}
              </div>

              {/* Variants */}
              {product.variants.length > 0 && (
                <div className="mt-5">
                  <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2">
                    {t.modal.selectOption}
                  </div>
                  <div className="space-y-2">
                    {product.variants.map((variant) => {
                      const isSel = variant.id === activeVariant?.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`w-full px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                            isSel
                              ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] font-semibold text-[#111214] dark:text-[#F2F3F5]'
                              : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0] hover:border-[#111214] dark:hover:border-[#6B7280]'
                          }`}
                        >
                          <span>{variant.label[locale]}</span>
                          <span className="font-mono tabular-nums">
                            {variant.priceDelta === 0
                              ? '—'
                              : variant.priceDelta > 0
                              ? `+€${variant.priceDelta}`
                              : `-€${Math.abs(variant.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Technical Specs */}
              <div className="mt-6">
                <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] mb-2">
                  {t.modal.specifications}
                </div>
                <dl className="divide-y divide-[#ECECE8] dark:divide-[#24272D] border-y border-[#ECECE8] dark:border-[#24272D] text-xs">
                  {product.specs.map((spec, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-[#4B4E54] dark:text-[#A4A8B0]">{spec.label[locale]}</dt>
                      <dd className="font-mono text-[#111214] dark:text-[#F2F3F5] text-right">
                        {spec.value[locale]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D8D8D2] dark:border-[#2B2F36] flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-2xl font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  € {finalPrice.toFixed(2)}
                </div>
                <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                  {t.modal.vatIncluded}
                </div>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  isOutOfStock
                    ? 'bg-[#ECECE8] dark:bg-[#26282C] text-[#737780] dark:text-[#7E838C] cursor-not-allowed'
                    : added
                      ? 'bg-[#15803D] text-[#FFFFFF] cursor-pointer'
                      : 'bg-[#D94E1F] text-[#FFFFFF] hover:bg-[#BF4117] cursor-pointer'
                }`}
              >
                {isOutOfStock ? (
                  <span>{t.catalog.outOfStock}</span>
                ) : added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t.catalog.addedFeedback}</span>
                  </>
                ) : (
                  <span>{t.catalog.addToCart}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
