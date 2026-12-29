export interface CheckoutInput {
  code: string; size: string; colour?: string; quantity: number;
  name: string; mobile: string; whatsapp?: string; address: string;
  city: string; state: string; pinCode: string; idempotencyKey: string;
}
export function validateCheckout(input: Partial<CheckoutInput>): string[] {
  const e: string[] = [];
  if (!input.code) e.push("Product is required.");
  if (!input.size) e.push("Please select a size.");
  if (!input.quantity || !Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 5)
    e.push("Quantity must be between 1 and 5.");
  if (!input.name || input.name.trim().length < 3) e.push("Please enter your full name.");
  const mobile = (input.mobile ?? "").replace(/[\s-]/g, "").replace(/^\+91/, "");
  if (!/^[6-9]\d{9}$/.test(mobile)) e.push("Please enter a valid 10-digit Indian mobile number.");
  if (input.whatsapp) {
    const w = input.whatsapp.replace(/[\s-]/g, "").replace(/^\+91/, "");
    if (!/^[6-9]\d{9}$/.test(w)) e.push("WhatsApp number must be a valid 10-digit Indian mobile number.");
  }
  if (!input.address || input.address.trim().length < 10) e.push("Please enter your complete delivery address.");
  if (!input.city?.trim()) e.push("Please enter your city.");
  if (!input.state?.trim()) e.push("Please enter your state.");
  if (!/^[1-9]\d{5}$/.test(input.pinCode ?? "")) e.push("Please enter a valid 6-digit PIN code.");
  if (!input.idempotencyKey || input.idempotencyKey.length < 8) e.push("Missing checkout session key. Please refresh and try again.");
  return e;
}
export function normalizePhone(p: string): string {
  return p.replace(/[\s-]/g, "").replace(/^\+91/, "");
}
