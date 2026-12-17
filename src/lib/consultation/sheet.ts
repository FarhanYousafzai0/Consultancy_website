import type { ConsultationRecord } from "@/lib/db/consultations";
import { isLegacyAnswers, labelOf, fieldOptions, readinessOptions, stageOptions } from "./schema";
import { intakeLabel } from "./summary";

/**
 * Copies a saved request to the team's Google Sheet through the Apps Script web
 * app in scripts/google-sheet-webhook.gs. MongoDB stays the source of truth.
 * The URL is the only credential, so keep it server-side.
 */

/** Column heading → value, in sheet order. The script writes the headings on first use. */
export function sheetRow(record: ConsultationRecord): [string, string][] {
  const a = record.answers;
  if (isLegacyAnswers(a)) throw new Error("Only current evaluation answers go to the sheet");
  return [
    [
      "Submitted (Pakistan time)",
      new Date(record.createdAt).toLocaleString("en-GB", {
        timeZone: "Asia/Karachi",
        dateStyle: "medium",
        timeStyle: "short",
      }),
    ],
    ["Reference", record.reference],
    ["Name", a.fullName],
    ["WhatsApp", a.phone],
    ["Email", a.email],
    ["City and country", a.city],
    ["Wants to study", labelOf(fieldOptions, a.studyField)],
    ["Land in Germany", intakeLabel(a.intake)],
    ["Degree name", a.degreeTitle],
    ["Degree completed", a.degreeCompleted === "yes" ? "Yes" : "No"],
    ["Expected result", a.expectedResult],
    ["Percentage / CGPA", a.grade],
    ["English score", a.english],
    ["German", a.germanKnown === "yes" ? a.germanDetail : "None"],
    ["Application stage", labelOf(stageOptions, a.stage)],
    ["Needs help with", a.helpWith],
    ["Ready to proceed", labelOf(readinessOptions, a.readiness)],
    ["Wants 1-1 consultation with Haseeb", a.oneOnOne === "yes" ? "Yes" : "No"],
  ];
}

/** Throws when the row could not be written, so the caller can log it. */
export async function appendToSheet(record: ConsultationRecord) {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!url) {
    console.info(`[consultation] ${record.reference} not copied (no GOOGLE_SHEETS_WEBHOOK_URL)`);
    return;
  }
  const row = sheetRow(record);
  const body = JSON.stringify({
    reference: record.reference,
    headers: row.map(([heading]) => heading),
    values: row.map(([, value]) => value),
  });

  let lastError: unknown;
  // The script ignores a reference it already has, so a retry never adds a second row.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(20_000),
      });
      const text = await res.text();
      // Apps Script answers errors with an HTML page and often status 200.
      const data = (text.startsWith("{") ? JSON.parse(text) : {}) as { ok?: boolean; error?: string };
      if (data.ok) return;
      throw new Error(data.error ?? `Unexpected response (HTTP ${res.status})`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}
