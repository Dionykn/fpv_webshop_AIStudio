import { Product } from '../types';

export const catalogProducts: Product[] = [
  {
    id: 'vw-lr5-o4',
    sku: 'VW-DRN-LR5',
    category: 'fpv_drones',
    name: {
      en: 'Apex-LR5 Long-Range Deadcat',
      nl: 'Apex-LR5 Lange-Afstand Deadcat',
    },
    shortSpec: {
      en: '5" T700 Carbon · 2004 1950KV · M10 GPS · 385g dry',
      nl: '5" T700 Carbon · 2004 1950KV · M10 GPS · 385g leeg',
    },
    description: {
      en: 'Prebuilt 5-inch deadcat expedition quad tuned for quiet, vibration-free 4K footage and 24-minute cruise flights on a 6S1P 21700 Li-Ion pack.',
      nl: 'Vliegklare 5-inch deadcat expeditiedrone afgesteld voor trillingsvrije 4K-opnames en 24 minuten vliegtijd op een 6S1P 21700 Li-Ion accupakket.',
    },
    price: 549,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: '/src/assets/images/product_fpv_longrange_5_1796523067391.jpg',
    variants: [
      { id: 'elrs24', label: { en: 'ELRS 2.4 GHz + DJI O4 Ready', nl: 'ELRS 2.4 GHz + DJI O4 Voorbereid' }, priceDelta: 0, skuSuffix: 'ELRS' },
      { id: 'tbs_cr', label: { en: 'TBS Crossfire Nano + DJI O4', nl: 'TBS Crossfire Nano + DJI O4' }, priceDelta: 24, skuSuffix: 'CRSF' },
      { id: 'pnp', label: { en: 'PNP (No Receiver)', nl: 'PNP (Zonder Ontvanger)' }, priceDelta: -20, skuSuffix: 'PNP' },
    ],
    specs: [
      { label: { en: 'Frame', nl: 'Frame' }, value: { en: '5" T700 Carbon 5mm arms', nl: '5" T700 Carbon 5mm armen' } },
      { label: { en: 'Flight Stack', nl: 'Vluchtstack' }, value: { en: 'F722 FC + 55A BLHeli_32 ESC', nl: 'F722 FC + 55A BLHeli_32 ESC' } },
      { label: { en: 'Motors', nl: 'Motoren' }, value: { en: '2004 1950KV Titanium Shaft', nl: '2004 1950KV Titanium As' } },
      { label: { en: 'Navigation', nl: 'Navigatie' }, value: { en: 'u-blox M10 GPS + QMC5883L', nl: 'u-blox M10 GPS + Kompas' } },
    ],
  },
  {
    id: 'vw-cw35-sub250',
    sku: 'VW-DRN-CW35',
    category: 'fpv_drones',
    name: {
      en: 'Strijp-35 Sub-250g Cinewhoop',
      nl: 'Strijp-35 Sub-250g Cinewhoop',
    },
    shortSpec: {
      en: '3.5" Ducted · O3/O4 Digital · 1804 3450KV · 242g AUW',
      nl: '3.5" Beschermd · O3/O4 Digitaal · 1804 3450KV · 242g vliegklaar',
    },
    description: {
      en: 'Indoor-safe and EU Open A1 compliant cinewhoop with CNC aluminum camera cage, injection-molded prop guards, and Blackbox-filtered PID profile.',
      nl: 'EU Open A1-conforme cinewhoop voor binnen en dichtbij mensen met CNC-camerabeugel, spuitgegoten propbeschermers en gefilterd PID-profiel.',
    },
    price: 489,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: '/src/assets/images/product_fpv_cinewhoop_35_1796523067933.jpg',
    variants: [
      { id: 'elrs24', label: { en: 'ELRS 2.4 GHz (4S)', nl: 'ELRS 2.4 GHz (4S)' }, priceDelta: 0, skuSuffix: 'ELRS' },
      { id: 'dji_sbus', label: { en: 'DJI SBUS Integrated', nl: 'DJI SBUS Geïntegreerd' }, priceDelta: -10, skuSuffix: 'SBUS' },
    ],
    specs: [
      { label: { en: 'All-Up Weight', nl: 'Vlieggewicht' }, value: { en: '242g w/ 4S 850mAh LiPo', nl: '242g incl. 4S 850mAh accu' } },
      { label: { en: 'Propulsion', nl: 'Aandrijving' }, value: { en: '1804 3450KV · 3.5" 3-blade', nl: '1804 3450KV · 3.5" drieblads' } },
      { label: { en: 'Noise Floor', nl: 'Geluidsniveau' }, value: { en: '71 dBA @ 2m hover', nl: '71 dBA @ 2m hoover' } },
      { label: { en: 'Connector', nl: 'Stekker' }, value: { en: 'XT30U 16AWG Silicone', nl: 'XT30U 16AWG Siliconen' } },
    ],
  },
  {
    id: 'vw-lr7-cruiser',
    sku: 'VW-DRN-LR7',
    category: 'fpv_drones',
    name: {
      en: 'Kempisch-7 Mountain Explorer',
      nl: 'Kempisch-7 Berg & Lange Afstand',
    },
    shortSpec: {
      en: '7" Folding Carbon · 2806.5 1300KV · 40 min endurance',
      nl: '7" Klapbaar Carbon · 2806.5 1300KV · 40 min vliegtijd',
    },
    description: {
      en: 'Heavy-lift 7-inch long-range platform built to carry full-size action cameras and 6S2P 21700 Li-Ion packs across alpine valleys.',
      nl: 'Zwaar belastbaar 7-inch lange-afstandsplatform ontworpen voor full-size actiecamera’s en 6S2P 21700 Li-Ion accupakketten.',
    },
    price: 729,
    stockStatus: 'built_to_order',
    leadTimeDays: 4,
    svgType: 'cruiser_7',
    variants: [
      { id: 'elrs915', label: { en: 'ELRS 868/915 MHz Diversity', nl: 'ELRS 868/915 MHz Diversity' }, priceDelta: 0, skuSuffix: '915' },
      { id: 'tbs_cr', label: { en: 'TBS Crossfire Diversity', nl: 'TBS Crossfire Diversity' }, priceDelta: 45, skuSuffix: 'CRSF' },
    ],
    specs: [
      { label: { en: 'Frame', nl: 'Frame' }, value: { en: '7" 6mm Twin-Arm Carbon', nl: '7" 6mm Dubbel-Arm Carbon' } },
      { label: { en: 'ESC / FC', nl: 'ESC / FC' }, value: { en: 'H743 Dual Gyro + 65A 8S ESC', nl: 'H743 Dual Gyro + 65A 8S ESC' } },
      { label: { en: 'Payload Cap', nl: 'Draagvermogen' }, value: { en: 'Up to 650g gimbal/cam', nl: 'Tot 650g camera/gimbal' } },
      { label: { en: 'Battery Rec', nl: 'Aanbevolen Accu' }, value: { en: '6S2P 21700 (9000 mAh)', nl: '6S2P 21700 (9000 mAh)' } },
    ],
  },
  {
    id: 'vw-pack-6s2p-p45b',
    sku: 'VW-BAT-6S2P',
    category: 'liion_packs',
    name: {
      en: 'Molicel P45B 6S2P 9000mAh Pack',
      nl: 'Molicel P45B 6S2P 9000mAh Pakket',
    },
    shortSpec: {
      en: '21.6V · 9000mAh · 194.4Wh · 90A Continuous · 895g',
      nl: '21.6V · 9000mAh · 194.4Wh · 90A Continu · 895g',
    },
    description: {
      en: 'High-discharge 21700 endurance pack spot-welded with 0.15mm copper-nickel sandwich busbars, Kapton end-isolation, and 12AWG silicone leads.',
      nl: 'Hoogvermogen 21700 accupakket gepuntlast met 0,15mm koper-nikkel sandwich strips, Kapton eindisolatie en 12AWG siliconen bekabeling.',
    },
    price: 159,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: '/src/assets/images/product_liion_pack_6s2p_1796523067446.jpg',
    variants: [
      { id: 'xt60', label: { en: 'XT60 Amass + JST-XH', nl: 'XT60 Amass + JST-XH' }, priceDelta: 0, skuSuffix: 'XT60' },
      { id: 'xt90s', label: { en: 'XT90-S Anti-Spark + JST-XH', nl: 'XT90-S Vonkvrij + JST-XH' }, priceDelta: 8, skuSuffix: 'XT90' },
    ],
    specs: [
      { label: { en: 'Cells', nl: 'Cellen' }, value: { en: '12× Molicel INR21700-P45B', nl: '12× Molicel INR21700-P45B' } },
      { label: { en: 'Energy', nl: 'Energie' }, value: { en: '194.4 Wh (21.6V nominal)', nl: '194,4 Wh (21,6V nominaal)' } },
      { label: { en: 'Max Draw', nl: 'Max. Stroom' }, value: { en: '90A continuous / 120A burst', nl: '90A continu / 120A piek' } },
      { label: { en: 'Dimensions', nl: 'Afmetingen' }, value: { en: '130 × 65 × 44 mm', nl: '130 × 65 × 44 mm' } },
    ],
  },
  {
    id: 'vw-pack-4s1p-p28a',
    sku: 'VW-BAT-4S1P',
    category: 'liion_packs',
    name: {
      en: 'Molicel P28A 4S1P 2800mAh Explorer',
      nl: 'Molicel P28A 4S1P 2800mAh Explorer',
    },
    shortSpec: {
      en: '14.4V · 2800mAh · 40.3Wh · 35A Continuous · 198g',
      nl: '14.4V · 2800mAh · 40.3Wh · 35A Continu · 198g',
    },
    description: {
      en: 'Ultralight 18650 inline pack engineered for 3.5-inch and 4-inch sub-250g micro long-range rigs and field ground-station goggles.',
      nl: 'Ultralicht 18650 lijn-pakket ontwikkeld voor 3.5-inch en 4-inch sub-250g micro long-range drones en FPV-brillen.',
    },
    price: 52,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'pack_4s_18650',
    variants: [
      { id: 'xt30', label: { en: 'XT30U (16 AWG)', nl: 'XT30U (16 AWG)' }, priceDelta: 0, skuSuffix: 'XT30' },
      { id: 'xt60', label: { en: 'XT60 (14 AWG)', nl: 'XT60 (14 AWG)' }, priceDelta: 4, skuSuffix: 'XT60' },
    ],
    specs: [
      { label: { en: 'Cells', nl: 'Cellen' }, value: { en: '4× Molicel INR18650-P28A', nl: '4× Molicel INR18650-P28A' } },
      { label: { en: 'Mass', nl: 'Gewicht' }, value: { en: '198 g incl. leads', nl: '198 g incl. kabels' } },
      { label: { en: 'Max Draw', nl: 'Max. Stroom' }, value: { en: '35A continuous', nl: '35A continu' } },
      { label: { en: 'Dimensions', nl: 'Afmetingen' }, value: { en: '74 × 38 × 38 mm', nl: '74 × 38 × 38 mm' } },
    ],
  },
  {
    id: 'vw-diy-fc-stack',
    sku: 'VW-DIY-F760',
    category: 'diy_electronics',
    name: {
      en: 'F722 Dual-BEC + 60A 8S 4-in-1 Stack',
      nl: 'F722 Dual-BEC + 60A 8S 4-in-1 Stack',
    },
    shortSpec: {
      en: '30.5×30.5mm · STM32F722 · ICM42688P · 9V/3A & 5V/3A BEC',
      nl: '30.5×30.5mm · STM32F722 · ICM42688P · 9V/3A & 5V/3A BEC',
    },
    description: {
      en: 'Bench-verified flight stack featuring large immersion-gold solder pads, TVS transient surge protection, and CNC heatsinked 60A MOSFET array.',
      nl: 'Op de werkbank geteste vluchtstack met ruime goud-gecoate soldeerpads, TVS-overspanningsbeveiliging en CNC-gekoelde 60A MOSFET-trap.',
    },
    price: 109,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: '/src/assets/images/product_diy_fc_stack_1796523068262.jpg',
    variants: [
      { id: 'std', label: { en: 'Standard Uncoated', nl: 'Standaard Ongecoat' }, priceDelta: 0, skuSuffix: 'STD' },
      { id: 'conformal', label: { en: 'Silicone Conformal Coated', nl: 'Siliconen Vochtcoating' }, priceDelta: 15, skuSuffix: 'COAT' },
    ],
    specs: [
      { label: { en: 'MCU & Gyro', nl: 'MCU & Gyro' }, value: { en: 'STM32F722RET6 + ICM42688P', nl: 'STM32F722RET6 + ICM42688P' } },
      { label: { en: 'Input Voltage', nl: 'Ingangsspanning' }, value: { en: '3S–8S LiPo / Li-Ion', nl: '3S–8S LiPo / Li-Ion' } },
      { label: { en: 'Blackbox', nl: 'Blackbox' }, value: { en: '128MB Onboard Flash', nl: '128MB Geïntegreerd Flash' } },
      { label: { en: 'Mounting', nl: 'Montagepatroon' }, value: { en: '30.5 × 30.5 mm (M3)', nl: '30.5 × 30.5 mm (M3)' } },
    ],
  },
  {
    id: 'vw-diy-spot-welder',
    sku: 'VW-DIY-WELD',
    category: 'diy_electronics',
    name: {
      en: 'PulseWeld 950A Capacitor Spot Welder',
      nl: 'PulseWeld 950A Condensator Puntlasser',
    },
    shortSpec: {
      en: 'Dual-pulse 0.1–25ms · Copper probes · Includes 10m Nickel',
      nl: 'Dubbelpuls 0.1–25ms · Koperen elektroden · Incl. 10m Nikkel',
    },
    description: {
      en: 'Workshop-grade desktop supercapacitor spot welder capable of clean welds on 0.15mm pure nickel and copper-nickel sandwich strips for DIY pack builders.',
      nl: 'Professionele supercondensator puntlasser voor het zuiver lassen van 0,15mm puur nikkel en koper-nikkel sandwich strips voor DIY accubouwers.',
    },
    price: 189,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: '/src/assets/images/product_diy_spot_welder_1796523067983.jpg',
    variants: [
      { id: 'kit_std', label: { en: 'Welder + 0.15×8mm Pure Nickel (10m)', nl: 'Lasser + 0.15×8mm Puur Nikkel (10m)' }, priceDelta: 0, skuSuffix: 'STD' },
      { id: 'kit_cu', label: { en: 'Welder + Copper/Nickel Sandwich Kit', nl: 'Lasser + Koper/Nikkel Sandwich Set' }, priceDelta: 29, skuSuffix: 'CUKIT' },
    ],
    specs: [
      { label: { en: 'Peak Current', nl: 'Piekstroom' }, value: { en: '950A @ 12.8V capacitor bank', nl: '950A @ 12,8V condensatorbank' } },
      { label: { en: 'Weld Range', nl: 'Lasbereik' }, value: { en: '0.10–0.25mm Nickel / 0.15mm Cu', nl: '0.10–0.25mm Nikkel / 0.15mm Cu' } },
      { label: { en: 'Probes', nl: 'Elektroden' }, value: { en: '6 AWG Silicone + CuCrZr tips', nl: '6 AWG Siliconen + CuCrZr punten' } },
      { label: { en: 'Enclosure', nl: 'Behuizing' }, value: { en: 'CNC Anodized 6061 Aluminum', nl: 'CNC Geanodiseerd 6061 Aluminium' } },
    ],
  },
  {
    id: 'vw-diy-elrs-rx',
    sku: 'VW-DIY-ELRS',
    category: 'diy_electronics',
    name: {
      en: 'True-Diversity ELRS 2.4GHz RX + TCXO',
      nl: 'True-Diversity ELRS 2.4GHz Ontvanger + TCXO',
    },
    shortSpec: {
      en: 'Dual SX1281 · 2× 100mW Telemetry · Dual IPEX Antennas',
      nl: 'Dubbele SX1281 · 2× 100mW Telemetrie · Dubbele IPEX Antennes',
    },
    description: {
      en: 'Temperature-compensated crystal oscillator true-diversity receiver with independent RF paths for rock-solid link margin in urban and alpine terrain.',
      nl: 'True-diversity ontvanger met temperatuurgecompenseerde kristaloscillator (TCXO) en twee gescheiden RF-paden voor maximale reikwijdte.',
    },
    price: 34,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'elrs_rx',
    variants: [
      { id: '24g', label: { en: '2.4 GHz (Dual T-Antennas)', nl: '2.4 GHz (Dubbele T-Antennes)' }, priceDelta: 0, skuSuffix: '2G4' },
      { id: '915m', label: { en: '868/915 MHz EU-LBT', nl: '868/915 MHz EU-LBT' }, priceDelta: 6, skuSuffix: '868' },
    ],
    specs: [
      { label: { en: 'RF Chips', nl: 'RF-Chips' }, value: { en: 'Dual SX1281 + ESP32-PICO-D4', nl: 'Dubbele SX1281 + ESP32-PICO-D4' } },
      { label: { en: 'Oscillator', nl: 'Oscillator' }, value: { en: 'TCXO ±0.5 ppm', nl: 'TCXO ±0,5 ppm' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '2.1 g (excl. antennas)', nl: '2,1 g (excl. antennes)' } },
      { label: { en: 'Firmware', nl: 'Firmware' }, value: { en: 'ExpressLRS 3.5 Pre-flashed', nl: 'ExpressLRS 3.5 Voorgeflashed' } },
    ],
    configuratorMeta: {
      role: 'rx',
      weightG: 5,
    },
  },
  {
    id: 'vw-diy-iron-100w',
    sku: 'VW-DIY-PD100',
    category: 'diy_electronics',
    name: {
      en: 'PineBench 100W USB-C PD Field Iron',
      nl: 'PineBench 100W USB-C PD Soldeerbout',
    },
    shortSpec: {
      en: '100W USB-C / XT60 · 6s heat-up · C245 cartridge tips',
      nl: '100W USB-C / XT60 · 6s opwarmtijd · C245 soldeerpunten',
    },
    description: {
      en: 'CNC-machined precision soldering iron powered via USB-C PD 3.1 or directly from a 4S–6S field Li-Ion pack, calibrated for heavy XT60 battery pads.',
      nl: 'CNC-gefreesde precisie soldeerbout gevoed via USB-C PD of direct vanuit een 4S–6S Li-Ion veldaccu, krachtig genoeg voor dikke XT60-pads.',
    },
    price: 74,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'soldering_iron',
    variants: [
      { id: 'base', label: { en: 'Iron + 2.4mm Chisel Tip', nl: 'Bout + 2.4mm Beitelpunt' }, priceDelta: 0, skuSuffix: 'BASE' },
      { id: 'field_kit', label: { en: 'Field Kit (+XT60 Cable & 3 Tips)', nl: 'Veldset (+XT60 Kabel & 3 Punten)' }, priceDelta: 25, skuSuffix: 'FLD' },
    ],
    specs: [
      { label: { en: 'Power Input', nl: 'Voeding' }, value: { en: 'USB-C PD 28V / DC 9–25V', nl: 'USB-C PD 28V / DC 9–25V' } },
      { label: { en: 'Temp Range', nl: 'Temperatuurbereik' }, value: { en: '100°C – 450°C PID controlled', nl: '100°C – 450°C PID geregeld' } },
      { label: { en: 'Tip System', nl: 'Puntsysteem' }, value: { en: 'Quick-swap C245 cartridge', nl: 'Snelwissel C245 patroon' } },
      { label: { en: 'Cable', nl: 'Kabel' }, value: { en: '1.5m High-Flex Silicone USB-C', nl: '1.5m Soepele Siliconen USB-C' } },
    ],
  },
  // --- Video Systems (Shared with Drone Configurator) ---
  {
    id: 'vw-vid-analog',
    sku: 'VW-VID-ANA',
    category: 'drone_parts',
    name: { en: 'Analog FPV System', nl: 'Analoog FPV Systeem' },
    shortSpec: {
      en: '1.2"–5.0" compatible · 16g · Low-latency VTX + camera',
      nl: '1.2"–5.0" compatibel · 16g · Lage-latency VTX + camera',
    },
    description: {
      en: 'Complete analog video transmitter and micro/nano FPV camera package suitable for builds from 1.2" whoops up to 5.0" long-range frames.',
      nl: 'Compleet analoog videozender- en camerapakket geschikt voor frames vanaf 1.2" whoops tot 5.0" lange-afstandsbuilds.',
    },
    price: 89,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'video_vtx',
    variants: [
      { id: 'std', label: { en: '25–1000mW + Micro Cam', nl: '25–1000mW + Micro Cam' }, priceDelta: 0, skuSuffix: 'STD' },
    ],
    specs: [
      { label: { en: 'Min Prop Class', nl: 'Min. Propklasse' }, value: { en: '1.2" and larger', nl: '1.2" en groter' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '16 g complete', nl: '16 g compleet' } },
    ],
    configuratorMeta: { role: 'video', minPropSize: 1.2, weightG: 16 },
  },
  {
    id: 'vw-vid-hdzero',
    sku: 'VW-VID-HDZ',
    category: 'drone_parts',
    name: { en: 'HDZero Digital System', nl: 'HDZero Digitaal Systeem' },
    shortSpec: {
      en: '1.2"–5.0" compatible · 24g · Fixed 3ms racing latency',
      nl: '1.2"–5.0" compatibel · 24g · Vaste 3ms race-latency',
    },
    description: {
      en: 'Fixed-latency 720p/1080p digital HDZero VTX and camera kit matched to frame class from Whoop Lite up to Freestyle V2.',
      nl: 'Digitale HDZero videozender met vaste lage latency, afgestemd per frameklasse van Whoop Lite tot Freestyle V2.',
    },
    price: 149,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'video_vtx',
    variants: [
      { id: 'std', label: { en: 'VTX + Digital Cam', nl: 'VTX + Digitale Cam' }, priceDelta: 0, skuSuffix: 'STD' },
    ],
    specs: [
      { label: { en: 'Min Prop Class', nl: 'Min. Propklasse' }, value: { en: '1.2" and larger', nl: '1.2" en groter' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '24 g avg', nl: '24 g gem.' } },
    ],
    configuratorMeta: { role: 'video', minPropSize: 1.2, weightG: 24 },
  },
  {
    id: 'vw-vid-walksnail',
    sku: 'VW-VID-WS',
    category: 'drone_parts',
    name: { en: 'Walksnail Avatar HD', nl: 'Walksnail Avatar HD' },
    shortSpec: {
      en: '1.6"–5.0" compatible · 30g · 1080p Starvis II low-light',
      nl: '1.6"–5.0" compatibel · 30g · 1080p Starvis II nachtsensor',
    },
    description: {
      en: 'High-sensitivity Avatar HD digital VTX kit with onboard DVR and Starvis II sensor options for micro HD through 5" cruisers.',
      nl: 'Lichtgevoelige Avatar HD digitale VTX-set met ingebouwde DVR en Starvis II sensor voor micro HD tot 5" cruisers.',
    },
    price: 169,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'video_vtx',
    variants: [
      { id: 'std', label: { en: 'Avatar HD Kit', nl: 'Avatar HD Set' }, priceDelta: 0, skuSuffix: 'STD' },
    ],
    specs: [
      { label: { en: 'Min Prop Class', nl: 'Min. Propklasse' }, value: { en: '1.6" and larger', nl: '1.6" en groter' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '30 g avg', nl: '30 g gem.' } },
    ],
    configuratorMeta: { role: 'video', minPropSize: 1.6, weightG: 30 },
  },
  {
    id: 'vw-vid-o4',
    sku: 'VW-VID-O4',
    category: 'drone_parts',
    name: { en: 'DJI O4 Air Unit', nl: 'DJI O4 Air Unit' },
    shortSpec: {
      en: '1.6"–5.0" compatible · 34g · 4K/120fps onboard recording',
      nl: '1.6"–5.0" compatibel · 34g · 4K/120fps opname aan boord',
    },
    description: {
      en: 'Latest-generation DJI O4 digital HD air unit delivering crisp 1080p/100fps live feed and stabilized 4K/120fps onboard capture.',
      nl: 'Nieuwste generatie DJI O4 digitale HD Air Unit met haarscherpe live feed en gestabiliseerde 4K/120fps opname.',
    },
    price: 249,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'video_vtx',
    variants: [
      { id: 'std', label: { en: 'O4 Air Unit (Class Matched)', nl: 'O4 Air Unit (Passend bij Frame)' }, priceDelta: 0, skuSuffix: 'STD' },
    ],
    specs: [
      { label: { en: 'Min Prop Class', nl: 'Min. Propklasse' }, value: { en: '1.6" and larger', nl: '1.6" en groter' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '34 g avg', nl: '34 g gem.' } },
    ],
    configuratorMeta: { role: 'video', minPropSize: 1.6, weightG: 34 },
  },
  // --- Receivers & GPS (Shared with Drone Configurator) ---
  {
    id: 'vw-rx-elrs-868',
    sku: 'VW-RX-868',
    category: 'drone_parts',
    name: { en: 'ExpressLRS 868 MHz Long-Range', nl: 'ExpressLRS 868 MHz Lange Afstand' },
    shortSpec: {
      en: '7g · EU-LBT sub-GHz · High obstacle penetration',
      nl: '7g · EU-LBT sub-GHz · Maximale obstakelpenetratie',
    },
    description: {
      en: 'Sub-GHz ExpressLRS 868 MHz receiver pre-flashed with EU-LBT firmware and fitted with a T-antenna for mountain and woodland flying.',
      nl: 'Sub-GHz ExpressLRS 868 MHz ontvanger met EU-LBT firmware en T-antenne voor bergen en bosrijk gebied.',
    },
    price: 39,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'elrs_rx',
    variants: [
      { id: 'std', label: { en: '868 MHz EU-LBT + T-Antenna', nl: '868 MHz EU-LBT + T-Antenne' }, priceDelta: 0, skuSuffix: '868' },
    ],
    specs: [
      { label: { en: 'Band', nl: 'Frequentie' }, value: { en: '868 MHz EU-LBT', nl: '868 MHz EU-LBT' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '7 g incl. antenna', nl: '7 g incl. antenne' } },
    ],
    configuratorMeta: { role: 'rx', weightG: 7 },
  },
  {
    id: 'vw-rx-crossfire',
    sku: 'VW-RX-CRSF',
    category: 'drone_parts',
    name: { en: 'TBS Crossfire Nano RX Pro', nl: 'TBS Crossfire Nano RX Pro' },
    shortSpec: {
      en: '8g · 500mW telemetry · Immortal-T antenna included',
      nl: '8g · 500mW telemetrie · Incl. Immortal-T antenne',
    },
    description: {
      en: 'Proven 868/915 MHz Crossfire Nano RX Pro receiver with 500mW telemetry return link and Immortal-T antenna.',
      nl: 'Betrouwbare 868/915 MHz Crossfire Nano RX Pro ontvanger met 500mW telemetrie en Immortal-T antenne.',
    },
    price: 49,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'elrs_rx',
    variants: [
      { id: 'std', label: { en: 'Nano RX Pro + Immortal-T', nl: 'Nano RX Pro + Immortal-T' }, priceDelta: 0, skuSuffix: 'CRSF' },
    ],
    specs: [
      { label: { en: 'Telemetry', nl: 'Telemetrie' }, value: { en: 'Up to 500mW', nl: 'Tot 500mW' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '8 g', nl: '8 g' } },
    ],
    configuratorMeta: { role: 'rx', weightG: 8 },
  },
  {
    id: 'vw-gps-m10',
    sku: 'VW-GPS-M10',
    category: 'drone_parts',
    name: { en: 'u-blox M10 GPS + Compass', nl: 'u-blox M10 GPS + Kompas' },
    shortSpec: {
      en: '11g · 10th-gen GNSS + QMC5883L · Betaflight GPS Rescue',
      nl: '11g · 10e gen. GNSS + Kompas · Betaflight GPS Rescue',
    },
    description: {
      en: 'High-speed ceramic patch M10 GPS with integrated magnetometer for fast cold-starts and reliable Return-to-Home.',
      nl: 'Snelle M10 GPS-module met ingebouwd kompas voor snelle satellietfix en betrouwbare Return-to-Home.',
    },
    price: 38,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'gps_module',
    variants: [
      { id: 'std', label: { en: 'M10 + Compass (18×18mm)', nl: 'M10 + Kompas (18×18mm)' }, priceDelta: 0, skuSuffix: 'M10' },
    ],
    specs: [
      { label: { en: 'Chipset', nl: 'Chipset' }, value: { en: 'u-blox M10 + QMC5883L', nl: 'u-blox M10 + Kompas' } },
      { label: { en: 'Weight', nl: 'Gewicht' }, value: { en: '11 g', nl: '11 g' } },
    ],
    configuratorMeta: { role: 'gps', weightG: 11 },
  },
  // --- Compatible Frames (Placeholders in Shop & Configurator) ---
  ...([
    ['frame_duct_12_ul', 'VW-FRM-12DU', '1.2" Ultralight Whoop Frame (Placeholder)', '1.2" Ultralicht Whoop Frame (Placeholder)', '65mm molded ducts + 1S/2S AIO stack', '65mm gegoten ducts + 1S/2S AIO stack', ['ducted'], [1.2], [1, 2], ['vw-vid-analog', 'vw-vid-hdzero'], 118, 24, 14, 4, 2],
    ['frame_duct_12_pro', 'VW-FRM-12DP', '1.2" Carbon-Braced Whoop Frame (Placeholder)', '1.2" Carbon-Versterkt Whoop Frame (Placeholder)', 'Stiffened 65mm ducts · Indoor race spec', 'Verstevigde 65mm ducts · Indoor race spec', ['ducted'], [1.2], [1, 2], ['vw-vid-analog', 'vw-vid-hdzero'], 134, 29, 16, 4, 2],
    ['frame_duct_16_lite', 'VW-FRM-16DL', '1.6" 75mm Light Whoop Frame (Placeholder)', '1.6" 75mm Licht Whoop Frame (Placeholder)', '1S–2S canopy · Analog/HDZero/Walksnail', '1S–2S kap · Analoog/HDZero/Walksnail', ['ducted'], [1.6], [1, 2], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail'], 129, 32, 26, 5, 2],
    ['frame_duct_16_o4', 'VW-FRM-16DO', '1.6" Micro HD Duct Frame (Placeholder)', '1.6" Micro HD Duct Frame (Placeholder)', '1S–3S isolated mount · Full O4 & HD support', '1S–3S gedempte mount · O4 & HD geschikt', ['ducted'], [1.6], [1, 2, 3], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 148, 42, 36, 6, 3],
    ['frame_duct_16_cine85', 'VW-FRM-16DC', '1.6" 85mm Cinewhoop Frame (Placeholder)', '1.6" 85mm Cinewhoop Frame (Placeholder)', '2S–3S carbon baseplate + rigid ducts', '2S–3S carbon bodemplaat + stijve ducts', ['ducted'], [1.6], [2, 3], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 158, 48, 44, 6, 3],
    ['frame_open_16_tp', 'VW-FRM-16OT', '1.6" Ultralight Toothpick Frame (Placeholder)', '1.6" Ultralicht Toothpick Frame (Placeholder)', '1S–2S 2mm carbon X · Featherweight', '1S–2S 2mm carbon X · Vederlicht', ['open'], [1.6], [1, 2], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail'], 124, 24, 24, 6, 2],
    ['frame_open_16_hd', 'VW-FRM-16OH', '1.6" Nano HD Freestyle Frame (Placeholder)', '1.6" Nano HD Freestyle Frame (Placeholder)', '1S–3S 2.5mm carbon · O4 & Walksnail ready', '1S–3S 2.5mm carbon · O4 & Walksnail klaar', ['open'], [1.6], [1, 2, 3], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 142, 34, 34, 7, 3],
    ['frame_duct_20_cine', 'VW-FRM-20DC', '2.0" Compact Cinewhoop Frame (Placeholder)', '2.0" Compact Cinewhoop Frame (Placeholder)', '2S–4S molded ducts + full HD bay', '2S–4S gegoten ducts + volledige HD-ruimte', ['ducted'], [2.0], [2, 3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 162, 72, 62, 7, 3],
    ['frame_duct_20_lite', 'VW-FRM-20DL', '2.0" Light Indoor Duct Frame (Placeholder)', '2.0" Licht Indoor Duct Frame (Placeholder)', '2S–3S slim 2mm plate · Sub-150g class', '2S–3S slanke 2mm plaat · Sub-150g klasse', ['ducted'], [2.0], [2, 3], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail'], 149, 56, 48, 7, 3],
    ['frame_duct_20_pusher', 'VW-FRM-20DP', '2.0" Pusher 4S Duct Frame (Placeholder)', '2.0" Pusher 4S Duct Frame (Placeholder)', '3S–4S inverted prop efficiency + O4 bay', '3S–4S omgekeerde prop efficiëntie + O4 ruimte', ['ducted'], [2.0], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 174, 78, 68, 8, 3],
    ['frame_open_20_tp', 'VW-FRM-20OT', '2.0" Open Toothpick Frame (Placeholder)', '2.0" Open Toothpick Frame (Placeholder)', '2S–3S 2.5mm True-X · Quiet park flyer', '2S–3S 2.5mm True-X · Stille parkvlieger', ['open'], [2.0], [2, 3], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail'], 138, 42, 44, 8, 2],
    ['frame_open_20_fs', 'VW-FRM-20OF', '2.0" Micro HD Freestyle Frame (Placeholder)', '2.0" Micro HD Freestyle Frame (Placeholder)', '2S–4S 3mm arms · Full digital & analog fit', '2S–4S 3mm armen · Digitaal & analoog klaar', ['open'], [2.0], [2, 3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 154, 54, 58, 8, 3],
    ['frame_duct_25_sub250', 'VW-FRM-25DS', '2.5" Sub-250g Cinewhoop Frame (Placeholder)', '2.5" Sub-250g Cinewhoop Frame (Placeholder)', '2S–4S PC/TPU ducts · O4/Walksnail ready', '2S–4S PC/TPU ducts · O4/Walksnail klaar', ['ducted'], [2.5], [2, 3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 178, 94, 86, 8, 3],
    ['frame_duct_25_pusher', 'VW-FRM-25DP', '2.5" Pro Cinema Pusher Frame (Placeholder)', '2.5" Pro Cinema Pusher Frame (Placeholder)', '3S–4S isolated top deck · Action cam mount', '3S–4S geïsoleerde topplaat · Actioncam mount', ['ducted'], [2.5], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 196, 108, 96, 9, 3],
    ['frame_open_25_lr', 'VW-FRM-25OL', '2.5" Explorer Deadcat Frame (Placeholder)', '2.5" Explorer Deadcat Frame (Placeholder)', '2S–4S clean camera view · Sub-150g dry', '2S–4S propvrij camerabeeld · Sub-150g leeg', ['open'], [2.5], [2, 3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 158, 62, 72, 10, 3],
    ['frame_open_25_fs', 'VW-FRM-25OF', '2.5" Agile Freestyle Frame (Placeholder)', '2.5" Wendbaar Freestyle Frame (Placeholder)', '3S–4S rigid 3.5mm arms · True-X', '3S–4S stijve 3.5mm armen · True-X', ['open'], [2.5], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 168, 70, 78, 9, 3],
    ['frame_duct_30_cine', 'VW-FRM-30DC', '3.0" Cinewhoop Standard Frame (Placeholder)', '3.0" Cinewhoop Standaard Frame (Placeholder)', '3S–4S T700 carbon + high-flow ducts', '3S–4S T700 carbon + high-flow ducts', ['ducted'], [3.0], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 186, 122, 112, 9, 3],
    ['frame_duct_30_heavy', 'VW-FRM-30DH', '3.0" Payload Ducted Frame (Placeholder)', '3.0" Zwaardere Payload Duct Frame (Placeholder)', '4S reinforced ducts · Full camera mount', '4S verstevigde ducts · Volledige cam mount', ['ducted'], [3.0], [4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 204, 138, 128, 9, 3],
    ['frame_open_30_sub250', 'VW-FRM-30OS', '3.0" Sub-250g Freestyle Frame (Placeholder)', '3.0" Sub-250g Freestyle Frame (Placeholder)', '3S–4S 3.5mm T700 · Tight low-profile stack', '3S–4S 3.5mm T700 · Laag profiel stack', ['open'], [3.0], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 168, 94, 96, 11, 3],
    ['frame_open_30_dc', 'VW-FRM-30OD', '3.0" Prop-Free Deadcat Frame (Placeholder)', '3.0" Propvrij Deadcat Frame (Placeholder)', '3S–4S cruise geometry · Clean HD FOV', '3S–4S cruise geometrie · Schoon HD beeld', ['open'], [3.0], [3, 4], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 179, 102, 105, 12, 3],
    ['frame_duct_35_cine', 'VW-FRM-35DC', '3.5" Sub-250g Ducted Cinewhoop (Placeholder)', '3.5" Sub-250g Ducted Cinewhoop (Placeholder)', '4S–6S quiet ducts · O4/Walksnail/Analog', '4S–6S stille ducts · O4/Walksnail/Analoog', ['ducted'], [3.5], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 195, 138, 130, 10, 3],
    ['frame_duct_35_pusher', 'VW-FRM-35DP', '3.5" Cinema Pusher Duct Frame (Placeholder)', '3.5" Cinema Pusher Duct Frame (Placeholder)', '4S–6S dual-deck isolation · Heavy rig', '4S–6S dubbel-deck demping · Zwaardere setup', ['ducted'], [3.5], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 218, 158, 165, 11, 4],
    ['frame_open_35_fs', 'VW-FRM-35OF', '3.5" Open Freestyle Frame (Placeholder)', '3.5" Open Freestyle Frame (Placeholder)', '4S–6S 4mm T700 · EU Open A1 sub-250g', '4S–6S 4mm T700 · EU Open A1 sub-250g', ['open'], [3.5], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 185, 108, 115, 13, 3],
    ['frame_open_35_lr', 'VW-FRM-35OL', '3.5" Micro Long-Range Frame (Placeholder)', '3.5" Micro Lange Afstand Frame (Placeholder)', '4S–6S folded deadcat · 18650 pack bay', '4S–6S deadcat · Geschikt voor 18650 pack', ['open'], [3.5], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 196, 114, 165, 18, 3],
    ['frame_open_40_lr', 'VW-FRM-40OL', '4.0" Sub-250g Long-Range Frame (Placeholder)', '4.0" Sub-250g Lange Afstand Frame (Placeholder)', '4S–6S slim 3.5mm Deadcat · Li-Ion cruiser', '4S–6S slanke 3.5mm Deadcat · Li-Ion cruiser', ['open'], [4.0], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 205, 128, 185, 21, 3],
    ['frame_open_40_fs', 'VW-FRM-40OF', '4.0" Compact Freestyle Frame (Placeholder)', '4.0" Compact Freestyle Frame (Placeholder)', '4S–6S 4.5mm True-X · High stiffness', '4S–6S 4.5mm True-X · Hoge stijfheid', ['open'], [4.0], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 215, 146, 195, 14, 3],
    ['frame_open_50_dc', 'VW-FRM-50OD', '5.0" Deadcat Freestyle & LR Frame (Placeholder)', '5.0" Deadcat Freestyle & LR Frame (Placeholder)', '4S–6S 5mm T700 arms · Prop-free HD view', '4S–6S 5mm T700 armen · Propvrij HD beeld', ['open'], [5.0], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 235, 205, 320, 17, 3],
    ['frame_open_50_tx', 'VW-FRM-50OX', '5.0" True-X Freestyle Frame (Placeholder)', '5.0" True-X Freestyle Frame (Placeholder)', '4S–6S 5.5mm arms · Symmetric agility', '4S–6S 5.5mm armen · Symmetrische respons', ['open'], [5.0], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 245, 215, 310, 15, 3],
    ['frame_open_50_ul', 'VW-FRM-50OU', '5.0" Ultralight Li-Ion Cruiser (Placeholder)', '5.0" Ultralichte Li-Ion Cruiser (Placeholder)', '4S–6S slender 4mm arms · Max endurance', '4S–6S slanke 4mm armen · Maximale vliegtijd', ['open'], [5.0], [4, 6], ['vw-vid-analog', 'vw-vid-hdzero', 'vw-vid-walksnail', 'vw-vid-o4'], 220, 176, 340, 23, 3],
  ] as const).map(([id, sku, nameEn, nameNl, detEn, detNl, styles, propSizes, cells, videoIds, price, weightG, auwAllowanceG, baseFlightMin, leadDays]): Product => ({
    id,
    sku,
    category: 'drone_parts',
    name: { en: nameEn, nl: nameNl },
    shortSpec: { en: `${detEn} · ${weightG}g`, nl: `${detNl} · ${weightG}g` },
    description: {
      en: `${nameEn}: ${detEn}. Includes matched flight controller & ESC stack ready for workshop assembly.`,
      nl: `${nameNl}: ${detNl}. Inclusief passende vluchtcontroller en ESC-stack voor assemblage op de werkbank.`,
    },
    price,
    stockStatus: 'built_to_order',
    leadTimeDays: leadDays,
    svgType: 'drone_frame',
    variants: [{ id: 'std', label: { en: 'Frame + FC/ESC Stack', nl: 'Frame + FC/ESC Stack' }, priceDelta: 0, skuSuffix: 'STD' }],
    specs: [
      { label: { en: 'Prop Class', nl: 'Propklasse' }, value: { en: `${propSizes.join('"/')}" ${styles.join('/')}`, nl: `${propSizes.join('"/')}" ${styles.join('/')}` } },
      { label: { en: 'Cell Support', nl: 'Celbereik' }, value: { en: `${cells.map((c) => `${c}S`).join(', ')}`, nl: `${cells.map((c) => `${c}S`).join(', ')}` } },
      { label: { en: 'Base Weight', nl: 'Basisgewicht' }, value: { en: `${weightG} g`, nl: `${weightG} g` } },
    ],
    configuratorMeta: {
      role: 'frame',
      styles: [...styles],
      propSizes: [...propSizes],
      cells: [...cells],
      videoIds: [...videoIds],
      weightG,
      auwAllowanceG,
      baseFlightMin,
    },
  })),
  // --- Compatible Motors (Placeholders in Shop & Configurator) ---
  ...([
    ['mot_0702_27k', 'VW-MOT-0702-27K', '0702 27000KV Micro (Placeholder)', '0702 27000KV Micro (Placeholder)', '1S ultralight whoop motor set (4×)', '1S ultralichte whoop motorenset (4×)', [1.2], [1], 48, 6, 1.05],
    ['mot_0802_25k', 'VW-MOT-0802-25K', '0802 25000KV High-Torque (Placeholder)', '0802 25000KV Hoog Koppel (Placeholder)', '1S punchy response for 65mm frames (4×)', '1S directe respons voor 65mm frames (4×)', [1.2], [1], 54, 8, 0.95],
    ['mot_0802_18k', 'VW-MOT-0802-18K', '0802 18000KV 2S Micro (Placeholder)', '0802 18000KV 2S Micro (Placeholder)', '2S high-efficiency tinywhoop set (4×)', '2S efficiënte tinywhoop motorenset (4×)', [1.2], [2], 56, 8, 1.0],
    ['mot_1002_15k', 'VW-MOT-1002-15K', '1002 15000KV 2S Torque (Placeholder)', '1002 15000KV 2S Koppel (Placeholder)', '2S reinforced shaft 65mm cine (4×)', '2S versterkte as voor 65mm cine (4×)', [1.2], [2], 59, 11, 0.92],
    ['mot_0802_22k_16', 'VW-MOT-0802-22K', '0802 22000KV 1S (Placeholder)', '0802 22000KV 1S (Placeholder)', 'Light 1S 75mm cruiser motor set (4×)', 'Lichte 1S 75mm cruiser motorenset (4×)', [1.6], [1], 54, 8, 1.1],
    ['mot_1002_20k_16', 'VW-MOT-1002-20K', '1002 20000KV 1S Power (Placeholder)', '1002 20000KV 1S Kracht (Placeholder)', '1S HD canopy torque upgrade (4×)', '1S HD-kap koppel upgrade (4×)', [1.6], [1], 58, 10, 0.95],
    ['mot_1002_14k_16', 'VW-MOT-1002-14K', '1002 14000KV 2S Smooth (Placeholder)', '1002 14000KV 2S Soepel (Placeholder)', '2S 75mm/85mm endurance set (4×)', '2S 75mm/85mm vliegtijd set (4×)', [1.6], [2], 60, 11, 1.1],
    ['mot_1102_135k_16', 'VW-MOT-1102-13K', '1102 13500KV 2S Cine (Placeholder)', '1102 13500KV 2S Cine (Placeholder)', '2S HD cinewhoop authority (4×)', '2S HD cinewhoop trekkracht (4×)', [1.6], [2], 64, 14, 0.96],
    ['mot_1103_10k_16', 'VW-MOT-1103-10K', '1103 10000KV 3S Sprint (Placeholder)', '1103 10000KV 3S Sprint (Placeholder)', '3S 85mm outdoor punch set (4×)', '3S 85mm buitenvermogen set (4×)', [1.6], [3], 68, 16, 0.95],
    ['mot_1202_85k_16', 'VW-MOT-1202-85K', '1202.5 8500KV 3S Cruise (Placeholder)', '1202.5 8500KV 3S Cruise (Placeholder)', '3S cool-running HD cine motor set (4×)', '3S koellopende HD cine motorenset (4×)', [1.6], [3], 72, 18, 1.1],
    ['mot_1103_80k', 'VW-MOT-1103-80K', '1103 8000KV Light (Placeholder)', '1103 8000KV Licht (Placeholder)', '2S–3S featherweight efficiency (4×)', '2S–3S vederlichte efficiëntie (4×)', [2.0, 2.5], [2, 3], 66, 17, 1.15],
    ['mot_1204_65k', 'VW-MOT-1204-65K', '1204 6500KV Dynamic (Placeholder)', '1204 6500KV Dynamisch (Placeholder)', '2S–3S crisp duct & toothpick grip (4×)', '2S–3S strakke duct & toothpick respons (4×)', [2.0, 2.5], [2, 3], 74, 24, 1.0],
    ['mot_1204_50k', 'VW-MOT-1204-50K', '1204 5000KV 3S–4S Cine (Placeholder)', '1204 5000KV 3S–4S Cine (Placeholder)', '3S–4S balanced micro cinewhoop (4×)', '3S–4S gebalanceerde micro cinewhoop (4×)', [2.0, 2.5], [3, 4], 76, 25, 1.08],
    ['mot_1303_55k', 'VW-MOT-1303-55K', '1303.5 5500KV 4S Punch (Placeholder)', '1303.5 5500KV 4S Kracht (Placeholder)', '4S high-authority 2.0–2.5" motor set (4×)', '4S hoge stuwkracht 2.0–2.5" set (4×)', [2.0, 2.5], [4], 82, 28, 0.92],
    ['mot_1404_45k_25', 'VW-MOT-1404-45K', '1404 4500KV 4S Endurance (Placeholder)', '1404 4500KV 4S Vliegtijd (Placeholder)', '4S smooth heavy-payload 2.5" set (4×)', '4S vloeiende payload 2.5" set (4×)', [2.5], [4], 86, 36, 1.12],
    ['mot_1404_46k_30', 'VW-MOT-1404-46K', '1404 4600KV 3S Light (Placeholder)', '1404 4600KV 3S Licht (Placeholder)', '3S sub-250g efficiency motor set (4×)', '3S sub-250g efficiënte motorenset (4×)', [3.0], [3], 84, 36, 1.12],
    ['mot_1505_42k_30', 'VW-MOT-1505-42K', '1505 4200KV 3S Cine (Placeholder)', '1505 4200KV 3S Cine (Placeholder)', '3S steady ducted thrust (4×)', '3S stabiele duct stuwkracht (4×)', [3.0], [3], 90, 48, 0.98],
    ['mot_1404_38k', 'VW-MOT-1404-38K', '1404 3800KV 4S Efficiency (Placeholder)', '1404 3800KV 4S Efficiëntie (Placeholder)', '4S ultralight sub-250g cruiser (4×)', '4S ultralichte sub-250g cruiser (4×)', [3.0, 3.5], [4], 86, 38, 1.2],
    ['mot_1505_36k', 'VW-MOT-1505-36K', '1505 3600KV 4S Balanced (Placeholder)', '1505 3600KV 4S Gebalanceerd (Placeholder)', '4S freestyle & cinewhoop all-rounder (4×)', '4S freestyle & cinewhoop allround (4×)', [3.0, 3.5], [4], 92, 48, 1.0],
    ['mot_1804_34k', 'VW-MOT-1804-34K', '1804 3400KV 4S High-Torque (Placeholder)', '1804 3400KV 4S Hoog Koppel (Placeholder)', '4S crisp mid-throttle authority (4×)', '4S directe mid-gas respons (4×)', [3.0, 3.5], [4], 98, 56, 0.9],
    ['mot_1804_24k_6s', 'VW-MOT-1804-24K', '1804 2450KV 6S Sub-250g (Placeholder)', '1804 2450KV 6S Sub-250g (Placeholder)', '6S light-weight efficiency motor set (4×)', '6S lichtgewicht efficiënte motorenset (4×)', [3.5], [6], 98, 56, 1.15],
    ['mot_2004_24k_6s', 'VW-MOT-2004-24K', '2004 2400KV 6S Cine/Freestyle (Placeholder)', '2004 2400KV 6S Cine/Freestyle (Placeholder)', '6S low-sag torque for 3.5" ducts/open (4×)', '6S stabiel koppel voor 3.5" ducts/open (4×)', [3.5], [6], 106, 66, 1.0],
    ['mot_1804_32k_40', 'VW-MOT-1804-32K', '1804 3200KV 4S LR (Placeholder)', '1804 3200KV 4S Lange Afstand (Placeholder)', '4S optimized for 4" sub-250g cruise (4×)', '4S optimaal voor 4" sub-250g cruise (4×)', [4.0], [4], 96, 56, 1.2],
    ['mot_2004_27k_40', 'VW-MOT-2004-27K', '2004 2700KV 4S Freestyle (Placeholder)', '2004 2700KV 4S Freestyle (Placeholder)', '4S agile thrust with clean cooling (4×)', '4S vlotte stuwkracht met goede koeling (4×)', [4.0], [4], 104, 66, 1.0],
    ['mot_2004_19k_40', 'VW-MOT-2004-19K', '2004 1950KV 6S Endurance (Placeholder)', '2004 1950KV 6S Vliegtijd (Placeholder)', '6S Li-Ion cruise efficiency set (4×)', '6S Li-Ion cruise efficiëntieset (4×)', [4.0], [6], 106, 68, 1.22],
    ['mot_2105_21k_40', 'VW-MOT-2105-21K4', '2105.5 2150KV 6S Dynamic (Placeholder)', '2105.5 2150KV 6S Dynamisch (Placeholder)', '6S windy-day alpine stability (4×)', '6S windbestendige stabiliteit (4×)', [4.0], [6], 114, 84, 1.0],
    ['mot_2207_245k_50', 'VW-MOT-2207-24K', '2207 2450KV 4S Freestyle (Placeholder)', '2207 2450KV 4S Freestyle (Placeholder)', '4S titanium shaft · Crisp prop grip (4×)', '4S titanium as · Directe prop-grip (4×)', [5.0], [4], 108, 128, 1.0],
    ['mot_2306_255k_50', 'VW-MOT-2306-25K', '2306 2550KV 4S Dynamic (Placeholder)', '2306 2550KV 4S Dynamisch (Placeholder)', '4S high-KV rapid throttle response (4×)', '4S hoog-KV directe gasrespons (4×)', [5.0], [4], 114, 132, 0.9],
    ['mot_2105_21k_50', 'VW-MOT-2105-21K5', '2105.5 2150KV 6S Endurance (Placeholder)', '2105.5 2150KV 6S Vliegtijd (Placeholder)', '6S lower-KV tuned for Li-Ion cruise (4×)', '6S lager-KV afgestemd op Li-Ion cruise (4×)', [5.0], [6], 112, 88, 1.25],
    ['mot_2207_195k_50', 'VW-MOT-2207-19K', '2207 1950KV 6S Freestyle (Placeholder)', '2207 1950KV 6S Freestyle (Placeholder)', '6S titanium shaft · All-round 5" spec (4×)', '6S titanium as · Allround 5" standaard (4×)', [5.0], [6], 116, 130, 1.0],
    ['mot_2306_185k_50', 'VW-MOT-2306-18K', '2306 1850KV 6S Cinematic (Placeholder)', '2306 1850KV 6S Filmisch (Placeholder)', '6S silky mid-band for heavy cameras (4×)', '6S soepele middenband voor camera (4×)', [5.0], [6], 120, 134, 0.95],
  ] as const).map(([id, sku, nameEn, nameNl, detEn, detNl, propSizes, cells, price, weightG, flightMultiplier]): Product => ({
    id,
    sku,
    category: 'drone_parts',
    name: { en: nameEn, nl: nameNl },
    shortSpec: { en: `${detEn} · ${weightG}g`, nl: `${detNl} · ${weightG}g` },
    description: {
      en: `Matched set of 4 brushless motors (${nameEn}) bench-checked for bearing play and dynamic balance.`,
      nl: `Gematchte set van 4 brushless motoren (${nameNl}), gecontroleerd op lagering en dynamische balans.`,
    },
    price,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'drone_motor',
    variants: [{ id: 'set4', label: { en: 'Matched Set of 4 Motors', nl: 'Set van 4 Motoren' }, priceDelta: 0, skuSuffix: 'SET4' }],
    specs: [
      { label: { en: 'Prop Sizes', nl: 'Propmaten' }, value: { en: `${propSizes.map((s) => `${s}"`).join(', ')}`, nl: `${propSizes.map((s) => `${s}"`).join(', ')}` } },
      { label: { en: 'Cell Support', nl: 'Celbereik' }, value: { en: `${cells.map((c) => `${c}S`).join(', ')}`, nl: `${cells.map((c) => `${c}S`).join(', ')}` } },
      { label: { en: 'Set Weight', nl: 'Setgewicht' }, value: { en: `${weightG} g (4×)`, nl: `${weightG} g (4×)` } },
    ],
    configuratorMeta: {
      role: 'motor',
      propSizes: [...propSizes],
      cells: [...cells],
      weightG,
      flightMultiplier,
    },
  })),
  // --- Compatible Props (Placeholders in Shop & Configurator) ---
  ...([
    ['prop_duct_5blade', 'VW-PRP-D5B', 'Quiet 5-Blade Ducted Prop Set (Placeholder)', 'Stille 5-Blads Ducted Propset (Placeholder)', 'Low acoustic signature · Smooth indoor hover (2 sets)', 'Stil geluidsprofiel · Stabiele indoor hover (2 sets)', ['ducted'], 1.2, 3.5, 12, 8, 0.95],
    ['prop_duct_3blade', 'VW-PRP-D3B', 'High-Thrust 3-Blade Ducted Prop Set (Placeholder)', 'Hoogvermogen 3-Blads Ducted Propset (Placeholder)', 'Crisp throttle authority + efficient cruise (2 sets)', 'Directe gasrespons + efficiënte cruise (2 sets)', ['ducted'], 1.2, 3.5, 10, 6, 1.05],
    ['prop_duct_4blade', 'VW-PRP-D4B', 'Balanced 4-Blade Cine Prop Set (Placeholder)', 'Gebalanceerde 4-Blads Cine Propset (Placeholder)', 'Minimal jello vibration for HD sensors (2 sets)', 'Minimale vibratie voor HD-sensoren (2 sets)', ['ducted'], 2.0, 3.5, 11, 7, 1.0],
    ['prop_open_3blade_fs', 'VW-PRP-O3B', 'Freestyle Tri-Blade Prop Set (Placeholder)', 'Freestyle 3-Blads Propset (Placeholder)', 'Polycarbonate · High cornering grip (2 sets)', 'Polycarbonaat · Veel grip in bochten (2 sets)', ['open'], 1.6, 5.0, 10, 12, 1.0],
    ['prop_open_2blade_lr', 'VW-PRP-O2B', 'Endurance Bi-Blade Prop Set (Placeholder)', 'Lange-Afstand 2-Blads Propset (Placeholder)', 'Lower amp draw · +12% flight time (2 sets)', 'Lager stroomverbruik · +12% vliegtijd (2 sets)', ['open'], 1.6, 5.0, 9, 9, 1.12],
    ['prop_open_3blade_lowpitch', 'VW-PRP-O3LP', 'Low-Pitch Smooth Tri-Blade (Placeholder)', 'Lage-Spoed Soepele 3-Blads (Placeholder)', 'Linear mid-throttle for cinematic tracking (2 sets)', 'Lineair middenbereik voor strakke shots (2 sets)', ['open'], 3.0, 5.0, 11, 11, 1.05],
  ] as const).map(([id, sku, nameEn, nameNl, detEn, detNl, styles, minPropSize, maxPropSize, price, weightG, flightMultiplier]): Product => ({
    id,
    sku,
    category: 'drone_parts',
    name: { en: nameEn, nl: nameNl },
    shortSpec: { en: `${minPropSize.toFixed(1)}"–${maxPropSize.toFixed(1)}" · ${detEn}`, nl: `${minPropSize.toFixed(1)}"–${maxPropSize.toFixed(1)}" · ${detNl}` },
    description: {
      en: `${nameEn}: ${detEn}. Available across ${minPropSize.toFixed(1)}" to ${maxPropSize.toFixed(1)}" diameters.`,
      nl: `${nameNl}: ${detNl}. Leverbaar voor diameters van ${minPropSize.toFixed(1)}" tot ${maxPropSize.toFixed(1)}".`,
    },
    price,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    svgType: 'drone_prop',
    variants: [{ id: '2sets', label: { en: '2 Complete Sets (8 Props)', nl: '2 Complete Sets (8 Props)' }, priceDelta: 0, skuSuffix: '2SET' }],
    specs: [
      { label: { en: 'Size Range', nl: 'Maatbereik' }, value: { en: `${minPropSize.toFixed(1)}" – ${maxPropSize.toFixed(1)}"`, nl: `${minPropSize.toFixed(1)}" – ${maxPropSize.toFixed(1)}"` } },
      { label: { en: 'Style', nl: 'Type' }, value: { en: styles.join(', '), nl: styles.join(', ') } },
      { label: { en: 'Set Weight', nl: 'Setgewicht' }, value: { en: `~${weightG} g`, nl: `~${weightG} g` } },
    ],
    configuratorMeta: {
      role: 'prop',
      styles: [...styles],
      minPropSize,
      maxPropSize,
      weightG,
      flightMultiplier,
    },
  })),
];

// --- Drone Configurator Data ---

export const dronePropSizes = [1.2, 1.6, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0] as const;

export const droneCellCounts = [1, 2, 3, 4, 6] as const;

export function getSupportedPropSizesForStyle(style: 'open' | 'ducted'): number[] {
  return style === 'ducted'
    ? [1.2, 1.6, 2.0, 2.5, 3.0, 3.5]
    : [1.6, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0];
}

export function getSupportedCellsForPropSize(propSize: number): number[] {
  if (propSize <= 1.2) return [1, 2];
  if (propSize <= 1.6) return [1, 2, 3];
  if (propSize <= 2.5) return [2, 3, 4];
  if (propSize <= 3.0) return [3, 4];
  return [4, 6];
}

export const droneTuningOptions = [
  {
    id: 'standard',
    name: { en: 'Workshop Assembly & Bench Test', nl: 'Werkplaats Assemblage & Test' },
    detail: { en: 'Motor spin, RX bind & failsafe check', nl: 'Motorrichting, RX & failsafe test' },
    price: 65,
    leadExtraDays: 0,
  },
  {
    id: 'blackbox_pro',
    name: { en: 'Blackbox PID Tune + Hover Video', nl: 'Blackbox PID-Tune + Testvideo' },
    detail: { en: 'Custom notch filters + flight log PDF', nl: 'Maatwerk filters + vluchtlog PDF' },
    price: 115,
    leadExtraDays: 1,
  },
];

// --- Li-Ion Pack Configurator Data ---

export interface LiIonCellOption {
  id: string;
  name: string;
  format: '21700' | '18650';
  capacityMah: number;
  maxAmps: number;
  nominalV: number;
  maxV: number;
  minV: number;
  weightG: number;
  diameterMm: number;
  lengthMm: number;
  unitPrice: number;
  note: { en: string; nl: string };
}

export const liionCells: LiIonCellOption[] = [
  {
    id: 'molicel_p45b',
    name: 'Molicel INR21700-P45B',
    format: '21700',
    capacityMah: 4500,
    maxAmps: 45,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 70,
    diameterMm: 21.5,
    lengthMm: 70.1,
    unitPrice: 9.8,
    note: { en: 'Best power-to-capacity for high-load FPV', nl: 'Beste kracht-capaciteit voor FPV' },
  },
  {
    id: 'molicel_p50b',
    name: 'Molicel INR21700-P50B',
    format: '21700',
    capacityMah: 5000,
    maxAmps: 60,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 73,
    diameterMm: 21.55,
    lengthMm: 70.2,
    unitPrice: 11.8,
    note: { en: 'Ultra-low impedance 60A CDR flagship cell', nl: 'Topcel met ultra-lage weerstand en 60A CDR' },
  },
  {
    id: 'samsung_50s',
    name: 'Samsung INR21700-50S',
    format: '21700',
    capacityMah: 5000,
    maxAmps: 25,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 72,
    diameterMm: 21.2,
    lengthMm: 70.8,
    unitPrice: 9.2,
    note: { en: 'Maximum Wh density for long-range cruise', nl: 'Hoogste energiedichtheid voor lange vluchten' },
  },
  {
    id: 'molicel_p28a',
    name: 'Molicel INR18650-P28A',
    format: '18650',
    capacityMah: 2800,
    maxAmps: 35,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 46,
    diameterMm: 18.5,
    lengthMm: 65.2,
    unitPrice: 6.4,
    note: { en: 'Compact high-drain 18650 for 3.5–5" quads', nl: 'Compacte hoogvermogen 18650 voor 3.5–5"' },
  },
  {
    id: 'murata_vtc6',
    name: 'Sony Murata US18650VTC6',
    format: '18650',
    capacityMah: 3000,
    maxAmps: 20,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 47,
    diameterMm: 18.4,
    lengthMm: 65.0,
    unitPrice: 6.8,
    note: { en: 'Balanced power & capacity for light cruisers', nl: 'Gebalanceerde cel voor lichte cruisers' },
  },
  {
    id: 'samsung_30q',
    name: 'Samsung INR18650-30Q',
    format: '18650',
    capacityMah: 3000,
    maxAmps: 15,
    nominalV: 3.7,
    maxV: 4.2,
    minV: 2.5,
    weightG: 48,
    diameterMm: 18.3,
    lengthMm: 64.9,
    unitPrice: 5.9,
    note: { en: 'Proven endurance cell for goggle & ground packs', nl: 'Betrouwbare cel voor brillen & grondstations' },
  },
];

export const liionLayouts = [
  {
    id: 'brick',
    name: { en: 'Compact Brick', nl: 'Compact Blok' },
    detail: { en: 'Balanced center of gravity', nl: 'Gebalanceerd zwaartepunt' },
    priceDelta: 0,
  },
  {
    id: 'flat',
    name: { en: 'Flat / Low-Profile', nl: 'Plat / Laag Profiel' },
    detail: { en: 'Top-plate & wing bay friendly', nl: 'Geschikt voor top-plate & vliegtuigen' },
    priceDelta: 6,
  },
  {
    id: 'inline',
    name: { en: 'Long-Range Stick', nl: 'Lange Staafvorm' },
    detail: { en: 'Slim fuselage & frame mount', nl: 'Smalle romp & frame montage' },
    priceDelta: 6,
  },
];

export const liionConnectors = [
  {
    id: 'xt30',
    name: 'XT30U (14 AWG)',
    maxRecommendedAmps: 30,
    price: 4,
  },
  {
    id: 'xt60',
    name: 'Amass XT60H (12 AWG)',
    maxRecommendedAmps: 65,
    price: 6,
  },
  {
    id: 'xt90s',
    name: 'XT90-S Anti-Spark (10 AWG)',
    maxRecommendedAmps: 110,
    price: 11,
  },
  {
    id: 'anderson',
    name: 'Anderson Powerpole 45A',
    maxRecommendedAmps: 45,
    price: 9,
  },
];

export const liionBmsOptions = [
  {
    id: 'raw_fpv',
    name: { en: 'Raw High-Drain (No BMS)', nl: 'Direct Hoogvermogen (Zonder BMS)' },
    detail: { en: 'JST-XH balance plug · Max FPV output', nl: 'JST-XH balanceerstekker · Max. output' },
    price: 0,
    weightG: 8,
  },
  {
    id: 'smart_bms',
    name: { en: 'Integrated Smart BMS + 10k NTC', nl: 'Geïntegreerd Smart BMS + 10k NTC' },
    detail: { en: 'Overcurrent, cell-balance & thermal cutoff', nl: 'Overstroom-, balans- & temperatuurbeveiliging' },
    price: 38,
    weightG: 42,
  },
];
