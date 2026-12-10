export const MAX_ENQUIRY_PRODUCTS = 50;
export const MAX_ENQUIRY_QUANTITY = 100000;

export type EnquiryProduct = {
  id: string; name: string; slug: string; sku: string | null;
  categoryName: string; productTypeName: string; bannerImage: string | null;
};
export type EnquiryCartItem = { product: EnquiryProduct; quantity: number };
export type EnquiryCartAction =
  | { type: "add"; product: EnquiryProduct }
  | { type: "quantity"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "submitted"; items: { productId: string; quantity: number }[] }
  | { type: "clear" };

export function enquiryCartReducer(items: EnquiryCartItem[], action: EnquiryCartAction): EnquiryCartItem[] {
  switch (action.type) {
    case "add": {
      const existing = items.find((item) => item.product.id === action.product.id);
      if (existing) return items.map((item) => item.product.id === action.product.id
        ? { ...item, quantity: Math.min(item.quantity + 1, MAX_ENQUIRY_QUANTITY) } : item);
      return items.length >= MAX_ENQUIRY_PRODUCTS ? items : [...items, { product: action.product, quantity: 1 }];
    }
    case "quantity":
      return Number.isInteger(action.quantity) && action.quantity >= 1 && action.quantity <= MAX_ENQUIRY_QUANTITY
        ? items.map((item) => item.product.id === action.productId ? { ...item, quantity: action.quantity } : item) : items;
    case "remove": return items.filter((item) => item.product.id !== action.productId);
    case "submitted": {
      const submitted = new Map(action.items.map((item) => [item.productId, item.quantity]));
      return items.flatMap((item) => {
        const quantity = item.quantity - (submitted.get(item.product.id) ?? 0);
        return quantity > 0 ? [{ ...item, quantity }] : [];
      });
    }
    case "clear": return [];
  }
}
