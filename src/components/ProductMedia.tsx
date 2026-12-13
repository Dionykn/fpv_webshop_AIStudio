import React, { useState } from 'react';
import { Cpu } from 'lucide-react';
import { Product } from '../types';

interface ProductMediaProps {
  product: Product;
  alt: string;
  className?: string;
}

export const ProductMedia: React.FC<ProductMediaProps> = ({ product, alt, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    const isCutoutPng = product.image.toLowerCase().endsWith('.png');
    if (isCutoutPng) {
      return (
        <div className={`w-full h-full bg-[#FFFFFF] flex items-center justify-center p-4 ${className}`}>
          <img
            src={product.image}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      );
    }

    return (
      <img
        src={product.image}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#ECECE8] dark:bg-[#22252A] flex items-center justify-center p-6 ${className}`}
    >
      {product.svgType === 'cruiser_7' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="136" y="64" width="48" height="92" rx="6" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <rect x="144" y="76" width="32" height="32" rx="2" stroke="#D94E1F" />
            <line x1="136" y1="84" x2="64" y2="46" strokeWidth="5" />
            <line x1="184" y1="84" x2="256" y2="46" strokeWidth="5" />
            <line x1="136" y1="136" x2="64" y2="174" strokeWidth="5" />
            <line x1="184" y1="136" x2="256" y2="174" strokeWidth="5" />
            <circle cx="64" cy="46" r="28" strokeDasharray="4 4" className="stroke-[#4B4E54] dark:stroke-[#9CA3AF]" />
            <circle cx="256" cy="46" r="28" strokeDasharray="4 4" className="stroke-[#4B4E54] dark:stroke-[#9CA3AF]" />
            <circle cx="64" cy="174" r="28" strokeDasharray="4 4" className="stroke-[#4B4E54] dark:stroke-[#9CA3AF]" />
            <circle cx="256" cy="174" r="28" strokeDasharray="4 4" className="stroke-[#4B4E54] dark:stroke-[#9CA3AF]" />
            <circle cx="64" cy="46" r="9" fill="currentColor" />
            <circle cx="256" cy="46" r="9" fill="currentColor" />
            <circle cx="64" cy="174" r="9" fill="currentColor" />
            <circle cx="256" cy="174" r="9" fill="currentColor" />
            <circle cx="160" cy="134" r="8" stroke="#D94E1F" className="fill-[#FFF7F4] dark:fill-[#2B1B17]" />
            <text
              x="160"
              y="198"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              7" TWIN-ARM · 312MM WHEELBASE
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'pack_4s_18650' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${66 + i * 38}, 54)`}>
                <rect width="32" height="96" rx="5" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
                <rect x="8" y="-5" width="16" height="5" fill="#D94E1F" />
                <text
                  x="16"
                  y="54"
                  textAnchor="middle"
                  fill="currentColor"
                  stroke="none"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  S{i + 1}
                </text>
              </g>
            ))}
            <path d="M82 49 L120 49 M158 150 L196 150" stroke="#D94E1F" strokeWidth="3" />
            <path d="M212 102 C250 102, 260 102, 272 102" stroke="#D94E1F" strokeWidth="3" />
            <rect x="272" y="92" width="18" height="20" rx="2" fill="#D94E1F" />
            <text
              x="160"
              y="188"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              4S1P 18650 · 14.4V · 2800MAH
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'elrs_rx' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="96" y="72" width="128" height="72" rx="4" fill="#18191C" />
            <rect x="116" y="88" width="28" height="28" rx="2" fill="#2A2C30" stroke="#D8D8D2" />
            <rect x="176" y="88" width="28" height="28" rx="2" fill="#2A2C30" stroke="#D8D8D2" />
            <circle cx="108" cy="84" r="4" fill="#D94E1F" stroke="none" />
            <circle cx="212" cy="84" r="4" fill="#D94E1F" stroke="none" />
            <path d="M108 80 L108 42 L68 42 M108 42 L148 42" stroke="currentColor" strokeWidth="2.2" />
            <path d="M212 80 L212 42 L172 42 M212 42 L252 42" stroke="currentColor" strokeWidth="2.2" />
            {[0, 1, 2, 3].map((p) => (
              <rect key={p} x={136 + p * 14} y="134" width="8" height="10" fill="#D94E1F" stroke="none" />
            ))}
            <text
              x="160"
              y="186"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              DUAL SX1281 · TRUE DIVERSITY RX
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'soldering_iron' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <rect x="48" y="96" width="126" height="24" rx="4" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <rect x="64" y="102" width="44" height="12" rx="1" fill="#111214" />
            <text x="86" y="111" textAnchor="middle" fill="#D94E1F" stroke="none" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              350°C
            </text>
            <rect x="174" y="101" width="56" height="14" rx="2" className="fill-[#D8D8D2] dark:fill-[#383C45]" />
            <path d="M230 105 L276 108 L230 111 Z" fill="currentColor" />
            <path d="M48 108 C24 108, 22 146, 56 146 L130 146" stroke="#D94E1F" strokeWidth="2.5" />
            <text
              x="160"
              y="186"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              100W USB-C PD · C245 CARTRIDGE
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'drone_frame' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="138" y1="88" x2="72" y2="52" strokeWidth="5" />
            <line x1="182" y1="88" x2="248" y2="52" strokeWidth="5" />
            <line x1="138" y1="132" x2="72" y2="168" strokeWidth="5" />
            <line x1="182" y1="132" x2="248" y2="168" strokeWidth="5" />
            <rect x="136" y="66" width="48" height="88" rx="6" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <rect x="145" y="78" width="30" height="30" rx="2" stroke="#D94E1F" />
            <circle cx="160" cy="130" r="8" stroke="#D94E1F" className="fill-[#FFF7F4] dark:fill-[#2B1B17]" />
            <circle cx="72" cy="52" r="10" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="248" cy="52" r="10" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="72" cy="168" r="10" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="248" cy="168" r="10" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="72" cy="52" r="3" fill="#D94E1F" stroke="none" />
            <circle cx="248" cy="52" r="3" fill="#D94E1F" stroke="none" />
            <circle cx="72" cy="168" r="3" fill="#D94E1F" stroke="none" />
            <circle cx="248" cy="168" r="3" fill="#D94E1F" stroke="none" />
            <text
              x="160"
              y="198"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              T700 CARBON FRAME + STACK
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'drone_motor' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="153" y="42" width="14" height="22" rx="2" className="fill-[#D8D8D2] dark:fill-[#383C45]" />
            <rect x="116" y="64" width="88" height="46" rx="8" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <line x1="128" y1="74" x2="128" y2="100" stroke="#D94E1F" strokeWidth="2.5" />
            <line x1="144" y1="74" x2="144" y2="100" stroke="#D94E1F" strokeWidth="2.5" />
            <line x1="160" y1="74" x2="160" y2="100" stroke="#D94E1F" strokeWidth="2.5" />
            <line x1="176" y1="74" x2="176" y2="100" stroke="#D94E1F" strokeWidth="2.5" />
            <line x1="192" y1="74" x2="192" y2="100" stroke="#D94E1F" strokeWidth="2.5" />
            <rect x="108" y="110" width="104" height="14" rx="3" className="fill-[#18191C] dark:fill-[#2A2C30]" />
            <path d="M144 124 L144 152 M160 124 L160 156 M176 124 L176 152" stroke="#D94E1F" strokeWidth="2.2" />
            <text
              x="160"
              y="188"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              BRUSHLESS MOTOR SET · 4×
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'drone_prop' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="160" cy="100" r="62" strokeDasharray="4 4" className="stroke-[#9CA0A8] dark:stroke-[#525866]" />
            <path d="M160 100 C150 66, 152 44, 162 40 C172 44, 172 68, 160 100 Z" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <path d="M160 100 C192 108, 212 122, 210 132 C202 138, 182 124, 160 100 Z" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <path d="M160 100 C128 108, 108 122, 110 132 C118 138, 138 124, 160 100 Z" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="160" cy="100" r="10" fill="#D94E1F" stroke="currentColor" />
            <circle cx="160" cy="100" r="3" fill="#FFFFFF" stroke="none" />
            <text
              x="160"
              y="188"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              POLYCARBONATE PROP SET
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'video_vtx' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="64" y="82" width="46" height="46" rx="6" className="fill-[#FFFFFF] dark:fill-[#181A1D]" />
            <circle cx="87" cy="105" r="14" fill="#18191C" stroke="#D94E1F" strokeWidth="2" />
            <circle cx="87" cy="105" r="5" fill="#D94E1F" stroke="none" />
            <path d="M110 105 L146 105" stroke="#D94E1F" strokeWidth="2.5" />
            <rect x="146" y="72" width="88" height="66" rx="6" fill="#18191C" />
            <line x1="162" y1="84" x2="218" y2="84" stroke="#4B4E54" strokeWidth="2" />
            <line x1="162" y1="96" x2="218" y2="96" stroke="#4B4E54" strokeWidth="2" />
            <line x1="162" y1="108" x2="218" y2="108" stroke="#4B4E54" strokeWidth="2" />
            <line x1="162" y1="120" x2="218" y2="120" stroke="#4B4E54" strokeWidth="2" />
            <path d="M234 96 L256 96 L256 54" stroke="currentColor" strokeWidth="2.2" />
            <ellipse cx="256" cy="48" rx="9" ry="12" stroke="#D94E1F" className="fill-[#FFF7F4] dark:fill-[#2B1B17]" />
            <text
              x="160"
              y="186"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              FPV VTX + CAMERA MODULE
            </text>
          </g>
        </svg>
      )}

      {product.svgType === 'gps_module' && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-w-[260px] text-[#111214] dark:text-[#E5E7EB]"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="116" y="62" width="88" height="88" rx="8" fill="#18191C" />
            <rect x="128" y="74" width="64" height="64" rx="4" className="fill-[#FFFFFF] dark:fill-[#2A2C30]" stroke="#D94E1F" />
            <circle cx="160" cy="106" r="6" fill="#D94E1F" stroke="none" />
            <path d="M160 44 A22 22 0 0 1 182 66" stroke="#D94E1F" strokeWidth="1.8" />
            <path d="M160 34 A32 32 0 0 1 192 66" stroke="#D94E1F" strokeWidth="1.4" opacity="0.65" />
            <path d="M148 150 L148 166 M156 150 L156 166 M164 150 L164 166 M172 150 L172 166" stroke="currentColor" strokeWidth="2" />
            <text
              x="160"
              y="192"
              textAnchor="middle"
              stroke="none"
              className="fill-[#4B4E54] dark:fill-[#A4A8B0]"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              M10 GNSS + COMPASS
            </text>
          </g>
        </svg>
      )}

      {!product.svgType && (
        <div className="flex flex-col items-center gap-2 text-[#4B4E54] dark:text-[#A4A8B0]">
          <Cpu className="w-10 h-10 stroke-[1.5]" />
          <span className="font-mono text-xs">{product.sku}</span>
        </div>
      )}
    </div>
  );
};
