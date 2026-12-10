"use client";

import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { enquiryCartReducer, type EnquiryCartAction, type EnquiryCartItem } from "@/lib/enquiry-cart";

const EnquiryContext = createContext<{ items: EnquiryCartItem[]; dispatch: Dispatch<EnquiryCartAction> } | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(enquiryCartReducer, []);
  return <EnquiryContext.Provider value={{ items, dispatch }}>{children}</EnquiryContext.Provider>;
}

export function useEnquiry() {
  const context = useContext(EnquiryContext);
  if (!context) throw new Error("Enquiry components require EnquiryProvider.");
  return context;
}
