import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  arrivalOptions,
  consultationSchema,
  stepSchemas,
  type LegacyConsultationAnswers,
} from "./schema";
import { cityOptions, degreeGroups, englishGroups, germanGroups, MOI_OPTION, resultMonths } from "./lists";
import { sheetRow } from "./sheet";
import { intakeLabel, summarySections } from "./summary";

const valid = {
  studyField: "data",
  intake: "by_2027",
  degreeCompleted: "yes",
  grade: "3.12",
  degreeTitle: "BS Computer Science (4 year)",
  english: "expected 6.5",
  germanKnown: "no",
  stage: "preparing",
  helpWith: "I want your team to handle my whole case.",
  readiness: "ready",
  oneOnOne: "no",
  fullName: "Test Student",
  email: "test.student@example.test",
  phone: "+92 300 0000000",
  city: "Karachi, Pakistan",
};

describe("evaluation schema", () => {
  it("accepts a complete request and always saves it as a master's", () => {
    const parsed = consultationSchema.parse(valid);
    assert.equal(parsed.degreeLevel, "master");
    assert.equal(parsed.expectedResult, "");
    assert.equal(consultationSchema.safeParse({ ...valid, degreeLevel: "bachelor" }).success, false);
  });

  it("requires every field except the follow-ups", () => {
    for (const key of Object.keys(valid)) {
      const rest: Record<string, unknown> = { ...valid };
      delete rest[key];
      assert.equal(consultationSchema.safeParse(rest).success, false, `${key} should be required`);
    }
  });

  it("asks for a German level only after yes", () => {
    const yes = { ...valid, germanKnown: "yes" };
    const r = consultationSchema.safeParse(yes);
    assert.equal(r.success, false);
    assert.deepEqual(r.error?.issues[0]?.path, ["germanDetail"]);
    assert.equal(stepSchemas.languages.safeParse(yes).success, false);
    assert.equal(consultationSchema.parse({ ...yes, germanDetail: "A2, Goethe" }).germanDetail, "A2, Goethe");
  });

  it("drops follow-up answers that no longer apply", () => {
    const parsed = consultationSchema.parse({ ...valid, expectedResult: "June 2027", germanDetail: "A1" });
    assert.equal(parsed.expectedResult, "");
    assert.equal(parsed.germanDetail, "");
    assert.equal(
      consultationSchema.parse({ ...valid, degreeCompleted: "no", expectedResult: "June 2027" }).expectedResult,
      "June 2027"
    );
  });

  it("rejects bad contact details, grades without a number and unknown arrivals", () => {
    assert.equal(consultationSchema.safeParse({ ...valid, phone: "12" }).success, false);
    assert.equal(consultationSchema.safeParse({ ...valid, email: "nope" }).success, false);
    assert.equal(consultationSchema.safeParse({ ...valid, grade: "good" }).success, false);
    assert.equal(consultationSchema.safeParse({ ...valid, intake: "soon" }).success, false);
  });

  it("validates each step on its own", () => {
    for (const schema of Object.values(stepSchemas)) {
      assert.equal(schema.safeParse(valid).success, true);
    }
  });
});

describe("arrival options", () => {
  it("starts from the next realistic year", () => {
    const values = (d: Date) => arrivalOptions(d).map((o) => o.value);
    assert.deepEqual(values(new Date(2026, 11, 17)), ["by_2027", "by_2028", "later"]);
    assert.deepEqual(values(new Date(2027, 2, 1)), ["by_2027", "by_2028", "later"]);
    assert.deepEqual(values(new Date(2027, 6, 1)), ["by_2028", "by_2029", "later"]);
  });

  it("labels new and earlier values", () => {
    assert.equal(intakeLabel("by_2027"), "In 2027");
    assert.equal(intakeLabel("later"), "Later");
    assert.equal(intakeLabel("winter_2027"), "Winter 2027/28");
    assert.equal(intakeLabel("summer_2028"), "Summer 2028");
  });
});

describe("summary", () => {
  it("renders human labels for the admin and emails", () => {
    const rows = Object.fromEntries(
      summarySections(consultationSchema.parse(valid)).flatMap((s) => s.rows)
    );
    assert.equal(rows["Wants to study"], "Data Science / AI");
    assert.equal(rows["German"], "None");
    assert.equal(rows["Stage"], "Preparing to apply");
  });

  it("still renders requests saved by the earlier form", () => {
    const legacy = {
      services: ["full_application", "scholarships"],
      degreeLevel: "master",
      intake: "winter_2027",
      fullName: "Test Student",
      gradeSystem: "cgpa4",
      gradeValue: 3.2,
      englishTest: "ielts",
      englishScore: 6.5,
    } as LegacyConsultationAnswers;
    const rows = Object.fromEntries(summarySections(legacy).flatMap((s) => s.rows));
    assert.equal(rows["Help with"], "Full master's application support, Scholarships");
    assert.equal(rows["Grade"], "3.2 (CGPA / 4.0)");
    assert.equal(rows["English"], "IELTS Academic · 6.5");
  });
});

describe("google sheet row", () => {
  it("has every answer under its heading, in Pakistan time", () => {
    const row = Object.fromEntries(
      sheetRow({
        id: "1",
        reference: "PZ-TEST22",
        status: "new",
        fullName: valid.fullName,
        email: valid.email,
        phone: valid.phone,
        degreeLevel: "master",
        intake: valid.intake,
        userId: null,
        answers: consultationSchema.parse({ ...valid, germanKnown: "yes", germanDetail: "A2" }),
        adminNotes: "",
        createdAt: "2026-12-17T20:30:00.000Z",
        updatedAt: "2026-12-17T20:30:00.000Z",
      })
    );
    assert.equal(row["Reference"], "PZ-TEST22");
    assert.match(row["Submitted (Pakistan time)"], /18 Dec 2026.*01:30/);
    assert.equal(row["Land in Germany"], "In 2027");
    assert.equal(row["German"], "A2");
    assert.equal(row["Wants 1-1 consultation with Haseeb"], "No");
    assert.equal(Object.keys(row).length, 18);
  });
});

describe("dropdown suggestions", () => {
  it("are unique and pass validation", () => {
    const cases: [string, string[]][] = [
      ["degreeTitle", degreeGroups.flatMap((g) => g.options)],
      ["english", englishGroups.flatMap((g) => g.options)],
      ["germanDetail", germanGroups.flatMap((g) => g.options)],
      ["city", cityOptions],
      ["expectedResult", resultMonths(new Date(2026, 11, 31))],
    ];
    for (const [key, options] of cases) {
      assert.equal(new Set(options).size, options.length, `${key} has duplicates`);
      for (const o of options) {
        assert.equal(consultationSchema.safeParse({ ...valid, [key]: o }).success, true, `${key}: ${o}`);
      }
    }
    assert.ok(cases.find(([key]) => key === "english")?.[1].includes(MOI_OPTION));
  });
});
