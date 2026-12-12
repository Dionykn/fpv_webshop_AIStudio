import { Dictionary, dictionaries } from '../i18n';
import { Locale, SiteContext } from '../types';

export const defaultSiteContext: SiteContext = {
  brandName: 'FPV Webshop',
  utilityBanner: {
    en: dictionaries.en.utilityBanner,
    nl: dictionaries.nl.utilityBanner,
  },
  freeShippingThreshold: 250,
  shippingRates: {
    nl: 7.95,
    beDe: 11.95,
    eu: 14.95,
  },
  hero: {
    locationLine: {
      en: dictionaries.en.hero.locationLine,
      nl: dictionaries.nl.hero.locationLine,
    },
    headline: {
      en: dictionaries.en.hero.headline,
      nl: dictionaries.nl.hero.headline,
    },
    subtitle: {
      en: dictionaries.en.hero.subtitle,
      nl: dictionaries.nl.hero.subtitle,
    },
    trustLine: {
      en: dictionaries.en.hero.trustLine,
      nl: dictionaries.nl.hero.trustLine,
    },
  },
  metrics: dictionaries.en.metrics.map((m, idx) => ({
    value: m.value,
    label: {
      en: m.label,
      nl: dictionaries.nl.metrics[idx]?.label ?? m.label,
    },
  })),
  workshop: {
    sectionTitle: {
      en: dictionaries.en.workshop.sectionTitle,
      nl: dictionaries.nl.workshop.sectionTitle,
    },
    sectionSubtitle: {
      en: dictionaries.en.workshop.sectionSubtitle,
      nl: dictionaries.nl.workshop.sectionSubtitle,
    },
    pillars: dictionaries.en.workshop.pillars.map((p, idx) => ({
      index: p.index,
      title: {
        en: p.title,
        nl: dictionaries.nl.workshop.pillars[idx]?.title ?? p.title,
      },
      body: {
        en: p.body,
        nl: dictionaries.nl.workshop.pillars[idx]?.body ?? p.body,
      },
    })),
  },
  footer: {
    workshopAddress: {
      en: dictionaries.en.footer.workshopAddress,
      nl: dictionaries.nl.footer.workshopAddress,
    },
    kvkLine: {
      en: dictionaries.en.footer.kvkLine,
      nl: dictionaries.nl.footer.kvkLine,
    },
    copyright: {
      en: dictionaries.en.footer.copyright,
      nl: dictionaries.nl.footer.copyright,
    },
  },
};

export function applySiteContext(
  base: Dictionary,
  ctx: SiteContext,
  locale: Locale
): Dictionary {
  return {
    ...base,
    utilityBanner: ctx.utilityBanner[locale] || base.utilityBanner,
    hero: {
      ...base.hero,
      locationLine: ctx.hero.locationLine[locale] || base.hero.locationLine,
      headline: ctx.hero.headline[locale] || base.hero.headline,
      subtitle: ctx.hero.subtitle[locale] || base.hero.subtitle,
      trustLine: ctx.hero.trustLine[locale] || base.hero.trustLine,
    },
    metrics: ctx.metrics.map((m, idx) => ({
      value: m.value || base.metrics[idx]?.value || '',
      label: m.label[locale] || base.metrics[idx]?.label || '',
    })),
    workshop: {
      sectionTitle: ctx.workshop.sectionTitle[locale] || base.workshop.sectionTitle,
      sectionSubtitle: ctx.workshop.sectionSubtitle[locale] || base.workshop.sectionSubtitle,
      pillars: ctx.workshop.pillars.map((p, idx) => ({
        index: p.index || base.workshop.pillars[idx]?.index || '',
        title: p.title[locale] || base.workshop.pillars[idx]?.title || '',
        body: p.body[locale] || base.workshop.pillars[idx]?.body || '',
      })),
    },
    cart: {
      ...base.cart,
      freeShippingNote:
        locale === 'nl'
          ? `Gratis verzending in NL & EU vanaf €${ctx.freeShippingThreshold}`
          : `Free EU shipping on orders over €${ctx.freeShippingThreshold}`,
    },
    footer: {
      ...base.footer,
      workshopAddress: ctx.footer.workshopAddress[locale] || base.footer.workshopAddress,
      kvkLine: ctx.footer.kvkLine[locale] || base.footer.kvkLine,
      copyright: ctx.footer.copyright[locale] || base.footer.copyright,
    },
  };
}
