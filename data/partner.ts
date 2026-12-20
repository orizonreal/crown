// The telephone and WhatsApp links share this public contact number.
const phoneLabel = "+91 84449 11007";
const phone = phoneLabel.replaceAll(" ", "");

export const partner = {
  name: process.env.NEXT_PUBLIC_PARTNER_NAME?.trim(),
  registration: process.env.NEXT_PUBLIC_PARTNER_RERA,
  phoneLabel,
  phone,
  whatsapp: phone.slice(1),
  message:
    "Hi, I'm interested in Crown at Aquaview. Please share more details about pricing and availability.",
  email: process.env.NEXT_PUBLIC_EMAIL,
  domain: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, ""),
  ga4: process.env.NEXT_PUBLIC_GA4_ID,
  gtm: process.env.NEXT_PUBLIC_GTM_ID,
  metaPixel: process.env.NEXT_PUBLIC_META_PIXEL_ID,
  googleAds: process.env.NEXT_PUBLIC_ADS_ID,
  conversion: process.env.NEXT_PUBLIC_ADS_CONVERSION_LABEL,
};
