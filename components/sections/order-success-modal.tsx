"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/lib/context/currency-context";

const ORDER_RECEIPT_STORAGE_KEY = "fashion-haven-last-order";
const ORDER_SUCCESS_PENDING_KEY = "fashion-haven-order-success-pending";
const paymentBrandImages: Record<string, string> = {
  Visa: "/payment/visa.png",
  Mastercard: "/payment/mastercard.png",
  UnionPay: "/payment/unionpay.png",
};

type SuccessReceipt = {
  paymentBrand: string;
  paymentLastFour: string;
  paymentNameOnCard?: string;
  paymentExpiryDate?: string;
  total: number;
};

export function OrderSuccessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { formatCurrency } = useCurrency();
  const [receipt, setReceipt] = useState<SuccessReceipt | null>(null);

  useEffect(() => {
    if (!open) return;
    if (window.localStorage.getItem(ORDER_SUCCESS_PENDING_KEY) !== "true") return;
    const storedReceipt = window.localStorage.getItem(ORDER_RECEIPT_STORAGE_KEY);
    if (!storedReceipt) {
      window.localStorage.removeItem(ORDER_SUCCESS_PENDING_KEY);
      return;
    }
    try {
      setReceipt(JSON.parse(storedReceipt) as SuccessReceipt);
    } catch {
      window.localStorage.removeItem(ORDER_SUCCESS_PENDING_KEY);
    }
  }, [open]);

  if (!open || !receipt) return null;

  const closeModal = () => {
    window.localStorage.removeItem(ORDER_SUCCESS_PENDING_KEY);
    setReceipt(null);
    onClose();
  };
  const viewReceipt = () => {
    window.localStorage.removeItem(ORDER_SUCCESS_PENDING_KEY);
    router.push("/order-confirmation");
  };
  const brandImage = paymentBrandImages[receipt.paymentBrand];

  return (
    <div className="order-success-backdrop-enter fixed inset-0 z-[110] grid place-items-center bg-[#071F2A]/55 p-4 backdrop-blur-sm">
      <section role="dialog" aria-modal="true" aria-labelledby="order-success-title" className="order-success-dialog-enter w-full max-w-md border border-gray-200 bg-white p-6 text-center shadow-2xl sm:p-8">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600">
          <CircleCheck className="h-10 w-10" strokeWidth={1.8} />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[2px] text-emerald-700">Transfer complete</p>
        <h2 id="order-success-title" className="mt-1 text-xl font-bold uppercase tracking-wide text-[#071F2A]">Payment Successful</h2>
        <p className="mt-2 text-sm text-gray-600">Your payment has been transferred successfully.</p>

        <div className="mt-6 border border-gray-200 bg-gray-50 px-5 py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">Amount transferred</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#071F2A]">{formatCurrency(receipt.total)}</p>
          <div className="mx-auto mt-5 w-fit border-t border-gray-200 px-2 pt-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-500">Transferred from</p>
            <div className="flex items-center justify-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gray-300 bg-white p-1">
                {brandImage ? <img src={brandImage} alt={`${receipt.paymentBrand} logo`} className={`h-full w-full rounded-full object-contain ${receipt.paymentBrand === "Visa" ? "scale-[1.65]" : receipt.paymentBrand === "Mastercard" ? "scale-[1.3]" : ""}`} /> : <Check className="h-4 w-4 text-emerald-700" />}
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold text-[#071F2A]">{receipt.paymentBrand} **** {receipt.paymentLastFour || "----"}</span>
                {(receipt.paymentNameOnCard || receipt.paymentExpiryDate) && <span className="mt-0.5 block text-xs text-gray-500">{receipt.paymentNameOnCard}{receipt.paymentNameOnCard && receipt.paymentExpiryDate ? " · " : ""}{receipt.paymentExpiryDate ? `Expires ${receipt.paymentExpiryDate}` : ""}</span>}
              </span>
            </div>
          </div>
        </div>

        <Button type="button" onClick={viewReceipt} className="mt-5 h-12 w-full rounded-none bg-[#071F2A] font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">View Full Receipt</Button>
        <Button type="button" variant="outline" onClick={closeModal} className="mt-2 h-11 w-full rounded-none border-gray-300 text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Close</Button>
      </section>
    </div>
  );
}
