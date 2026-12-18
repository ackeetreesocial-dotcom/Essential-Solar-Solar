export const DEFAULT_GCT_RATE = 0.15;
export const DEFAULT_FALLBACK_SHIPPING_FEE = 19200;

export const JAMAICA_PARISHES = [
  'Kingston',
  'St. Andrew',
  'St. Catherine',
  'Clarendon',
  'Manchester',
  'St. Elizabeth',
  'Westmoreland',
  'Hanover',
  'St. James',
  'Trelawny',
  'St. Ann',
  'St. Mary',
  'Portland',
  'St. Thomas',
] as const;

export const STORE_CONTACT = {
  companyName: 'Essential Solar',
  legalName: 'Essential Solar Jamaica',
  email: 'info@essentialsolar.net',
  salesEmail: 'sales@essentialsolar.jm',
  phones: ['876-852-4907', '876-408-3525', '876-477-5413'],
  primaryPhoneDisplay: '876-852-4907',
  whatsappDigits: '18768429109',
  whatsappDisplay: '876-842-9109',
  whatsappUrl: 'https://wa.me/18768429109',
  address: '23 Hope Road, Kingston 6, Jamaica',
  timezone: 'GMT-5 (EST - Jamaica time)',
  currency: 'JMD (J$)',
} as const;

export function buildWhatsAppUrl(message?: string): string {
  if (!message) return STORE_CONTACT.whatsappUrl;
  return `${STORE_CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
}
