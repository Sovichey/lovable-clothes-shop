export const MEMBER_COUPON_CODE = "MEMBER10";
export const MEMBER_COUPON_RATE = 0.1;
export const CART_COUPON_STORAGE_KEY = "cart-coupon";

export function getCouponSavings(code: string, subtotal: number) {
  return code.trim().toUpperCase() === MEMBER_COUPON_CODE
    ? subtotal * MEMBER_COUPON_RATE
    : 0;
}
