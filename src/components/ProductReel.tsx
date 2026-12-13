import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Dictionary } from '../i18n';
import {
  AvailabilityStatusOption,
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
import { EditableText } from './EditableText';

interface ProductReelProps {
  id: string;
  titleEditKey: string;
  subtitleEditKey: string;
  title: string;
  subtitle: string;
  products: Product[];
  locale: Locale;
  t: Dictionary;
  categories: CategoryOption[];
  availabilityStatuses: AvailabilityStatusOption[];
  justAddedId: string | null;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (e: React.MouseEvent, product: Product) => void;
  onSeeMore: () => void;
}

export const ProductReel: React.FC<ProductReelProps> = ({
  id,
  titleEditKey,
  subtitleEditKey,
  title,
  subtitle,
  products,
  locale,
  t,
  categories,
  availabilityStatuses,
  justAddedId,
  onSelectProduct,
  onQuickAdd,
  onSeeMore,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncScrollBounds = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    syncScrollBounds();
    const el = trackRef.current;
    if (!el) return;

    const handleScroll = () => syncScrollBounds();
    el.addEventListener('scroll', handleScroll, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncScrollBounds());
      observer.observe(el);
    }
    window.addEventListener('resize', syncScrollBounds);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', syncScrollBounds);
      observer?.disconnect();
    };
  }, [syncScrollBounds, products.length]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  if (products.length === 0) return null;

  return (
    <div id={id} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <EditableText
            as="h2"
            editKey={titleEditKey}
            value={title}
            className="text-2xl md:text-3xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
          />
          <EditableText
            as="p"
            multiline
            editKey={subtitleEditKey}
            value={subtitle}
            className="mt-1.5 text-[15px] text-[#4B4E54] dark:text-[#A4A8B0]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canScrollLeft}
              aria-label={`${title} — ${t.landing.reelPrev}`}
              className={`w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors ${
                canScrollLeft
                  ? 'bg-[#FFFFFF] dark:bg-[#181A1D] border-[#D8D8D2] dark:border-[#2B2F36] text-[#111214] dark:text-[#F2F3F5] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                  : 'bg-[#F6F6F4] dark:bg-[#141619] border-[#E4E4DF] dark:border-[#22252A] text-[#A1A5AE] dark:text-[#4B505B] cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canScrollRight}
              aria-label={`${title} — ${t.landing.reelNext}`}
              className={`w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors ${
                canScrollRight
                  ? 'bg-[#FFFFFF] dark:bg-[#181A1D] border-[#D8D8D2] dark:border-[#2B2F36] text-[#111214] dark:text-[#F2F3F5] hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer'
                  : 'bg-[#F6F6F4] dark:bg-[#141619] border-[#E4E4DF] dark:border-[#22252A] text-[#A1A5AE] dark:text-[#4B505B] cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onSeeMore}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.landing.viewAllShop}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label={title}
        tabIndex={0}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] rounded-xl"
      >
        {products.map((product) => {
          const isAdded = justAddedId === product.id;
          const statusOpt = getStatusOption(availabilityStatuses, product.stockStatus);
          const subLabel = getSubcategoryLabel(
            categories,
            product.category,
            product.subcategory,
            locale
          );
          const condition = resolveProductCondition(product);
          const listingType = resolveProductListingType(product);
          const isOutOfStock = product.stockStatus === 'out_of_stock';

          return (
            <article
              key={`${id}-${product.id}`}
              onClick={() => onSelectProduct(product)}
              className="group w-[82%] sm:w-[47%] lg:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)] shrink-0 snap-start bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#B5B5AD] dark:hover:border-[#4B5563]"
            >
              <div className="aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#22252A] overflow-hidden border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                <ProductMedia product={product} alt={product.name[locale]} />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap shrink-0 ${getUnifiedStatusBadgeClass(listingType, condition)}`}
                    >
                      {formatUnifiedProductStatus(listingType, condition, t.catalog)}
                    </span>
                    <span className={`text-[11px] whitespace-nowrap truncate ${getStatusTextClass(statusOpt.tone)}`}>
                      {statusOpt.label[locale] || statusOpt.label.en}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#4B4E54] dark:text-[#A4A8B0] truncate">
                    <span className="truncate">{getCategoryLabel(categories, product.category, locale)}</span>
                    {subLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{subLabel}</span>
                      </>
                    )}
                  </div>

                  <EditableText
                    as="h3"
                    productEdit={{ id: product.id, field: 'name' }}
                    value={product.name[locale]}
                    className="mt-1.5 text-[15px] font-semibold text-[#111214] dark:text-[#F2F3F5] leading-snug line-clamp-2"
                  />

                  <EditableText
                    as="p"
                    multiline
                    productEdit={{ id: product.id, field: 'shortSpec' }}
                    value={product.shortSpec[locale]}
                    className="mt-1.5 font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] leading-relaxed line-clamp-2"
                  />
                </div>

                <div className="pt-3 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-between gap-2.5">
                  <span className="font-mono text-[15px] font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums whitespace-nowrap">
                    € {product.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={(e) => onQuickAdd(e, product)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isOutOfStock
                        ? 'bg-[#ECECE8] dark:bg-[#26282C] text-[#737780] dark:text-[#7E838C] cursor-not-allowed'
                        : isAdded
                          ? 'bg-[#15803D] text-[#FFFFFF] cursor-pointer'
                          : 'bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] cursor-pointer'
                    }`}
                  >
                    {isOutOfStock ? (
                      <span>{t.catalog.outOfStock}</span>
                    ) : isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.catalog.addedFeedback}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.catalog.addToCart}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
