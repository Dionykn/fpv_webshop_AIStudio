import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Dictionary } from '../i18n';
import { CartItem, Locale, SiteContext } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  locale: Locale;
  t: Dictionary;
  siteContext: SiteContext;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onBrowseShop: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  locale,
  t,
  siteContext,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseShop,
}) => {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [country, setCountry] = useState<'NL' | 'BE' | 'DE' | 'EU'>('NL');
  const [paymentMethod, setPaymentMethod] = useState('iDEAL');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [postalCity, setPostalCity] = useState('');
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const freeThreshold = siteContext.freeShippingThreshold;
  const baseShipping =
    country === 'NL'
      ? siteContext.shippingRates.nl
      : country === 'BE' || country === 'DE'
      ? siteContext.shippingRates.beDe
      : siteContext.shippingRates.eu;
  const shippingCost = subtotal === 0 || subtotal >= freeThreshold ? 0 : baseShipping;
  const grandTotal = subtotal + shippingCost;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setOrderRef(`VW-2026-${randomNum}`);
    setStep('confirmed');
    onClearCart();
  };

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111214]/60 backdrop-blur-[2px] flex justify-end"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div
        className="bg-[#FFFFFF] dark:bg-[#181A1D] w-full max-w-lg h-full flex flex-col border-l border-[#D8D8D2] dark:border-[#2B2F36] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D8D8D2] dark:border-[#2B2F36] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label={t.cart.backToCart}
                className="p-1.5 -ml-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
              {step === 'bag'
                ? t.cart.title
                : step === 'checkout'
                ? t.cart.checkoutTitle
                : t.cart.orderConfirmedTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.modal.close}
            className="p-2 -mr-2 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] dark:bg-[#14532D]/40 text-[#15803D] dark:text-[#4ADE80] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-[#111214] dark:text-[#F2F3F5]">
                {t.cart.orderConfirmedTitle}
              </h3>
              <p className="text-sm text-[#4B4E54] dark:text-[#A4A8B0] max-w-sm mx-auto leading-relaxed">
                {t.cart.orderConfirmedBody}
              </p>
              <div className="inline-block px-4 py-2 bg-[#F6F6F4] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg font-mono text-xs text-[#111214] dark:text-[#F2F3F5]">
                {t.cart.orderNumber}: {orderRef}
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] text-sm font-medium rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors cursor-pointer"
                >
                  {t.cart.continueShopping}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <h3 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
                {t.cart.emptyTitle}
              </h3>
              <p className="text-sm text-[#4B4E54] dark:text-[#A4A8B0] max-w-xs mx-auto">
                {t.cart.emptyBody}
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onBrowseShop();
                  }}
                  className="inline-block px-5 py-2.5 bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors cursor-pointer"
                >
                  {t.cart.browseCatalog}
                </button>
              </div>
            </div>
          ) : step === 'bag' ? (
            <div className="divide-y divide-[#ECECE8] dark:divide-[#24272D]">
              {items.map((item) => (
                <div key={item.cartItemId} className="py-4 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums shrink-0">
                      € {(item.unitPrice * item.quantity).toFixed(2)}
                    </div>
                  </div>

                  {item.customSpecs && item.customSpecs.length > 0 && (
                    <dl className="mt-2.5 p-3 rounded-lg bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      {item.customSpecs.map((sp, i) => (
                        <div key={i} className="truncate">
                          <span className="text-[#737780] dark:text-[#8E939D]">{sp.label}: </span>
                          <span className="font-mono text-[#111214] dark:text-[#F2F3F5]">
                            {sp.value}
                          </span>
                        </div>
                      ))}
                    </dl>
                  )}

                  {item.notes && (
                    <p className="mt-2 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                      <span className="font-medium text-[#111214] dark:text-[#F2F3F5]">
                        {t.cart.notesLabel}:{' '}
                      </span>
                      {item.notes}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-mono text-xs font-medium text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      className="inline-flex items-center gap-1 text-xs text-[#737780] dark:text-[#8E939D] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.cart.remove}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.cart.fullName}
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dion van Dijk"
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.cart.email}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pilot@fpv-webshop.example"
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.cart.country}
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value as 'NL' | 'BE' | 'DE' | 'EU')}
                  className="w-full px-3 py-2 text-sm border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                >
                  <option value="NL">{locale === 'nl' ? 'Nederland' : 'Netherlands'}</option>
                  <option value="BE">{locale === 'nl' ? 'België' : 'Belgium'}</option>
                  <option value="DE">{locale === 'nl' ? 'Duitsland' : 'Germany'}</option>
                  <option value="EU">{locale === 'nl' ? 'Overige EU-landen' : 'Rest of EU'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.cart.address}
                </label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Strijp-S Klokgebouw 188"
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.cart.postalCity}
                </label>
                <input
                  required
                  type="text"
                  value={postalCity}
                  onChange={(e) => setPostalCity(e.target.value)}
                  placeholder="5617 AB Eindhoven"
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>

              <div>
                <div className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                  {t.cart.paymentMethod}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {['iDEAL', 'Bancontact', 'Credit Card', 'SEPA Transfer'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'border-[#D94E1F] ring-1 ring-[#D94E1F] text-[#111214] dark:text-[#F2F3F5] bg-[#FFFDFB] dark:bg-[#241A17]'
                          : 'border-[#D8D8D2] dark:border-[#2B2F36] text-[#4B4E54] dark:text-[#A4A8B0]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  € {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#4B4E54] dark:text-[#A4A8B0]">
                <span>{t.cart.shipping}</span>
                <span className="font-mono text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                  {shippingCost === 0 ? t.cart.freeShipping : `€ ${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#D8D8D2] dark:border-[#2B2F36] text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]">
                <span>
                  {t.cart.total}{' '}
                  <span className="text-[11px] font-normal text-[#737780] dark:text-[#8E939D]">
                    ({t.cart.vatIncluded})
                  </span>
                </span>
                <span className="font-mono text-base tabular-nums">€ {grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {subtotal < freeThreshold && (
              <p className="text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                {t.cart.freeShippingNote}
              </p>
            )}

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-5 bg-[#D94E1F] text-[#FFFFFF] text-sm font-medium rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
              >
                {t.cart.checkoutButton}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3 px-5 bg-[#D94E1F] text-[#FFFFFF] text-sm font-medium rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
              >
                {t.cart.placeOrder} · € {grandTotal.toFixed(2)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
