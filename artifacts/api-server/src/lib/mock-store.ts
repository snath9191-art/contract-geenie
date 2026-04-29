import { randomBytes, randomUUID } from "node:crypto";
import type { AgreementRow } from "@workspace/db";

const store: AgreementRow[] = [];

interface CreateInput {
  title: string;
  projectDescription: string;
  propertyAddress: string;
  totalAmount: number;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  homeownerName: string;
  homeownerEmail: string;
  homeownerSignature: string;
  contractorName: string;
  contractorEmail: string;
}

export function listAgreements(): AgreementRow[] {
  return [...store].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

export function getAgreementStats() {
  const total = store.length;
  const pending = store.filter((a) => a.status === "pending_contractor").length;
  const signed = store.filter((a) => a.status === "fully_signed").length;
  const totalValue = store.reduce((sum, a) => sum + Number(a.totalAmount), 0);
  const signedValue = store
    .filter((a) => a.status === "fully_signed")
    .reduce((sum, a) => sum + Number(a.totalAmount), 0);
  return { total, pending, signed, totalValue, signedValue };
}

export function createAgreement(input: CreateInput): AgreementRow {
  const row: AgreementRow = {
    id: randomUUID(),
    shareToken: randomBytes(16).toString("hex"),
    title: input.title,
    projectDescription: input.projectDescription,
    propertyAddress: input.propertyAddress,
    totalAmount: input.totalAmount.toFixed(2),
    startDate: input.startDate,
    endDate: input.endDate,
    paymentTerms: input.paymentTerms,
    homeownerName: input.homeownerName,
    homeownerEmail: input.homeownerEmail,
    homeownerSignature: input.homeownerSignature,
    homeownerSignedAt: new Date(),
    contractorName: input.contractorName,
    contractorEmail: input.contractorEmail,
    contractorSignature: null,
    contractorSignedAt: null,
    status: "pending_contractor",
    createdAt: new Date(),
  };
  store.push(row);
  return row;
}

export function getAgreementByToken(shareToken: string): AgreementRow | null {
  return store.find((a) => a.shareToken === shareToken) ?? null;
}

export function signAgreement(
  shareToken: string,
  contractorSignature: string,
): AgreementRow | null {
  const row = store.find((a) => a.shareToken === shareToken);
  if (!row) return null;
  row.contractorSignature = contractorSignature;
  row.contractorSignedAt = new Date();
  row.status = "fully_signed";
  return row;
}
