import React, { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { Dictionary } from '../i18n';
import { AppRoute, Locale, Product } from '../types';
import { ProductMedia } from './ProductMedia';
import { EditableText } from './EditableText';

const HERO_IMAGE = '/src/assets/images/hero_fpv_drone_bench_1796523066953.jpg';

interface LandingPageProps {
  locale: Locale;
  t: Dictionary;
  featuredProducts: Product[];
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  locale,
  t,
  featuredProducts,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="py-12 md:py-16 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <EditableText
                as="p"
                editKey="hero.locationLine"
                value={t.hero.locationLine}
                className="text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0]"
              />

              <EditableText
                as="h1"
                multiline
                editKey="hero.headline"
                value={t.hero.headline}
                className="mt-3 text-[clamp(2.15rem,3.6vw,3.25rem)] font-bold tracking-tight leading-[1.08] text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
              />

              <EditableText
                as="p"
                multiline
                editKey="hero.subtitle"
                value={t.hero.subtitle}
                className="mt-5 text-[15px] md:text-base leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0] max-w-[54ch]"
              />

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/drone-configurator')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
                >
                  <EditableText editKey="hero.primaryCta" value={t.hero.primaryCta} />
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/shop')}
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <EditableText editKey="hero.secondaryCta" value={t.hero.secondaryCta} />
                </button>
              </div>

              <EditableText
                as="p"
                editKey="hero.trustLine"
                value={t.hero.trustLine}
                className="mt-6 text-xs text-[#737780] dark:text-[#8E939D]"
              />
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full w-full rounded-xl overflow-hidden border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8] dark:bg-[#22252A]">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE}
                    alt={t.hero.headline}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#4B4E54] dark:text-[#A4A8B0]">
                    FPV Webshop Eindhoven Bench
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Workshop Spec Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl bg-[#FFFFFF] dark:bg-[#181A1D] divide-y lg:divide-y-0 lg:divide-x divide-[#D8D8D2] dark:divide-[#2B2F36]">
            {t.metrics.map((metric, idx) => (
              <div key={idx} className="p-5">
                <EditableText
                  as="div"
                  editKey={`metrics.${idx}.value`}
                  value={metric.value}
                  className="font-mono text-xl font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums"
                />
                <EditableText
                  as="div"
                  editKey={`metrics.${idx}.label`}
                  value={metric.label}
                  className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0] leading-snug"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Three Dedicated Storefront Paths */}
      <section className="py-16 border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8]/50 dark:bg-[#141619]">
        <div className="max-w-[1200px] mx-auto px-6">
          <EditableText
            as="h2"
            editKey="landing.departmentsTitle"
            value={t.landing.departmentsTitle}
            className="text-2xl md:text-3xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5] mb-8"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.landing.departments.map((dept, idx) => (
              <div
                key={dept.route}
                className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl p-6 flex flex-col justify-between gap-6"
              >
                <div>
                  <EditableText
                    as="div"
                    editKey={`landing.departments.${idx}.kicker`}
                    value={dept.kicker}
                    className="text-xs text-[#4B4E54] dark:text-[#A4A8B0]"
                  />
                  <EditableText
                    as="h3"
                    editKey={`landing.departments.${idx}.title`}
                    value={dept.title}
                    className="mt-1.5 text-lg font-semibold text-[#111214] dark:text-[#F2F3F5]"
                  />
                  <EditableText
                    as="p"
                    multiline
                    editKey={`landing.departments.${idx}.body`}
                    value={dept.body}
                    className="mt-2.5 text-sm leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
                  />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(dept.route)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FFFFFF] bg-[#111214] dark:bg-[#2A2E35] rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <EditableText editKey={`landing.departments.${idx}.cta`} value={dept.cta} />
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Bench Hardware (3 cards linking to Shop) */}
      <section className="py-16 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <EditableText
                as="h2"
                editKey="landing.featuredTitle"
                value={t.landing.featuredTitle}
                className="text-2xl md:text-3xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5]"
              />
              <EditableText
                as="p"
                multiline
                editKey="landing.featuredSubtitle"
                value={t.landing.featuredSubtitle}
                className="mt-2 text-[15px] text-[#4B4E54] dark:text-[#A4A8B0]"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <EditableText editKey="landing.viewAllShop" value={t.landing.viewAllShop} />
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredProducts.map((product) => {
              const isAdded = justAddedId === product.id;
              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#B5B5AD] dark:hover:border-[#4B5563]"
                >
                  <div className="aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#22252A] overflow-hidden border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                    <ProductMedia product={product} alt={product.name[locale]} />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                        <span>{t.catalog.categoryNames[product.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.stockStatus === 'in_stock'
                              ? 'text-[#15803D] dark:text-[#4ADE80] font-medium'
                              : 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                          }
                        >
                          {product.stockStatus === 'in_stock'
                            ? t.catalog.inStock
                            : t.catalog.builtToOrder}
                        </span>
                      </div>

                      <EditableText
                        as="h3"
                        productEdit={{ id: product.id, field: 'name' }}
                        value={product.name[locale]}
                        className="mt-1.5 text-base font-semibold text-[#111214] dark:text-[#F2F3F5] leading-snug"
                      />

                      <EditableText
                        as="p"
                        multiline
                        productEdit={{ id: product.id, field: 'shortSpec' }}
                        value={product.shortSpec[locale]}
                        className="mt-1.5 font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] leading-relaxed line-clamp-2"
                      />
                    </div>

                    <div className="pt-3 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-between gap-3">
                      <span className="font-mono text-[15px] font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                        € {product.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, product)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-[#15803D] text-[#FFFFFF]'
                            : 'bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F]'
                        }`}
                      >
                        {isAdded ? (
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
      </section>

      {/* 4. Eindhoven Workshop Standards */}
      <section className="py-16 md:py-20 bg-[#FFFFFF] dark:bg-[#141619]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <EditableText
              as="h2"
              editKey="workshop.sectionTitle"
              value={t.workshop.sectionTitle}
              className="text-2xl md:text-3xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
            />
            <EditableText
              as="p"
              multiline
              editKey="workshop.sectionSubtitle"
              value={t.workshop.sectionSubtitle}
              className="mt-2.5 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.workshop.pillars.map((pillar, idx) => (
              <div
                key={pillar.index}
                className="p-6 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#181A1D]"
              >
                <div className="font-mono text-xs font-semibold text-[#D94E1F]">
                  {pillar.index}
                </div>
                <EditableText
                  as="h3"
                  editKey={`workshop.pillars.${idx}.title`}
                  value={pillar.title}
                  className="mt-2 text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
                />
                <EditableText
                  as="p"
                  multiline
                  editKey={`workshop.pillars.${idx}.body`}
                  value={pillar.body}
                  className="mt-2.5 text-sm leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
