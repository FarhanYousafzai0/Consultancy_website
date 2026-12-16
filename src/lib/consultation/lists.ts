/**
 * Suggestions for the dropdowns in the free evaluation form.
 * Every one of them also accepts a typed answer, so these lists need not be complete.
 */

export type ComboGroup = { heading: string; options: string[] };

const steps = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((from - to) / step) + 1 }, (_, i) => (from - i * step).toFixed(1));

export const gradeGroups: ComboGroup[] = [
  {
    heading: "CGPA out of 4",
    options: [...steps(4, 2, 0.1).map((g) => `${g} out of 4`), "Below 2.0 out of 4"],
  },
  {
    heading: "Percentage",
    options: ["90% or above", "85–89%", "80–84%", "75–79%", "70–74%", "65–69%", "60–64%", "55–59%", "50–54%", "Below 50%"],
  },
];

/** English-medium graduates can sometimes apply with a Medium of Instruction letter instead of a test. */
export const MOI_OPTION = "Without IELTS (MOI letter)";

export const englishGroups: ComboGroup[] = [
  { heading: "No IELTS", options: [MOI_OPTION, "No test yet"] },
  { heading: "IELTS", options: steps(9, 4, 0.5).map((b) => `IELTS ${b}`) },
  { heading: "IELTS not taken yet", options: steps(8, 5, 0.5).map((b) => `Expected IELTS ${b}`) },
  { heading: "PTE", options: ["PTE 80 or above", "PTE 70–79", "PTE 60–69", "PTE 50–59", "PTE below 50"] },
  { heading: "TOEFL", options: ["TOEFL 100 or above", "TOEFL 90–99", "TOEFL 80–89", "TOEFL 70–79", "TOEFL below 70"] },
  {
    heading: "Duolingo",
    options: ["Duolingo 120 or above", "Duolingo 110–119", "Duolingo 100–109", "Duolingo 90–99", "Duolingo below 90"],
  },
  { heading: "Cambridge", options: ["Cambridge C2 Proficiency", "Cambridge C1 Advanced", "Cambridge B2 First"] },
];

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const germanGroups: ComboGroup[] = [
  { heading: "No certificate yet", options: levels.map((l) => `${l}, no certificate`) },
  { heading: "Goethe-Institut", options: levels.map((l) => `Goethe ${l}`) },
  { heading: "telc", options: levels.map((l) => `telc ${l}`) },
  { heading: "ÖSD", options: levels.map((l) => `ÖSD ${l}`) },
  { heading: "TestDaF", options: ["TestDaF TDN 3", "TestDaF TDN 4", "TestDaF TDN 5"] },
  { heading: "DSH", options: ["DSH-1", "DSH-2", "DSH-3"] },
];

/** The next 18 months, e.g. "June 2027". */
export function resultMonths(now = new Date()): string[] {
  return Array.from({ length: 18 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
  );
}

export const degreeGroups: ComboGroup[] = [
  {
    heading: "Computing & IT",
    options: [
      "BS Computer Science",
      "BS Software Engineering",
      "BS Information Technology",
      "BS Artificial Intelligence",
      "BS Data Science",
      "BS Cyber Security",
      "BS Computer Engineering",
      "BS Bioinformatics",
      "BS Information Systems",
      "BS Computer Arts / Game Development",
    ],
  },
  {
    heading: "Engineering",
    options: [
      "BE / BSc Electrical Engineering",
      "BE / BSc Electronics Engineering",
      "BE / BSc Mechanical Engineering",
      "BE / BSc Civil Engineering",
      "BE / BSc Chemical Engineering",
      "BE / BSc Computer Engineering",
      "BE / BSc Software Engineering",
      "BE / BSc Telecommunication Engineering",
      "BE / BSc Mechatronics Engineering",
      "BE / BSc Industrial Engineering",
      "BE / BSc Aerospace / Avionics Engineering",
      "BE / BSc Biomedical Engineering",
      "BE / BSc Environmental Engineering",
      "BE / BSc Petroleum Engineering",
      "BE / BSc Mining Engineering",
      "BE / BSc Metallurgy & Materials Engineering",
      "BE / BSc Textile Engineering",
      "BE / BSc Agricultural Engineering",
      "BE / BSc Automotive Engineering",
      "BE / BSc Energy / Renewable Energy Engineering",
      "BE / BSc Polymer Engineering",
      "BS Engineering Technology",
      "B.Arch Architecture",
      "BS City & Regional Planning",
    ],
  },
  {
    heading: "Natural sciences & maths",
    options: [
      "BS Mathematics",
      "BS Statistics",
      "BS Physics",
      "BS Chemistry",
      "BS Biology",
      "BS Biotechnology",
      "BS Biochemistry",
      "BS Microbiology",
      "BS Molecular Biology",
      "BS Zoology",
      "BS Botany",
      "BS Environmental Science",
      "BS Geology",
      "BS Geography",
      "BS Food Science & Technology",
      "BSc (Hons) Agriculture",
      "BS Agronomy / Plant Sciences",
      "Doctor of Veterinary Medicine (DVM)",
    ],
  },
  {
    heading: "Business & economics",
    options: [
      "BBA",
      "BS Accounting & Finance",
      "BS Commerce (4-year BCom)",
      "BS Economics",
      "BS Business Analytics",
      "BS Supply Chain Management",
      "BS Marketing",
      "BS Banking & Finance",
      "BS Human Resource Management",
      "BS Tourism & Hospitality",
      "Chartered Accountancy (CA) / ACCA",
    ],
  },
  {
    heading: "Social sciences, law & humanities",
    options: [
      "BS Psychology",
      "BS Sociology",
      "BS International Relations",
      "BS Political Science",
      "BS Mass Communication / Media Studies",
      "BS English Literature / Linguistics",
      "BS Education (B.Ed Hons)",
      "BS Public Administration",
      "BS Social Work",
      "BS Islamic Studies",
      "BS History",
      "LLB (5-year)",
    ],
  },
  {
    heading: "Health & medicine",
    options: [
      "MBBS",
      "BDS",
      "Pharm-D",
      "Doctor of Physical Therapy (DPT)",
      "BS Nursing",
      "BS Public Health",
      "BS Human Nutrition & Dietetics",
      "BS Medical Laboratory Technology",
      "BS Radiology / Medical Imaging",
      "BS Optometry",
    ],
  },
  {
    heading: "Arts & design",
    options: [
      "BFA Fine Arts",
      "BS Graphic Design",
      "BS Textile Design",
      "BS Fashion Design",
      "BS Interior Design",
      "BS Film & TV",
    ],
  },
  {
    heading: "2-year degrees",
    options: ["BA (2-year)", "BSc (2-year)", "BCom (2-year)", "ADP (Associate Degree)"],
  },
  {
    heading: "Master's / MPhil completed",
    options: [
      "MS / MPhil Computer Science",
      "MS / MPhil Engineering",
      "MSc (2-year)",
      "MA (2-year)",
      "MBA",
      "MCS / MIT",
      "MS / MPhil Natural Sciences",
      "MS / MPhil Social Sciences",
    ],
  },
];

const cities = [
  "Islamabad", "Rawalpindi", "Lahore", "Karachi", "Faisalabad", "Multan", "Peshawar",
  "Quetta", "Hyderabad", "Gujranwala", "Sialkot", "Gujrat", "Sargodha", "Bahawalpur",
  "Sahiwal", "Sheikhupura", "Jhelum", "Wah Cantt", "Attock", "Chakwal", "Kasur", "Okara",
  "Rahim Yar Khan", "Dera Ghazi Khan", "Vehari", "Khanewal", "Mianwali", "Jhang",
  "Abbottabad", "Mardan", "Swat", "Mansehra", "Kohat", "Dera Ismail Khan", "Nowshera",
  "Sukkur", "Larkana", "Nawabshah", "Mirpur Khas", "Gwadar", "Turbat",
  "Muzaffarabad", "Mirpur AJK", "Gilgit", "Skardu",
];

export const cityOptions = cities.map((c) => `${c}, Pakistan`);
