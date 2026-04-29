import { Router, type IRouter } from "express";
import { randomBytes } from "node:crypto";
import { db, agreementsTable, isMockDb, type AgreementRow } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  CreateAgreementBody,
  SignAgreementBody,
  GetAgreementByTokenParams,
  SignAgreementParams,
} from "@workspace/api-zod";
import { sendContractorInvite, sendFullySignedCopies } from "../lib/email";
import * as mockStore from "../lib/mock-store";

const router: IRouter = Router();

function rowToAgreement(r: AgreementRow) {
  return {
    id: r.id,
    shareToken: r.shareToken,
    title: r.title,
    projectDescription: r.projectDescription,
    propertyAddress: r.propertyAddress,
    totalAmount: Number(r.totalAmount),
    startDate: r.startDate,
    endDate: r.endDate,
    paymentTerms: r.paymentTerms,
    homeownerName: r.homeownerName,
    homeownerEmail: r.homeownerEmail,
    homeownerSignature: r.homeownerSignature,
    homeownerSignedAt: r.homeownerSignedAt.toISOString(),
    contractorName: r.contractorName,
    contractorEmail: r.contractorEmail,
    contractorSignature: r.contractorSignature ?? null,
    contractorSignedAt: r.contractorSignedAt ? r.contractorSignedAt.toISOString() : null,
    status: r.status as "pending_contractor" | "fully_signed",
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/agreements", async (_req, res) => {
  const rows = isMockDb
    ? mockStore.listAgreements().slice(0, 50)
    : await db
        .select()
        .from(agreementsTable)
        .orderBy(desc(agreementsTable.createdAt))
        .limit(50);
  res.json(
    rows.map((r) => ({
      id: r.id,
      shareToken: r.shareToken,
      title: r.title,
      homeownerName: r.homeownerName,
      contractorName: r.contractorName,
      totalAmount: Number(r.totalAmount),
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

router.get("/agreements/stats", async (_req, res) => {
  if (isMockDb) {
    res.json(mockStore.getAgreementStats());
    return;
  }
  const result = await db
    .select({
      total: sql<number>`count(*)::int`,
      pending: sql<number>`count(*) filter (where ${agreementsTable.status} = 'pending_contractor')::int`,
      signed: sql<number>`count(*) filter (where ${agreementsTable.status} = 'fully_signed')::int`,
      totalValue: sql<string>`coalesce(sum(${agreementsTable.totalAmount}), 0)`,
      signedValue: sql<string>`coalesce(sum(${agreementsTable.totalAmount}) filter (where ${agreementsTable.status} = 'fully_signed'), 0)`,
    })
    .from(agreementsTable);
  const row = result[0]!;
  res.json({
    total: row.total,
    pending: row.pending,
    signed: row.signed,
    totalValue: Number(row.totalValue),
    signedValue: Number(row.signedValue),
  });
});

router.post("/agreements", async (req, res) => {
  const body = CreateAgreementBody.parse(req.body);

  let row: AgreementRow | undefined;
  if (isMockDb) {
    row = mockStore.createAgreement(body);
  } else {
    const shareToken = randomBytes(16).toString("hex");
    const inserted = await db
      .insert(agreementsTable)
      .values({
        shareToken,
        title: body.title,
        projectDescription: body.projectDescription,
        propertyAddress: body.propertyAddress,
        totalAmount: body.totalAmount.toFixed(2),
        startDate: body.startDate,
        endDate: body.endDate,
        paymentTerms: body.paymentTerms,
        homeownerName: body.homeownerName,
        homeownerEmail: body.homeownerEmail,
        homeownerSignature: body.homeownerSignature,
        contractorName: body.contractorName,
        contractorEmail: body.contractorEmail,
        status: "pending_contractor",
      })
      .returning();
    row = inserted[0];
  }

  if (!row) {
    res.status(500).json({ message: "Failed to create agreement" });
    return;
  }
  const agreement = rowToAgreement(row);
  void sendContractorInvite(agreement);
  res.status(201).json(agreement);
});

router.get("/agreements/:shareToken", async (req, res) => {
  const { shareToken } = GetAgreementByTokenParams.parse(req.params);
  let row: AgreementRow | null | undefined;
  if (isMockDb) {
    row = mockStore.getAgreementByToken(shareToken);
  } else {
    const result = await db
      .select()
      .from(agreementsTable)
      .where(eq(agreementsTable.shareToken, shareToken))
      .limit(1);
    row = result[0];
  }
  if (!row) {
    res.status(404).json({ message: "Agreement not found" });
    return;
  }
  res.json(rowToAgreement(row));
});

router.post("/agreements/:shareToken/sign", async (req, res) => {
  const { shareToken } = SignAgreementParams.parse(req.params);
  const body = SignAgreementBody.parse(req.body);

  let row: AgreementRow | null | undefined;
  if (isMockDb) {
    row = mockStore.signAgreement(shareToken, body.contractorSignature);
  } else {
    const result = await db
      .update(agreementsTable)
      .set({
        contractorSignature: body.contractorSignature,
        contractorSignedAt: new Date(),
        status: "fully_signed",
      })
      .where(eq(agreementsTable.shareToken, shareToken))
      .returning();
    row = result[0];
  }

  if (!row) {
    res.status(404).json({ message: "Agreement not found" });
    return;
  }
  const agreement = rowToAgreement(row);
  void sendFullySignedCopies(agreement);
  res.json(agreement);
});

export default router;
