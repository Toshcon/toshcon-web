export function productFileUrl(productId: string, key: string) {
  return `/api/catalog/products/${encodeURIComponent(productId)}/file?key=${encodeURIComponent(key)}`;
}

export function formatPrice(value: string | null) {
  if (value === null) return "Not specified";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value));
}

export function formatProductDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(value));
}
