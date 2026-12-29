export const SAVED_ADDRESSES_STORAGE_KEY = "fashion-haven-saved-addresses";
export const SAVED_PAYMENT_METHODS_STORAGE_KEY = "fashion-haven-saved-payment-methods";
export const ORDER_HISTORY_STORAGE_KEY = "fashion-haven-orders";
const SAVED_PAYMENT_METHODS_INITIALIZED_KEY = "fashion-haven-saved-payment-methods-initialized";
const SAVED_ADDRESSES_INITIALIZED_KEY = "fashion-haven-saved-addresses-initialized";

export type SavedDeliveryAddress = {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  address: string;
  province: string;
  district: string;
  commune: string;
  postalCode: string;
  phone: string;
  isDefault?: boolean;
};

export type StoredPaymentMethod = {
  id: string;
  brand: string;
  lastFour: string;
  expiryDate: string;
  nameOnCard: string;
  isDefault?: boolean;
};

export const DEFAULT_SAVED_DELIVERY_ADDRESSES: SavedDeliveryAddress[] = [
  {
    id: "sample-address-home",
    label: "Home",
    firstName: "John",
    lastName: "Doe",
    address: "#12, Street 294, near Independence Monument",
    province: "Phnom Penh",
    district: "Chamkar Mon",
    commune: "Tonle Basak",
    postalCode: "",
    phone: "+855 12 345 678",
    isDefault: true,
  },
];

export const DEFAULT_SAVED_PAYMENT_METHODS: StoredPaymentMethod[] = [
  { id: "sample-visa-1", brand: "Visa", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe", isDefault: true },
  { id: "sample-mastercard", brand: "Mastercard", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe" },
  { id: "sample-visa-2", brand: "Visa", lastFour: "7223", expiryDate: "03/26", nameOnCard: "John Doe" },
];

export function readSavedCheckoutList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(key);
    const parsed: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed as T[] : [];
  } catch {
    return [];
  }
}

export function initializeSavedPaymentMethods(): StoredPaymentMethod[] {
  const storedMethods = readSavedCheckoutList<StoredPaymentMethod>(SAVED_PAYMENT_METHODS_STORAGE_KEY);
  if (typeof window === "undefined" || window.localStorage.getItem(SAVED_PAYMENT_METHODS_INITIALIZED_KEY) === "true") return storedMethods;

  const storedIds = new Set(storedMethods.map((method) => method.id));
  const initializedMethods = [
    ...DEFAULT_SAVED_PAYMENT_METHODS.filter((method) => !storedIds.has(method.id)),
    ...storedMethods,
  ];
  if (!initializedMethods.some((method) => method.isDefault) && initializedMethods[0]) initializedMethods[0] = { ...initializedMethods[0], isDefault: true };
  window.localStorage.setItem(SAVED_PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(initializedMethods));
  window.localStorage.setItem(SAVED_PAYMENT_METHODS_INITIALIZED_KEY, "true");
  return initializedMethods;
}

export function initializeSavedDeliveryAddresses(): SavedDeliveryAddress[] {
  const storedAddresses = readSavedCheckoutList<SavedDeliveryAddress>(SAVED_ADDRESSES_STORAGE_KEY);
  if (typeof window === "undefined" || window.localStorage.getItem(SAVED_ADDRESSES_INITIALIZED_KEY) === "true") return storedAddresses;

  const storedIds = new Set(storedAddresses.map((address) => address.id));
  const initializedAddresses = [
    ...DEFAULT_SAVED_DELIVERY_ADDRESSES.filter((address) => !storedIds.has(address.id)),
    ...storedAddresses,
  ];
  if (!initializedAddresses.some((address) => address.isDefault) && initializedAddresses[0]) initializedAddresses[0] = { ...initializedAddresses[0], isDefault: true };
  window.localStorage.setItem(SAVED_ADDRESSES_STORAGE_KEY, JSON.stringify(initializedAddresses));
  window.localStorage.setItem(SAVED_ADDRESSES_INITIALIZED_KEY, "true");
  return initializedAddresses;
}
