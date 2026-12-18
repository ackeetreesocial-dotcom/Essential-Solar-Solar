import { ShippingRate } from '../types';

export const USD_TO_JMD_RATE = 160;

export interface OfficialShippingZone extends ShippingRate {
  usd_rate: number;
}

function jmdFromUsd(usd: number): number {
  return Math.round(usd * USD_TO_JMD_RATE);
}

export const OFFICIAL_SHIPPING_RATES: OfficialShippingZone[] = [
  {
    id: 'rate_kgn',
    name: 'Kingston',
    parish_code: 'KGN',
    type: 'parish',
    usd_rate: 120,
    rate: jmdFromUsd(120),
    estimated_days: '1-2 business days',
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'rate_and',
    name: 'St. Andrew',
    parish_code: 'AND',
    type: 'parish',
    usd_rate: 240,
    rate: jmdFromUsd(240),
    estimated_days: '1-2 business days',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'rate_spt',
    name: 'Spanish Town',
    parish_code: 'SPT',
    type: 'custom_zone',
    usd_rate: 240,
    rate: jmdFromUsd(240),
    estimated_days: '1-2 business days',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'rate_ptm',
    name: 'Portmore',
    parish_code: 'PTM',
    type: 'custom_zone',
    usd_rate: 240,
    rate: jmdFromUsd(240),
    estimated_days: '1-2 business days',
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'rate_cat',
    name: 'St. Catherine',
    parish_code: 'CAT',
    type: 'parish',
    usd_rate: 420,
    rate: jmdFromUsd(420),
    estimated_days: '1-2 business days',
    is_active: true,
    sort_order: 5,
  },
  {
    id: 'rate_thm',
    name: 'St. Thomas',
    parish_code: 'THM',
    type: 'parish',
    usd_rate: 420,
    rate: jmdFromUsd(420),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 6,
  },
  {
    id: 'rate_por',
    name: 'Portland',
    parish_code: 'POR',
    type: 'parish',
    usd_rate: 420,
    rate: jmdFromUsd(420),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 7,
  },
  {
    id: 'rate_mry',
    name: 'St. Mary',
    parish_code: 'MRY',
    type: 'parish',
    usd_rate: 420,
    rate: jmdFromUsd(420),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 8,
  },
  {
    id: 'rate_cla',
    name: 'Clarendon',
    parish_code: 'CLA',
    type: 'parish',
    usd_rate: 480,
    rate: jmdFromUsd(480),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 9,
  },
  {
    id: 'rate_man',
    name: 'Manchester',
    parish_code: 'MAN',
    type: 'parish',
    usd_rate: 480,
    rate: jmdFromUsd(480),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 10,
  },
  {
    id: 'rate_ann',
    name: 'St. Ann',
    parish_code: 'ANN',
    type: 'parish',
    usd_rate: 480,
    rate: jmdFromUsd(480),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 11,
  },
  {
    id: 'rate_tre',
    name: 'Trelawny',
    parish_code: 'TRE',
    type: 'parish',
    usd_rate: 480,
    rate: jmdFromUsd(480),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 12,
  },
  {
    id: 'rate_eli',
    name: 'St. Elizabeth',
    parish_code: 'ELI',
    type: 'parish',
    usd_rate: 540,
    rate: jmdFromUsd(540),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 13,
  },
  {
    id: 'rate_jam',
    name: 'St. James',
    parish_code: 'JAM',
    type: 'parish',
    usd_rate: 540,
    rate: jmdFromUsd(540),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 14,
  },
  {
    id: 'rate_han',
    name: 'Hanover',
    parish_code: 'HAN',
    type: 'parish',
    usd_rate: 600,
    rate: jmdFromUsd(600),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 15,
  },
  {
    id: 'rate_wes',
    name: 'Westmoreland',
    parish_code: 'WES',
    type: 'parish',
    usd_rate: 600,
    rate: jmdFromUsd(600),
    estimated_days: '2-3 business days',
    is_active: true,
    sort_order: 16,
  },
];

function normalizeZoneText(value?: string | null): string {
  return (value || '')
    .toLowerCase()
    .replace(/\bsaint\b/g, 'st')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findRateByKey(rates: ShippingRate[], target: string): ShippingRate | undefined {
  const normalizedTarget = normalizeZoneText(target);
  if (!normalizedTarget) return undefined;

  return rates.find((r) => {
    const nameNorm = normalizeZoneText(r.name);
    const codeNorm = normalizeZoneText(r.parish_code);
    const idNorm = (r.id || '').toLowerCase().trim();
    return (
      nameNorm === normalizedTarget ||
      codeNorm === normalizedTarget ||
      idNorm === normalizedTarget ||
      idNorm === `rate_${normalizedTarget}`
    );
  });
}

function detectStCatherineNamedZone(
  city?: string | null,
  address?: string | null
): 'Spanish Town' | 'Portmore' | null {
  const cityNorm = normalizeZoneText(city);
  const addrNorm = normalizeZoneText(address);

  if (/\bportmore\b/.test(cityNorm)) return 'Portmore';
  if (/\bspanish town\b/.test(cityNorm)) return 'Spanish Town';

  if (/\bportmore\b/.test(addrNorm)) return 'Portmore';
  if (/\bspanish town\b(?!\s+(road|rd)\b)/.test(addrNorm)) return 'Spanish Town';

  return null;
}

export function getEffectiveShippingRates(rates: ShippingRate[]): ShippingRate[] {
  const active = rates.filter((r) => r.is_active !== false);
  return active.length > 0 ? active : OFFICIAL_SHIPPING_RATES;
}

export function resolveShippingRate(
  rates: ShippingRate[],
  input: {
    parish?: string | null;
    city?: string | null;
    address?: string | null;
  }
): ShippingRate | undefined {
  const activeRates = getEffectiveShippingRates(rates);
  const parishNorm = normalizeZoneText(input.parish);

  if (parishNorm === 'spanish town' || parishNorm === 'spt') {
    return findRateByKey(activeRates, 'Spanish Town') || findRateByKey(OFFICIAL_SHIPPING_RATES, 'Spanish Town');
  }
  if (parishNorm === 'portmore' || parishNorm === 'ptm') {
    return findRateByKey(activeRates, 'Portmore') || findRateByKey(OFFICIAL_SHIPPING_RATES, 'Portmore');
  }

  // Apply Spanish Town and Portmore before the general St. Catherine rate.
  if (!parishNorm || parishNorm === 'st catherine' || parishNorm === 'cat') {
    const namedZone = detectStCatherineNamedZone(input.city, input.address);
    if (namedZone) {
      const namedMatch =
        findRateByKey(activeRates, namedZone) || findRateByKey(OFFICIAL_SHIPPING_RATES, namedZone);
      if (namedMatch) return namedMatch;
    }
  }

  if (parishNorm) {
    const direct = findRateByKey(activeRates, parishNorm);
    if (direct) return direct;
  }

  return undefined;
}

export function buildOfficialShippingRatePayload(zone: OfficialShippingZone, timestampIso: string) {
  return {
    id: zone.id,
    name: zone.name,
    parish_code: zone.parish_code,
    type: zone.type,
    rate: zone.rate,
    estimated_days: zone.estimated_days,
    is_active: true,
    sort_order: zone.sort_order,
    free_shipping_threshold: null,
    updated_at: timestampIso,
  };
}
