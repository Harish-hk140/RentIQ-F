import type { Payment, Property, Tenant } from "@/lib/types";
import { fmtDate, fmtMonth, inr } from "@/lib/format";

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadReceipt(p: Payment, t?: Tenant, prop?: Property) {
  const lines = [
    "RentIQ — Rent Payment Receipt (Demo)",
    "====================================",
    `Transaction ID : ${p.txnId}`,
    `Rent month     : ${fmtMonth(p.month)}`,
    `Tenant         : ${t?.name ?? "—"}`,
    `Property       : ${prop?.title ?? "—"}`,
    `Address        : ${prop ? `${prop.address}, ${prop.city}` : "—"}`,
    `Amount due     : ${inr(p.amount)}`,
    `Amount paid    : ${inr(p.paidAmount)}`,
    `Payment date   : ${fmtDate(p.paidDate)}`,
    `Method         : ${p.method ?? "—"}`,
    `Status         : ${p.status}`,
    "",
    "This is a demonstration receipt. No real money was transferred.",
  ];
  downloadText(`RentIQ-Receipt-${p.txnId}.txt`, lines.join("\n"));
}
