// Shared browser and server validation. Send a ten-digit national number.
export function indianMobile(value: string) {
  if (!/^[+0-9 ()-]{10,20}$/.test(value)) return "";
  return /^(?:(?:\+?91)|0)?([6-9]\d{9})$/.exec(value.replace(/[ ()-]/g,""))?.[1] ?? "";
}
export const campaignFields = ["utm_source","utm_medium","utm_campaign","utm_content"] as const;

