"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/lib/context/currency-context";

const ORDER_RECEIPT_STORAGE_KEY = "fashion-haven-last-order";

type ReceiptItem = {
  name: string;
  quantity: number;
  size: string;
  color: string;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string;
};

type OrderReceipt = {
  orderNumber: string;
  createdAt: string;
  email: string;
  customerName: string;
  address: string;
  province: string;
  district: string;
  commune: string;
  phone: string;
  deliveryMethod: "standard" | "express" | "same-day";
  deliveryCost: number;
  paymentBrand: string;
  paymentLastFour: string;
  items: ReceiptItem[];
  subtotal: number;
  couponCode: string;
  couponSavings: number;
  tax: number;
  total: number;
};

export default function OrderConfirmationPage() {
  const { formatCurrency } = useCurrency();
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    const storedReceipt = window.localStorage.getItem(ORDER_RECEIPT_STORAGE_KEY);
    if (!storedReceipt) return;
    try {
      setReceipt(JSON.parse(storedReceipt) as OrderReceipt);
    } catch {
      setReceipt(null);
    }
  }, []);

  if (!receipt) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:py-24">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full border border-gray-200 text-[#071F2A]"><PackageCheck className="h-7 w-7" /></div>
        <h1 className="text-2xl font-bold uppercase tracking-wide text-[#071F2A]">Order confirmation</h1>
        <p className="mt-3 text-sm text-gray-600">There isn’t a recent receipt on this device.</p>
        <Link href="/products"><Button className="mt-7 h-11 rounded-none bg-[#071F2A] px-8 text-xs font-semibold uppercase tracking-wide text-white">Continue Shopping</Button></Link>
      </main>
    );
  }

  const deliveryLabel = receipt.deliveryMethod === "express" ? "Express Delivery" : receipt.deliveryMethod === "same-day" ? "Same-Day Delivery" : "Standard Delivery";
  const placedAt = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Phnom_Penh" }).format(new Date(receipt.createdAt));

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      <header className="mb-8 border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check className="h-7 w-7" strokeWidth={3} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-emerald-800">Payment complete</p>
            <h1 className="mt-1 text-xl font-bold uppercase tracking-wide text-[#071F2A] sm:text-2xl">Thank you for your order</h1>
            <p className="mt-2 text-sm text-gray-600">A receipt has been prepared for {receipt.email}.</p>
          </div>
        </div>
      </header>

      <section className="border border-gray-200 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-5">
          <div><h2 className="text-lg font-semibold uppercase tracking-wide text-[#071F2A]">Order receipt</h2><p className="mt-1 text-xs text-gray-500">Order {receipt.orderNumber}</p></div>
          <p className="text-right text-xs text-gray-500">{placedAt}</p>
        </div>

        <div className="divide-y divide-gray-200">
          {receipt.items.map((item, index) => (
            <div key={`${item.name}-${index}`} className="flex gap-4 py-4">
              <img src={item.imageUrl} alt={item.name} className="h-20 w-16 shrink-0 border border-gray-200 object-contain" />
              <div className="min-w-0 flex-1"><p className="text-sm font-medium text-[#071F2A]">{item.name}</p><p className="mt-1 text-xs text-gray-500">{item.size} / {item.color} · Qty {item.quantity}</p><p className="mt-2 text-xs text-gray-500">{formatCurrency(item.unitPrice)} each</p></div>
              <p className="shrink-0 text-sm font-semibold text-[#071F2A]">{formatCurrency(item.lineTotal)}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between gap-4"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(receipt.subtotal)}</span></div>
          {receipt.couponSavings > 0 && <div className="flex justify-between gap-4 text-emerald-700"><span>Coupon {receipt.couponCode ? `(${receipt.couponCode})` : "savings"}</span><span>−{formatCurrency(receipt.couponSavings)}</span></div>}
          <div className="flex justify-between gap-4"><span className="text-gray-600">{deliveryLabel}</span><span>{receipt.deliveryCost === 0 ? "Free" : formatCurrency(receipt.deliveryCost)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-600">Tax</span><span>{formatCurrency(receipt.tax)}</span></div>
          <div className="flex justify-between gap-4 border-t border-gray-200 pt-3 text-base font-bold text-[#071F2A]"><span>Total transferred</span><span>{formatCurrency(receipt.total)}</span></div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <section className="border border-gray-200 p-5"><h2 className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Delivery details</h2><p className="mt-3 text-sm font-medium text-[#071F2A]">{receipt.customerName}</p><p className="mt-1 text-sm leading-6 text-gray-600">{receipt.address}<br />{receipt.commune}, {receipt.district}<br />{receipt.province}{receipt.phone ? <><br />{receipt.phone}</> : null}</p></section>
        <section className="border border-gray-200 p-5"><h2 className="text-xs font-semibold uppercase tracking-wide text-[#071F2A]">Payment details</h2><p className="mt-3 text-sm text-gray-600">Transferred from</p><p className="mt-1 text-sm font-semibold text-[#071F2A]">{receipt.paymentBrand} {receipt.paymentLastFour ? `···· ${receipt.paymentLastFour}` : ""}</p><p className="mt-3 text-xs text-gray-500">Payment status: Complete</p></section>
      </div>

      <Link href="/products" className="mt-7 block"><Button className="h-12 w-full rounded-none bg-[#071F2A] text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0d3545]">Continue Shopping</Button></Link>
    </main>
  );
}
