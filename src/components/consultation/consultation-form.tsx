"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CaretDown, GraduationCap } from "@phosphor-icons/react";
import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { useEligibilityHydrated, useEligibilityStore } from "@/lib/eligibility";
import { whatsappLink } from "@/lib/site";
import {
  arrivalOptions,
  englishTestOptions,
  fieldOptions,
  germanLevelOptions,
  labelOf,
  oneOnOneOptions,
  readinessOptions,
  stageOptions,
  stepSchemas,
  yesNoOptions,
  type ConsultationInput,
} from "@/lib/consultation/schema";
import {
  cityOptions,
  degreeGroups,
  englishGroups,
  germanGroups,
  MOI_OPTION,
  resultMonths,
} from "@/lib/consultation/lists";

type Draft = Partial<ConsultationInput>;
type StepKey = keyof typeof stepSchemas;

const DRAFT_KEY = "parwaz-evaluation-draft";

const STEPS: readonly { key: StepKey; label: string }[] = [
  { key: "goal", label: "Your goal" },
  { key: "degree", label: "Your education" },
  { key: "languages", label: "Languages" },
  { key: "help", label: "Your application" },
  { key: "ready", label: "Getting started" },
  { key: "about", label: "About you" },
  { key: "reach", label: "How to reach you" },
];

// Enter-only step transitions: a keyed remount slides in from the direction of travel.
// (No exit animation — "wait" mode can leave the form blank if an exit stalls.)
const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  center: { opacity: 1, x: 0 },
};

export function ConsultationForm({
  initialName,
  initialEmail,
}: {
  initialName?: string | null;
  initialEmail?: string | null;
}) {
  const arrivals = useMemo(() => arrivalOptions(), []);
  const months = useMemo(() => resultMonths(), []);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [draft, setDraft] = useState<Draft>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();

  const check = useEligibilityStore();
  const checkHydrated = useEligibilityHydrated();

  // Load saved draft once, then fill gaps from the eligibility check + session.
  useEffect(() => {
    if (!checkHydrated || loaded) return;
    let saved: Draft = {};
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) saved = JSON.parse(raw) as Draft;
    } catch {
      /* private mode etc. */
    }
    const base: Draft = {
      fullName: initialName ?? undefined,
      email: initialEmail ?? undefined,
    };
    if (check.goal !== "ausbildung") {
      base.studyField = fieldOptions.find((o) => o.value === check.field)?.value;
      if (check.gradeValue != null) {
        base.grade = check.gradeSystem === "percentage" ? `${check.gradeValue}%` : String(check.gradeValue);
      }
      if (check.englishTest && check.englishTest !== "none" && check.englishScore != null) {
        base.english =
          check.englishTest === "ielts"
            ? `IELTS ${check.englishScore.toFixed(1)}`
            : `${labelOf(englishTestOptions, check.englishTest)} ${check.englishScore}`;
      }
      if (check.germanLevel) {
        base.germanKnown = check.germanLevel === "none" ? "no" : "yes";
        if (check.germanLevel !== "none") {
          base.germanDetail = labelOf(germanLevelOptions, check.germanLevel);
        }
      }
    }
    // A draft from an earlier season may hold a year that is no longer offered.
    if (saved.intake && !arrivals.some((o) => o.value === saved.intake)) delete saved.intake;
    const filled = Object.fromEntries(Object.entries(saved).filter(([, v]) => v != null && v !== ""));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from browser storage
    setDraft({ ...base, ...filled });
    setLoaded(true);
  }, [arrivals, checkHydrated, loaded, check, initialEmail, initialName]);

  useEffect(() => {
    if (!loaded || reference) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* ignore */
    }
  }, [draft, loaded, reference]);

  const set = <K extends keyof ConsultationInput>(key: K, value: ConsultationInput[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const goTo = (next: number) => {
    setDirection(next >= step ? 1 : -1);
    setStep(next);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  };

  const validateStep = (key: StepKey): boolean => {
    const result = stepSchemas[key].safeParse(draft);
    const errs: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const path = String(issue.path[0] ?? "");
        if (path && !errs[path]) errs[path] = issue.message;
      }
    }
    setErrors(errs);
    if (result.success) return true;
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("[data-field-error]")?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    });
    return false;
  };

  const submit = async () => {
    for (let i = 0; i < STEPS.length; i++) {
      if (!validateStep(STEPS[i].key)) {
        if (i !== step) goTo(i);
        return;
      }
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, website: honeypot }),
      });
      const data = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok || !data.reference) {
        setSubmitError(data.error ?? "We could not save your request. Please try again.");
        return;
      }
      setReference(data.reference);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    } catch {
      setSubmitError("Network error. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (reference) {
    return <SuccessView name={draft.fullName ?? ""} />;
  }

  const current = STEPS[step];
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  const textField = (
    key: "grade" | "fullName" | "email" | "phone",
    label: string,
    input: Omit<React.ComponentProps<"input">, "value" | "onChange"> = {}
  ) => {
    return (
      <Field id={`e-${key}`} label={label} required error={errors[key]}>
        <Input
          {...input}
          id={`e-${key}`}
          value={draft[key] ?? ""}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={errors[key] ? `e-${key}-error` : undefined}
          onChange={(e) => set(key, e.target.value)}
          className="h-12 rounded-xl bg-white px-4 dark:bg-white transition-[border-color,box-shadow] hover:border-ink/30 focus-visible:border-ink/40 focus-visible:ring-primary/40"
        />
      </Field>
    );
  };

  /** Pick from the list, or type an answer that isn't in it. */
  const dropdown = (
    key: "expectedResult" | "grade" | "degreeTitle" | "english" | "germanDetail" | "city",
    label: string,
    props: Pick<React.ComponentProps<typeof Combobox>, "options" | "groups" | "placeholder" | "searchPlaceholder"> & {
      optional?: boolean;
    }
  ) => {
    const { optional, ...list } = props;
    return (
      <Field id={`e-${key}`} label={label} required={!optional} error={errors[key]}>
        <Combobox
          {...list}
          id={`e-${key}`}
          allowCustom
          value={draft[key]}
          invalid={Boolean(errors[key])}
          onChange={(v) => set(key, v)}
          className="rounded-xl"
        />
      </Field>
    );
  };

  const textArea = (key: "helpWith", label: string, placeholder: string, optional = false) => (
    <Field id={`e-${key}`} label={label} required={!optional} error={errors[key]}>
      <textarea
        id={`e-${key}`}
        rows={5}
        maxLength={1500}
        value={draft[key] ?? ""}
        placeholder={placeholder}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `e-${key}-error` : undefined}
        onChange={(e) => set(key, e.target.value)}
        className="w-full rounded-xl border border-input bg-white px-4 py-3 text-base shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground hover:border-ink/30 focus-visible:border-ink/40 focus-visible:ring-[3px] focus-visible:ring-primary/40 aria-invalid:border-destructive md:text-sm"
      />
    </Field>
  );

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-[640px] px-4 pb-32 pt-10 md:pb-24 md:pt-16">
      <div
        role="progressbar"
        aria-label="Evaluation progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        aria-valuetext={`Step ${step + 1} of ${STEPS.length}`}
        className="flex gap-1.5 sm:gap-2.5"
      >
        {STEPS.map((s, i) => (
          <span key={s.key} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
            <motion.span
              className="block h-full origin-left rounded-full bg-ink"
              initial={false}
              animate={{ scaleX: i <= step ? 1 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
        ))}
      </div>

      {!loaded ? (
        <p className="mt-12 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <form
          noValidate
          className="mt-10 md:mt-14"
          onSubmit={(e) => {
            e.preventDefault();
            if (submitting) return;
            if (isLast) void submit();
            else if (validateStep(current.key)) goTo(step + 1);
          }}
        >
          {/* Honeypot */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </label>
          </div>

          <motion.div
            key={current.key}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            <div className={isFirst ? undefined : "sr-only"}>
              <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold tracking-[-0.03em] outline-none md:text-3xl">
                {isFirst ? "Get your free Master's evaluation" : `${current.label}, step ${step + 1} of ${STEPS.length}`}
              </h1>
              {isFirst ? (
                <p className="mt-2 text-muted-foreground">
                  Please fill this short form. We will WhatsApp you within 2 business days.
                </p>
              ) : null}
            </div>

            {current.key === "goal" ? (
              <>
                <Choices name="studyField" label="What do you want to study in your Master's?" options={fieldOptions} value={draft.studyField} error={errors.studyField} onChange={(v) => set("studyField", v)} columns />
                <Choices name="intake" label="When do you want to land in Germany?" options={arrivals} value={draft.intake} error={errors.intake} onChange={(v) => set("intake", v)} />
              </>
            ) : null}

            {current.key === "degree" ? (
              <>
                <Choices name="degreeCompleted" label="Have you already completed your degree?" options={yesNoOptions} value={draft.degreeCompleted} error={errors.degreeCompleted} onChange={(v) => set("degreeCompleted", v)} />
                {draft.degreeCompleted === "no"
                  ? dropdown("expectedResult", "When do you expect your result?", { optional: true, options: months, placeholder: "Choose a month or type it", searchPlaceholder: "Type a month, e.g. June 2027" })
                  : null}
                {textField("grade", "What's your percentage or CGPA?", { inputMode: "decimal", placeholder: "e.g. 3.12 or 72%" })}
                {dropdown("degreeTitle", "What's your degree name?", { groups: degreeGroups, placeholder: "Choose or type your degree", searchPlaceholder: "Search degrees, e.g. software" })}
              </>
            ) : null}

            {current.key === "languages" ? (
              <>
                {dropdown("english", "What's your English test score (or are you applying without IELTS)?", { groups: englishGroups, placeholder: "IELTS, PTE, TOEFL, Duolingo, MOI…", searchPlaceholder: "Search, or type e.g. Duolingo 115" })}
                {draft.english === MOI_OPTION ? (
                  <p className="rounded-xl bg-muted px-4 py-3 text-sm">
                    An MOI (Medium of Instruction) letter from your university says your degree was taught in English.
                    Some German universities accept it instead of IELTS. We will check which ones fit you.
                  </p>
                ) : null}
                <Choices name="germanKnown" label="Do you have any German language proficiency?" options={yesNoOptions} value={draft.germanKnown} error={errors.germanKnown} onChange={(v) => set("germanKnown", v)} />
                {draft.germanKnown === "yes"
                  ? dropdown("germanDetail", "What's your German level and certificate?", { groups: germanGroups, placeholder: "Goethe, telc, ÖSD, TestDaF…", searchPlaceholder: "Search, e.g. Goethe B1" })
                  : null}
              </>
            ) : null}

            {current.key === "help" ? (
              <>
                <Choices name="stage" label="What stage of the application process are you at?" options={stageOptions} value={draft.stage} error={errors.stage} onChange={(v) => set("stage", v)} />
                {textArea("helpWith", "What do you need help with?", "Example: I want your team to handle my whole case.")}
              </>
            ) : null}

            {current.key === "ready" ? (
              <>
                <p className="rounded-xl bg-muted px-4 py-3 text-sm">
                  Your evaluation is free. Any paid package and its fee are confirmed with you before work starts.
                </p>
                <Choices name="readiness" label="Are you ready to proceed?" options={readinessOptions} value={draft.readiness} error={errors.readiness} onChange={(v) => set("readiness", v)} />
                <Field id="e-oneOnOne" label="Would you like a 1-1 consultation with Haseeb?" required error={errors.oneOnOne}>
                  <div className="relative">
                    <select
                      id="e-oneOnOne"
                      value={draft.oneOnOne ?? ""}
                      aria-invalid={errors.oneOnOne ? true : undefined}
                      onChange={(e) => set("oneOnOne", e.target.value as ConsultationInput["oneOnOne"])}
                      className="h-12 w-full appearance-none rounded-xl border border-input bg-white pl-4 pr-11 text-base shadow-xs outline-none transition-[border-color,box-shadow] hover:border-ink/30 focus-visible:border-ink/40 focus-visible:ring-[3px] focus-visible:ring-primary/40 aria-invalid:border-destructive md:text-sm"
                    >
                      <option value="">Choose one</option>
                      {oneOnOneOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <CaretDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </Field>
</>
            ) : null}

            {current.key === "about" ? (
              <>
                {textField("fullName", "What's your name?", { autoComplete: "name" })}
                {textField("email", "What's your email?", { type: "email", autoComplete: "email" })}
              </>
            ) : null}

            {current.key === "reach" ? (
              <>
                {textField("phone", "What's your WhatsApp number?", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "+92 300 1234567" })}
                {dropdown("city", "What's your current city and country?", { options: cityOptions, placeholder: "Choose or type your city", searchPlaceholder: "Search, or type e.g. Dubai, UAE" })}
              </>
            ) : null}
            {current.key === "reach" ? (
              <p className="text-sm text-muted-foreground">
                By sending this form you agree that Parwaaz may contact you about it on WhatsApp, phone or email. See our{" "}
                <Link href="/privacy" className="font-medium text-forest underline underline-offset-4">privacy policy</Link>.
              </p>
            ) : null}

            {submitError ? (
              <p role="alert" className="rounded-xl bg-error-soft p-3 text-sm text-destructive">{submitError}</p>
            ) : null}
          </motion.div>

          <div className="mt-10 flex flex-col items-center gap-3">
            <Button type="submit" size="lg" className="group min-w-48" disabled={submitting}>
              {isLast ? (submitting ? "Sending…" : "Send my request") : isFirst ? "Get started" : "Continue"}
              {submitting ? (
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
              ) : (
                <ArrowRight aria-hidden weight="bold" className="transition-transform duration-200 group-hover:translate-x-0.5" />
              )}
            </Button>
            {isFirst ? null : (
              <Button type="button" variant="ghost" size="sm" disabled={submitting} onClick={() => goTo(step - 1)}>
                <ArrowLeft aria-hidden className="size-4" /> Back
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

function RequiredMark() {
  return <span aria-hidden className="text-destructive"> *</span>;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role="alert" className="text-sm text-destructive">{message}</p>;
}

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2.5" data-field-error={error ? "" : undefined}>
      <label htmlFor={id} className="block font-bold">
        {label}
        {required ? <RequiredMark /> : <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/** Full-width stacked answers with a letter badge; native radios keep arrow keys working. */
function Choices<V extends string>({
  name,
  label,
  options,
  value,
  error,
  onChange,
  columns,
}: {
  name: string;
  label: string;
  options: readonly { value: V; label: string }[];
  value: V | undefined;
  error?: string;
  onChange: (v: V) => void;
  /** Two columns from `sm` up, for long lists. */
  columns?: boolean;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined} data-field-error={error ? "" : undefined}>
      <legend className="font-bold">
        {label}
        <RequiredMark />
      </legend>
      <div className={cn("mt-2.5 grid gap-2.5", columns && "sm:grid-cols-2")}>
        {options.map((o, i) => {
          const selected = value === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border bg-white px-3 py-2.5 shadow-xs transition-[border-color,background-color,box-shadow] duration-200 hover:border-ink/30",
                "has-focus-visible:ring-[3px] has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
                selected && "border-ink bg-primary/15 shadow-[inset_0_0_0_1px_var(--ink)] hover:border-ink"
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold transition-colors duration-200",
                  selected ? "bg-primary text-ink" : "bg-ink text-white"
                )}
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span className={cn("text-[15px]", selected && "font-semibold")}>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error ? <div className="mt-2.5"><FieldError id={`${name}-error`} message={error} /></div> : null}
    </fieldset>
  );
}

export function SuccessView({ name }: { name: string }) {
  const first = name.split(" ")[0] || "there";
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
      <section aria-labelledby="evaluation-success-title" className="relative overflow-hidden rounded-3xl border border-[#c2c7bc] bg-white p-6 text-center shadow-card sm:p-10 md:p-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-primary/20 blur-3xl" />
      <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-primary">
        <Check weight="bold" className="size-8 text-ink" />
      </span>
      <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.14em] text-forest">Evaluation submitted</p>
      <h1 id="evaluation-success-title" className="relative mt-3 text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">Thank you, {first}!</h1>
      <p className="relative mx-auto mt-4 max-w-lg leading-relaxed text-muted-foreground">
        Thank you for evaluating your profile. Thank you for submitting the profile evaluation application. We will reach out to you within 2 business days.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {whatsappLink(`Hi! I just requested a free evaluation on Parwaaz.`) ? (
          <Button asChild size="lg" variant="whatsapp">
            <a
              href={whatsappLink(`Hi! I just requested a free evaluation on Parwaaz.`)!}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="size-[18px]" /> Message us now
            </a>
          </Button>
        ) : null}
        <Button asChild size="lg">
          <Link href="/scholarships"><GraduationCap aria-hidden="true" className="size-5" />Find scholarships</Link>
        </Button>
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        While you wait: run the{" "}
        <Link href="/check" className="font-medium text-forest hover:underline">eligibility check</Link> and explore scholarships that interest you.
      </p>
      </section>
    </div>
  );
}
