import { Product, SolarPackage, Collection } from './types';

export const SOLAR_PACKAGES: SolarPackage[] = [
  {
    id: 'starter-12kw-deye',
    name: '12 kW Starter System – Deye Hybrid Split-Phase',
    price: 1050000,
    badge: 'Starter Hybrid System',
    description: '12 kW hybrid split-phase solar system built around a Deye hybrid inverter with installation included.',
    includes: [
      '12kW Deye Hybrid Inverter (110/220VAC 1-Phase)',
      '5kWh Lithium-Ion Battery',
      '5 × 625W Solar Panels',
      'Professional Installation'
    ]
  }
];

export const PRODUCTS: Product[] = [
  {
    id: 'solar-street-light-spas-2-0',
    sku: 'ES-SPAS-20',
    name: 'Solar Street Light – SpaS 2.0',
    category: 'Solar Street Lighting',
    description: 'Complete system: light, pole and professional installation. Reliable solar-powered lighting designed for lasting performance. Delivery not included (calculated by parish).',
    shortDescription: 'Complete solar street light with pole & installation (72 × 5054 LED chips, 40,000 mAh LiFePO4).',
    price: 100000,
    tags: ['Solar Street Lighting', 'Solar Street Light'],
    imageUrl: '',
    images: [],
    brand: 'Essential Solar',
    inStock: true,
    status: 'Active',
    inventory: 25,
    isFeatured: true,
    specifications: {
      'Power / Capacity': '72 × 5054 LED chips',
      'Battery': 'LiFePO4, 40,000 mAh',
      'Solar Panel': 'Mono 6V 50W, 680 × 340 mm',
      'Dimensions': 'Lamp: 730 × 380 × 90 mm',
      'Install Height': '3–5 m',
      'Included': 'Light, pole and professional installation'
    }
  },
  {
    id: 'solar-street-light-spas-4-0',
    sku: 'ES-SPAS-40',
    name: 'Solar Street Light – SpaS 4.0',
    category: 'Solar Street Lighting',
    description: 'Complete system with pole and installation. Higher-output model for taller mounting.',
    shortDescription: 'High-output solar street light with pole & installation (240 × 5054 LED chips, 80,000 mAh LiFePO4).',
    price: 123500,
    tags: ['Solar Street Lighting', 'Solar Street Light'],
    imageUrl: '',
    images: [],
    brand: 'Essential Solar',
    inStock: true,
    status: 'Active',
    inventory: 25,
    isFeatured: true,
    specifications: {
      'Power / Capacity': '240 × 5054 LED chips',
      'Battery': 'LiFePO4, 80,000 mAh',
      'Solar Panel': 'Mono 6V 80W, 1050 × 340 mm',
      'Dimensions': 'Lamp: 1100 × 380 × 90 mm',
      'Install Height': '6–8 m',
      'Included': 'Light, pole and professional installation'
    }
  },
  {
    id: 'al-s-solar-energy-storage-1-2kw',
    sku: 'ES-ALS-1200',
    name: 'AL-S Solar Energy Storage System – 1.2 kW',
    category: 'Solar Energy Storage',
    description: 'Solar energy storage system with pure sine wave output. Price includes a 625W solar panel, wiring kit and mounting hardware.',
    shortDescription: '1.2 kW pure sine wave solar energy storage system with 625W solar panel, wiring kit & mounting hardware.',
    price: 167000,
    tags: ['Solar Energy Storage', 'Energy Storage'],
    imageUrl: '',
    images: [],
    brand: 'Essential Solar',
    inStock: true,
    status: 'Active',
    inventory: 25,
    isFeatured: true,
    specifications: {
      'Power / Capacity': '1.2 kW (other sizes available: 600W / 2200W / 3500W / 5000W / 10000W)',
      'Solar Panel': '625 W solar panel included',
      'Output': 'Pure sine wave output (CE certified)',
      'Included Hardware': '625W solar panel, wiring kit & mounting hardware'
    }
  },
  {
    id: 'solar-box-1kw',
    sku: 'ES-SBOX-1000',
    name: 'Solar Box – 1 kW',
    category: 'Solar Energy Storage',
    description: '1 kW solar box with pure sine wave output and 2kWh built-in lithium iron battery. Price includes a 550W solar panel, mounting and wiring kit.',
    shortDescription: '1 kW portable solar box with 2,009 Wh lithium iron battery, pure sine wave output & 550W solar panel.',
    price: 138000,
    tags: ['Solar Energy Storage', 'Solar Box'],
    imageUrl: '',
    images: [],
    brand: 'Essential Solar',
    inStock: true,
    status: 'Active',
    inventory: 25,
    isFeatured: true,
    specifications: {
      'Power / Capacity': '1000 W rated (HV 230VAC or LV 120VAC)',
      'Battery': 'Lithium iron, 6.4V 314Ah (2,009 Wh)',
      'Solar Panel': '550 W panel included; PV input 11–55 VDC, 550 W max',
      'Dimensions': '285 × 230 × 315 mm (20.9 kg net)',
      'Other Specs': 'Pure sine wave; USB 5V/1A; -10 to 40 °C; noise ≤50 dB; transfer ≤20 ms; USB serial monitoring'
    }
  },
  {
    id: '12kw-starter-system-deye-hybrid',
    sku: 'ES-DEYE-12KW',
    name: '12 kW Starter System – Deye Hybrid Split-Phase',
    category: 'Hybrid Solar Systems',
    description: '12 kW hybrid split-phase solar system built around a Deye hybrid inverter. Starter system includes 12kW Deye inverter (110/220VAC 1-phase), 5kWh battery, 5 × 625W solar panels, and installation. Delivery charges depend on parish.',
    shortDescription: 'Complete 12 kW Deye hybrid split-phase starter kit with 5kWh battery, 5 × 625W solar panels & installation.',
    price: 1050000,
    tags: ['Hybrid Solar Systems', 'Deye Hybrid'],
    imageUrl: '',
    images: [],
    brand: 'Deye',
    inStock: true,
    status: 'Active',
    inventory: 10,
    isFeatured: true,
    specifications: {
      'Power / Capacity': '12 kW / 12,000 VA rated; split phase 120/240 V (208 V), 60 Hz; peak 1.5× for 10 s off-grid',
      'Battery': '5 kWh included (51.5V nominal Li-ion, max 50 A charge/discharge, BMS self-adapting)',
      'Solar Panel': '5 × 625W solar panels included; PV max 18,000 W (2 MPPT, 2+2 strings, 150–500 V MPPT, max 550 V, 26+26 A)',
      'Dimensions': 'Inverter: 436 × 680 × 277.5 mm (34.8 kg)',
      'Model & Protection': 'SUN-12K-SG01HP2-US-AM2; 97.6% max eff; THDi <3%; IP65 / Type 3R; -40 to +60 °C; noise ≤55 dB; RS485/RS232/CAN, opt. WiFi/BT/4G/LAN; FCC, UL 1741; 5–10 yr warranty'
    }
  }
];

export const COLLECTIONS: Collection[] = [
  {
    id: 'solar-street-lighting',
    title: 'Solar Street Lighting',
    handle: 'solar-street-lighting',
    description: 'Complete solar street lighting systems with pole, LiFePO4 battery, high-efficiency LEDs, and professional installation.',
    imageUrl: 'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?auto=format&fit=crop&q=80&w=800',
    productCount: 2,
    type: 'automated',
    collection_type: 'automated',
    conditions: [
      { id: 'cond-ssl', field: 'tag', operator: 'equals', value: 'Solar Street Lighting' }
    ],
    conditionOperator: 'all',
    rule_set: {
      match: 'all',
      conditions: [
        { id: 'cond-ssl', field: 'tag', operator: 'equals', value: 'Solar Street Lighting' }
      ]
    },
    status: 'active',
    updatedAt: 'Dec 06, 2026'
  },
  {
    id: 'solar-energy-storage',
    title: 'Solar Energy Storage',
    handle: 'solar-energy-storage',
    description: 'Pure sine wave solar boxes and portable energy storage units with included solar panels, wiring, and mounting kits.',
    imageUrl: 'https://images.unsplash.com/photo-1558441719-6705166e2106?auto=format&fit=crop&q=80&w=800',
    productCount: 2,
    type: 'automated',
    collection_type: 'automated',
    conditions: [
      { id: 'cond-ses', field: 'tag', operator: 'equals', value: 'Solar Energy Storage' }
    ],
    conditionOperator: 'all',
    rule_set: {
      match: 'all',
      conditions: [
        { id: 'cond-ses', field: 'tag', operator: 'equals', value: 'Solar Energy Storage' }
      ]
    },
    status: 'active',
    updatedAt: 'Dec 06, 2026'
  },
  {
    id: 'hybrid-solar-systems',
    title: 'Hybrid Solar Systems',
    handle: 'hybrid-solar-systems',
    description: 'Whole-home and commercial split-phase hybrid solar starter systems built around Deye hybrid inverters.',
    imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=800',
    productCount: 1,
    type: 'automated',
    collection_type: 'automated',
    conditions: [
      { id: 'cond-hss', field: 'tag', operator: 'equals', value: 'Hybrid Solar Systems' }
    ],
    conditionOperator: 'all',
    rule_set: {
      match: 'all',
      conditions: [
        { id: 'cond-hss', field: 'tag', operator: 'equals', value: 'Hybrid Solar Systems' }
      ]
    },
    status: 'active',
    updatedAt: 'Dec 06, 2026'
  }
];
