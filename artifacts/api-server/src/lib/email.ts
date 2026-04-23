import { getUncachableResendClient } from "./resend";
import { logger } from "./logger";

interface AgreementEmailData {
  id: string;
  shareToken: string;
  title: string;
  projectDescription: string;
  propertyAddress: string;
  totalAmount: number;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  homeownerName: string;
  homeownerEmail: string;
  contractorName: string;
  contractorEmail: string;
  status: string;
}

function appOrigin(): string {
  const domains = process.env["REPLIT_DOMAINS"];
  if (domains) {
    const first = domains.split(",")[0]?.trim();
    if (first) return `https://${first}`;
  }
  const dev = process.env["REPLIT_DEV_DOMAIN"];
  if (dev) return `https://${dev}`;
  return "http://localhost:80";
}

function fmtMoney(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderAgreementHtml(a: AgreementEmailData): string {
  return `
    <h2 style="margin:0 0 8px 0;">${escapeHtml(a.title)}</h2>
    <p style="color:#555;margin:0 0 16px 0;">Agreement between ${escapeHtml(a.homeownerName)} (homeowner) and ${escapeHtml(a.contractorName)} (contractor).</p>
    <table style="border-collapse:collapse;width:100%;font-size:14px;">
      <tr><td style="padding:6px 0;color:#666;width:160px;">Property</td><td>${escapeHtml(a.propertyAddress)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Project</td><td>${escapeHtml(a.projectDescription)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Total</td><td>${fmtMoney(a.totalAmount)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Start</td><td>${escapeHtml(a.startDate)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">End</td><td>${escapeHtml(a.endDate)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Payment terms</td><td>${escapeHtml(a.paymentTerms)}</td></tr>
    </table>`;
}

export async function sendContractorInvite(a: AgreementEmailData): Promise<void> {
  try {
    const { client, fromEmail } = await getUncachableResendClient();
    const link = `${appOrigin()}/sign/${a.shareToken}`;
    await client.emails.send({
      from: fromEmail,
      to: a.contractorEmail,
      subject: `${a.homeownerName} sent you an agreement to sign: ${a.title}`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;color:#222;">
          <p>Hi ${escapeHtml(a.contractorName)},</p>
          <p>${escapeHtml(a.homeownerName)} created and signed an agreement and is asking you to review and countersign.</p>
          ${renderAgreementHtml(a)}
          <p style="margin:24px 0;">
            <a href="${link}" style="background:#1f2937;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">Review and sign</a>
          </p>
          <p style="color:#666;font-size:12px;">Or paste this link into your browser:<br/>${link}</p>
        </div>`,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send contractor invite email");
  }
}

export async function sendFullySignedCopies(a: AgreementEmailData): Promise<void> {
  try {
    const { client, fromEmail } = await getUncachableResendClient();
    const link = `${appOrigin()}/view/${a.shareToken}`;
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;color:#222;">
        <h3 style="margin:0 0 12px 0;">Agreement fully signed</h3>
        <p>Both parties have signed the agreement below. Keep this email as your copy.</p>
        ${renderAgreementHtml(a)}
        <p style="margin:24px 0;">
          <a href="${link}" style="background:#1f2937;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">View signed agreement</a>
        </p>
      </div>`;

    await Promise.all([
      client.emails.send({
        from: fromEmail,
        to: a.homeownerEmail,
        subject: `Signed copy: ${a.title}`,
        html,
      }),
      client.emails.send({
        from: fromEmail,
        to: a.contractorEmail,
        subject: `Signed copy: ${a.title}`,
        html,
      }),
    ]);
  } catch (err) {
    logger.error({ err }, "Failed to send fully-signed emails");
  }
}
