import { z } from "zod";

/**
 * Free evaluation — shared by the /consultation form (client) and
 * POST /api/consultation (server). Germany-only, master's-only.
 *
 * The first block of option lists below belongs to the earlier, longer form.
 * It is no longer asked, but saved requests still need its labels in the admin.
 */

export const serviceOptions = [
  {
    value: "full_application",
    label: "Full master's application support",
    description: "Shortlist, documents, uni-assist / direct applications, visa",
  },
  {
    value: "shortlisting",
    label: "Programme shortlisting",
    description: "Which German master's programmes fit my profile",
  },
  {
    value: "scholarships",
    label: "Scholarships",
    description: "DAAD and other funding I can realistically win",
  },
  {
    value: "documents",
    label: "SOP, CV & documents",
    description: "Motivation letter, Europass CV, LORs review",
  },
  {
    value: "visa",
    label: "Student visa & blocked account",
    description: "Appointment, Sperrkonto, insurance, interview prep",
  },
  {
    value: "profile_evaluation",
    label: "Profile evaluation only",
    description: "An honest read of my chances before I commit",
  },
] as const;

/** Parwaaz handles master's admissions only; the form never asks. */
export const degreeLevelOptions = [
  { value: "master", label: "Master's", description: "MSc, MA, MBA, MEng, LLM" },
] as const;

export const qualificationOptions = [
  { value: "bs_4year", label: "4-year BS / BSc / BE (16 years of education)" },
  { value: "ba_bsc_2year", label: "2-year BA / BSc (14 years of education)" },
  { value: "ba_bsc_2year_plus_masters", label: "2-year BA / BSc + 2-year MA / MSc" },
  { value: "masters_done", label: "Master's / MPhil already completed" },
  { value: "intermediate", label: "Intermediate / A Levels" },
  { value: "other", label: "Other" },
] as const;

export const degreeStatusOptions = [
  { value: "completed", label: "Completed" },
  { value: "final_year", label: "In final year" },
  { value: "earlier", label: "Still studying (not final year)" },
] as const;

export const gradeSystemOptions = [
  { value: "cgpa4", label: "CGPA / 4.0" },
  { value: "cgpa5", label: "CGPA / 5.0" },
  { value: "percentage", label: "Percentage" },
] as const;

export const backlogOptions = [
  { value: "none", label: "None" },
  { value: "1_2", label: "1–2 courses" },
  { value: "3_plus", label: "3 or more" },
] as const;

export const hecOptions = [
  { value: "done", label: "Attested" },
  { value: "in_progress", label: "In progress" },
  { value: "not_started", label: "Not started" },
  { value: "unsure", label: "Not sure what this is" },
] as const;

export const englishTestOptions = [
  { value: "ielts", label: "IELTS Academic" },
  { value: "toefl", label: "TOEFL iBT" },
  { value: "pte", label: "PTE Academic" },
  { value: "duolingo", label: "Duolingo" },
  { value: "moi", label: "English-medium letter (MOI)" },
  { value: "planned", label: "Planning to take one" },
  { value: "none", label: "None yet" },
] as const;

export const germanLevelOptions = [
  { value: "none", label: "None" },
  { value: "a1", label: "A1" },
  { value: "a2", label: "A2" },
  { value: "b1", label: "B1" },
  { value: "b2", label: "B2" },
  { value: "c1", label: "C1+" },
] as const;

export const gmatGreOptions = [
  { value: "none", label: "Not taken" },
  { value: "planned", label: "Planning to" },
  { value: "gre", label: "GRE taken" },
  { value: "gmat", label: "GMAT taken" },
] as const;

export const workExperienceOptions = [
  { value: "none", label: "None" },
  { value: "lt1", label: "Under 1 year" },
  { value: "1_2", label: "1–2 years" },
  { value: "2_5", label: "2–5 years" },
  { value: "5_plus", label: "5+ years" },
] as const;

export const fieldOptions = [
  { value: "computer_science", label: "Computer Science / IT" },
  { value: "data", label: "Data Science / AI" },
  { value: "engineering", label: "Engineering" },
  { value: "business", label: "Business / Management / MBA" },
  { value: "economics", label: "Economics / Finance" },
  { value: "natural_sciences", label: "Natural sciences" },
  { value: "health", label: "Public health / Health sciences" },
  { value: "social_sciences", label: "Social sciences / Psychology" },
  { value: "arts", label: "Arts / Design / Architecture" },
  { value: "other", label: "Other / not sure" },
] as const;

export const teachingLanguageOptions = [
  { value: "english_only", label: "English-taught only" },
  { value: "german_ok", label: "German-taught is fine too" },
] as const;

export const universityTypeOptions = [
  { value: "public_only", label: "Public universities only" },
  { value: "private_ok", label: "Private is fine too" },
  { value: "unsure", label: "Not sure" },
] as const;

export const fundingOptions = [
  { value: "full", label: "I can fund the blocked account and first year" },
  { value: "partial", label: "I can fund part of it" },
  { value: "scholarship_needed", label: "I need a scholarship to go" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const fundingSourceOptions = [
  { value: "self", label: "Own savings" },
  { value: "family", label: "Family / sponsor" },
  { value: "loan", label: "Education loan" },
  { value: "scholarship", label: "Scholarship" },
] as const;

export const passportOptions = [
  { value: "valid", label: "Valid passport" },
  { value: "applying", label: "Applying / renewing" },
  { value: "none", label: "No passport yet" },
] as const;

export const refusalOptions = [
  { value: "none", label: "Never refused" },
  { value: "germany", label: "Refused for Germany" },
  { value: "schengen", label: "Refused for another Schengen country" },
  { value: "other", label: "Refused for another country" },
] as const;

export const applicationStageOptions = [
  { value: "exploring", label: "Just exploring" },
  { value: "preparing", label: "Preparing documents" },
  { value: "applied", label: "Applied, waiting for results" },
  { value: "admitted", label: "Have an admission letter" },
] as const;

export const contactChannelOptions = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "call", label: "Phone call" },
  { value: "email", label: "Email" },
] as const;

export const contactTimeOptions = [
  { value: "morning", label: "Morning (9–12)" },
  { value: "afternoon", label: "Afternoon (12–5)" },
  { value: "evening", label: "Evening (5–9)" },
  { value: "any", label: "Any time" },
] as const;

export const referralOptions = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "google", label: "Google search" },
  { value: "friend", label: "Friend / family" },
  { value: "other", label: "Other" },
] as const;

/* ---------- Current form ---------- */

export const yesNoOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export const stageOptions = [
  { value: "preparing", label: "Preparing to apply" },
  { value: "started", label: "Started applying" },
  { value: "applied", label: "Already applied" },
] as const;

export const oneOnOneOptions = [
  { value: "yes", label: "Yes, book a 1-1 consultation with Haseeb" },
  { value: "no", label: "No, not right now" },
] as const;

export const readinessOptions = [
  { value: "ready", label: "Yes, I'm ready to get started" },
  { value: "family", label: "I'm interested but need to discuss with my family first" },
  { value: "exploring", label: "I'm just exploring for now" },
] as const;

type Opt = readonly { value: string }[];
const oneOf = <T extends Opt>(opts: T) =>
  z.enum(opts.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]], {
    message: "Please choose an option.",
  });

/** "When do you want to land in Germany?" — the first year follows the next realistic intake. */
export function arrivalOptions(now = new Date()): { value: string; label: string }[] {
  // Winter applications close in July, so from July the next realistic arrival is next year.
  const first = now.getMonth() < 6 ? now.getFullYear() : now.getFullYear() + 1;
  return [
    { value: `by_${first}`, label: `As soon as possible (${first})` },
    { value: `by_${first + 1}`, label: `In ${first + 1}` },
    { value: "later", label: "Later" },
  ];
}

const phoneRe = /^\+?[0-9][0-9\s-]{8,16}$/;
const text = (message: string, max: number) =>
  z.string({ message }).trim().min(1, message).max(max, `Keep this under ${max} characters.`);
const optionalText = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters.`).default("");

const languagesSchema = z.object({
  english: text("Enter your score, or the score you expect.", 120),
  germanKnown: oneOf(yesNoOptions),
  germanDetail: optionalText(160),
});

/** German level is only asked (and then required) after "Yes". */
const needsGermanDetail = (v: { germanKnown?: string; germanDetail?: string }) =>
  v.germanKnown !== "yes" || Boolean(v.germanDetail);
const germanDetailIssue = { path: ["germanDetail"], message: "Enter your German level, e.g. A2." };

const fieldsets = {
  goal: z.object({
    studyField: oneOf(fieldOptions),
    intake: z
      .string({ message: "Please choose an option." })
      .regex(/^(by_20\d{2}|later)$/, "Please choose an option."),
  }),
  degree: z.object({
    degreeCompleted: oneOf(yesNoOptions),
    expectedResult: optionalText(160),
    grade: text("Enter your percentage or CGPA.", 60).regex(/\d/, "Enter a number, e.g. 3.12 or 72%."),
    degreeTitle: text("Enter your degree, e.g. BS Computer Science (4 year).", 160),
  }),
  languages: languagesSchema,
  help: z.object({
    stage: oneOf(stageOptions),
    helpWith: text("Tell us what you need help with.", 1500),
  }),
  ready: z.object({
    readiness: oneOf(readinessOptions),
    oneOnOne: oneOf(oneOnOneOptions),
  }),
  about: z.object({
    fullName: text("Enter your name.", 120),
    email: z.string({ message: "Enter your email." }).trim().email("Enter a valid email address."),
  }),
  reach: z.object({
    phone: z
      .string({ message: "Enter your WhatsApp number." })
      .trim()
      .regex(phoneRe, "Enter a valid WhatsApp number, e.g. +92 300 1234567."),
    city: text("Enter your city and country, e.g. Karachi, Pakistan.", 120),
  }),
} as const;

export const stepSchemas = {
  ...fieldsets,
  languages: languagesSchema.refine(needsGermanDetail, germanDetailIssue),
} as const;

export const consultationSchema = z
  .object({ degreeLevel: z.literal("master").default("master") })
  .extend(fieldsets.goal.shape)
  .extend(fieldsets.degree.shape)
  .extend(fieldsets.languages.shape)
  .extend(fieldsets.help.shape)
  .extend(fieldsets.ready.shape)
  .extend(fieldsets.about.shape)
  .extend(fieldsets.reach.shape)
  .refine(needsGermanDetail, germanDetailIssue)
  // Drop follow-up answers that no longer apply (typed, then the parent answer changed).
  .transform((v) => ({
    ...v,
    expectedResult: v.degreeCompleted === "no" ? v.expectedResult : "",
    germanDetail: v.germanKnown === "yes" ? v.germanDetail : "",
  }));

export type ConsultationInput = z.infer<typeof consultationSchema>;

/** Answers saved by the earlier form. Read-only: nothing writes this shape any more. */
export type LegacyConsultationAnswers = {
  services: string[];
  degreeLevel: string;
  intake: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  birthYear: number | null;
  qualification: string;
  degreeTitle: string;
  university: string;
  degreeStatus: string;
  graduationYear: number;
  gradeSystem: string;
  gradeValue: number;
  backlogs: string;
  hecAttestation: string;
  englishTest: string;
  englishScore: number | null;
  germanLevel: string;
  gmatGre: string;
  gmatGreScore: number | null;
  workExperience: string;
  workRole: string;
  fields: string[];
  targetProgrammes: string;
  teachingLanguage: string;
  universityType: string;
  funding: string;
  fundingSources: string[];
  passport: string;
  visaRefusal: string;
  applicationStage: string;
  contactChannel: string;
  contactTime: string;
  referral: string;
  notes: string;
  consent: boolean;
};

export type ConsultationAnswers = ConsultationInput | LegacyConsultationAnswers;

export function isLegacyAnswers(a: ConsultationAnswers): a is LegacyConsultationAnswers {
  return !("studyField" in a);
}

export function labelOf(opts: readonly { value: string; label: string }[], value: string | null | undefined) {
  if (!value) return "—";
  return opts.find((o) => o.value === value)?.label ?? value;
}
