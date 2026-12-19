export const partner = {
  name: process.env.NEXT_PUBLIC_PARTNER_NAME?.trim(),
  registration: process.env.NEXT_PUBLIC_PARTNER_RERA,
  phone: process.env.NEXT_PUBLIC_PHONE,
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP?.replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_EMAIL,
  domain: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, ""),
  ga4: process.env.NEXT_PUBLIC_GA4_ID,
  gtm: process.env.NEXT_PUBLIC_GTM_ID,
  metaPixel: process.env.NEXT_PUBLIC_META_PIXEL_ID,
  googleAds: process.env.NEXT_PUBLIC_ADS_ID,
  conversion: process.env.NEXT_PUBLIC_ADS_CONVERSION_LABEL,
};
// Only the route handler calls this. Never expose these values in a client prop.
export const leadConfig = () => ({
  endpoint: process.env.LEAD_ENDPOINT,
  token: process.env.LEAD_TOKEN,
});
