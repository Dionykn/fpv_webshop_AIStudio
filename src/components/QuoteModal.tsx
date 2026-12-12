import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Dictionary } from '../i18n';

interface QuoteModalProps {
  isOpen: boolean;
  t: Dictionary;
  specSummaryTitle: string;
  specLines: Array<{ label: string; value: string }>;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  t,
  specSummaryTitle,
  specLines,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111214]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div
        className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-lg w-full overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#ECECE8] dark:border-[#24272D] flex items-center justify-between">
          <h2 id="quote-modal-title" className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
            {t.quote.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="p-1.5 -mr-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#DCFCE7] dark:bg-[#14532D]/40 text-[#15803D] dark:text-[#4ADE80] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#111214] dark:text-[#F2F3F5]">
                {t.quote.submittedTitle}
              </h3>
              <p className="text-sm text-[#4B4E54] dark:text-[#A4A8B0]">{t.quote.submittedBody}</p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors cursor-pointer"
                >
                  {t.quote.done}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
                {t.quote.subtitle}
              </p>

              <div className="p-3 bg-[#F6F6F4] dark:bg-[#101113] border border-[#ECECE8] dark:border-[#24272D] rounded-lg">
                <div className="text-[11px] font-semibold text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                  {t.quote.attachedSpec}: {specSummaryTitle}
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                  {specLines.map((line, idx) => (
                    <div key={idx} className="truncate">
                      <span className="text-[#737780] dark:text-[#8E939D]">{line.label}: </span>
                      <span className="font-mono text-[#111214] dark:text-[#F2F3F5]">
                        {line.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.quote.nameLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.quote.emailLabel}
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.quote.companyLabel}
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.quote.quantityLabel}
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                  {t.quote.messageLabel}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                >
                  {t.quote.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#D94E1F] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
                >
                  {t.quote.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
