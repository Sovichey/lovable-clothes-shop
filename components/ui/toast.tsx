"use client";

import type React from "react";

import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Toast {
  id: string;
  title?: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };

    setToasts((prev) => [...prev, newToast]);

  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed left-3 right-3 top-3 z-[100] space-y-2 sm:left-auto sm:right-4 sm:top-4 sm:w-[min(24rem,calc(100vw-2rem))]">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
      ))}
    </div>
  );
}

function ToastItem({ toast, removeToast }: { toast: Toast; removeToast: (id: string) => void }) {
  const touchStartY = useRef<number | null>(null);
  const [isDismissing, setIsDismissing] = useState(false);

  const dismiss = useCallback(() => {
    if (isDismissing) return;
    setIsDismissing(true);
    window.setTimeout(() => removeToast(toast.id), 180);
  }, [isDismissing, removeToast, toast.id]);

  useEffect(() => {
    const timeout = window.setTimeout(dismiss, toast.duration || 5000);
    return () => window.clearTimeout(timeout);
  }, [dismiss, toast.duration]);

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
      onTouchStart={(event) => { touchStartY.current = event.touches[0]?.clientY ?? null; }}
      onTouchEnd={(event) => {
        if (touchStartY.current === null) return;
        if (touchStartY.current - event.changedTouches[0].clientY > 40) dismiss();
        touchStartY.current = null;
      }}
      style={{
        opacity: isDismissing ? 0 : 1,
        transform: isDismissing ? "translateY(-18px)" : undefined,
        transition: isDismissing ? "opacity 180ms ease, transform 180ms ease" : undefined,
      }}
      className={`toast-alert-enter w-full rounded-none border border-gray-200 bg-white p-4 text-[#071F2A] shadow-xl ${toast.type === "error" ? "border-l-4 border-l-red-500" : "border-l-4 border-l-[#071F2A]"}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {toast.title && <h4 className="mb-1 font-medium">{toast.title}</h4>}
          <p className="text-sm">{toast.message}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Dismiss notification" className="ml-2 h-6 w-6" onClick={dismiss}>
          <X className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
