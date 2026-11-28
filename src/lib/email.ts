const RESEND_API_URL = "https://api.resend.com/emails";
const RESEND_API_KEY = process.env.RESEND_API_KEY ?? "";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "SMM Panel";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
}

async function sendEmail(payload: EmailPayload): Promise<void> {
  if (!RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY not set - skipping email");
    return;
  }
  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${APP_NAME} <noreply@example.com>`,
        to: payload.to, subject: payload.subject, html: payload.html,
      }),
    });
    if (!res.ok) console.error("[email] Resend error:", await res.text());
  } catch (err) { console.error("[email] Failed to send email:", err); }
}

export async function emailAdminNewDeposit(deposit: {
  amount: number; method: string; reference_number: string; user_email: string; deposit_id: string;
}): Promise<void> {
  if (!ADMIN_EMAIL) return;
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `[${APP_NAME}] New Deposit - P${deposit.amount.toLocaleString()}`,
    html: `<h2>New Deposit</h2><p>Customer: ${deposit.user_email}</p><p>Amount: P${deposit.amount}</p><p>Method: ${deposit.method}</p><p>Ref: ${deposit.reference_number}</p><a href="${APP_URL}/admin/payments?status=pending">Review</a>`,
  });
}

export async function emailCustomerDepositVerified(opts: {
  to: string; amount: number; method: string; reference_number: string;
}): Promise<void> {
  await sendEmail({
    to: opts.to,
    subject: `[${APP_NAME}] Deposit Approved - P${opts.amount.toLocaleString()} credited`,
    html: `<h2>Deposit Approved!</h2><p>Amount: P${opts.amount}</p><p>Method: ${opts.method}</p><p>Ref: ${opts.reference_number}</p><a href="${APP_URL}/customer/wallet">View Wallet</a>`,
  });
}

export async function emailCustomerDepositRejected(opts: {
  to: string; amount: number; method: string; reference_number: string; reason: string;
}): Promise<void> {
  await sendEmail({
    to: opts.to,
    subject: `[${APP_NAME}] Deposit Not Approved`,
    html: `<h2>Deposit Not Approved</h2><p>Amount: P${opts.amount}</p><p>Method: ${opts.method}</p><p>Ref: ${opts.reference_number}</p><p>Reason: ${opts.reason}</p><a href="${APP_URL}/customer/wallet">Go to Wallet</a>`,
  });
}
