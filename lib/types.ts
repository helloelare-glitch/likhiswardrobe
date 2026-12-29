export interface Variant { size: string; colour: string; stock: number; reserved?: number }
export interface Product {
  id?: string; code: string; name: string; slug: string; category: string;
  pricePaise: number; discountPricePaise: number | null; description: string;
  fabric?: string; images: string[]; variants: Variant[]; isActive: boolean;
  isNewArrival?: boolean; isSale?: boolean; weightGrams?: number;
}
export const CATEGORIES = ["Short tops", "Single piece", "2 piece", "3 piece"];
export const SIZES = ["S", "M", "L", "XL", "XXL"];
export const ORDER_STATUSES = ["Order Placed", "Processing", "Packed", "Shipped", "Delivered", "Cancelled"];
export function salePrice(p: Product): number { return p.discountPricePaise ?? p.pricePaise; }
export function formatINR(paise: number): string {
  return "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: paise % 100 ? 2 : 0 });
}
export function totalStock(p: Product): number {
  return p.variants.reduce((a, v) => a + Math.max(0, v.stock - (v.reserved ?? 0)), 0);
}

export const INDIAN_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Delhi","Lakshadweep"];
