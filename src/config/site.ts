export const SITE = {
  name: 'Aetheray',
  wordmark: 'aetheray',
  tagline: 'STUDIO',
  domain: 'https://aetheraystudio.com',
  title: 'Aetheray — Website, Aplikasi Mobile & Custom',
  description:
    'Studio digital yang membangun website, aplikasi mobile, dan sistem custom yang cepat, rapi, dan fokus pada hasil bisnis Anda. Konsultasi gratis via WhatsApp.',
  instagramHandle: '@madebyaetheray',
  instagramUrl: 'https://instagram.com/madebyaetheray',
  email: 'hello@aetheraystudio.com',
  whatsappNumber: '6283115761027',
  whatsappDefaultMessage:
    'Halo Aetheray, saya ingin konsultasi gratis mengenai pembuatan website/sistem untuk usaha saya.',
} as const;

export function getWhatsAppUrl(customMessage?: string): string {
  const msg = encodeURIComponent(customMessage ?? SITE.whatsappDefaultMessage);
  return `https://wa.me/${SITE.whatsappNumber}?text=${msg}`;
}
