import type {
  ExerciseCategory,
  GymMember,
  LibraryExercise,
  LiftTarget,
  MemberExercise,
  MemberPb,
  MemberWarmupItem,
  PdfDraftItem,
  Prescription,
  ProgrammeRow,
  ProgrammeSession,
} from "@/lib/types";

/* -------------------------------------------------------------------------- */
/*  Owner app data                                                            */
/* -------------------------------------------------------------------------- */

export const EXERCISE_LIBRARY: LibraryExercise[] = [
  { id: "lib-sq-01", code: "SQ-01", name: "Barbell Back Squat", category: "Strength", keywords: "squat legs lower knee hips" },
  { id: "lib-hng-02", code: "HNG-02", name: "Romanian Deadlift", category: "Strength", keywords: "hinge hamstring posterior rdl" },
  { id: "lib-hng-03", code: "HNG-03", name: "Trap Bar Deadlift", category: "Strength", keywords: "hinge deadlift trap bar full body" },
  { id: "lib-hng-06", code: "HNG-06", name: "Barbell Bent-Over Row", category: "Strength", keywords: "pull back row hinge" },
  { id: "lib-hng-07", code: "HNG-07", name: "Barbell Hip Thrust", category: "Strength", keywords: "glutes hip thrust posterior" },
  { id: "lib-lun-04", code: "LUN-04", name: "Dumbbell Bulgarian Split Squat", category: "Strength", keywords: "lunge single leg quad glute split squat rfess" },
  { id: "lib-bp-04", code: "BP-04", name: "Barbell Bench Press", category: "Strength", keywords: "press chest push bench" },
  { id: "lib-psh-05", code: "PSH-05", name: "Incline Dumbbell Press", category: "Strength", keywords: "press chest shoulder incline push" },
  { id: "lib-psh-08", code: "PSH-08", name: "Cable Face Pull", category: "Strength", keywords: "pull shoulder rear delt posture" },
  { id: "lib-psh-09", code: "PSH-09", name: "Cable Lateral Raise", category: "Strength", keywords: "shoulder lateral delt raise" },
  { id: "lib-pul-01", code: "PUL-01", name: "Weighted Pull-Up", category: "Strength", keywords: "pull back lats vertical" },
  { id: "lib-pul-02", code: "PUL-02", name: "Chest-Supported Row", category: "Strength", keywords: "pull back row horizontal" },
  { id: "lib-ply-03", code: "PLY-03", name: "Seated Box Jump", category: "Power", keywords: "jump plyometric explosive legs" },
  { id: "lib-ply-06", code: "PLY-06", name: "Kettlebell Swing", category: "Power", keywords: "hinge kettlebell explosive conditioning" },
  { id: "lib-cor-02", code: "COR-02", name: "Hanging Knee Raise", category: "Core", keywords: "abs core hanging knee raise" },
  { id: "lib-cor-07", code: "COR-07", name: "Copenhagen Plank", category: "Core", keywords: "adductor core plank side" },
  { id: "lib-mob-04", code: "MOB-04", name: "World's Greatest Stretch", category: "Mobility", keywords: "hip thoracic lunge stretch warm up" },
  { id: "lib-mob-09", code: "MOB-09", name: "Thoracic Open Book", category: "Mobility", keywords: "thoracic spine rotation shoulder warm up" },
  { id: "lib-mob-12", code: "MOB-12", name: "90/90 Hip Switch", category: "Mobility", keywords: "hip rotation mobility warm up" },
  { id: "lib-cnd-03", code: "CND-03", name: "Ski Erg Intervals", category: "Conditioning", keywords: "cardio engine intervals ski" },
];

export const LIBRARY_CATEGORIES: Array<"All" | ExerciseCategory> = [
  "All",
  "Strength",
  "Power",
  "Core",
  "Mobility",
  "Conditioning",
];

function rx(sets: number, reps: string, load: string, rest: number): Prescription {
  return { sets, reps, load, rest };
}

function weeks(...prescriptions: Prescription[]): Prescription[] {
  if (prescriptions.length !== 6) {
    throw new Error("A programme row requires exactly six weeks of prescriptions.");
  }
  return prescriptions;
}

let rowCounter = 0;

function makeRow(
  code: string,
  name: string,
  category: ExerciseCategory,
  section: "warmup" | "main",
  supersetId: string | undefined,
  rowWeeks: Prescription[],
): ProgrammeRow {
  rowCounter += 1;
  return {
    id: `row-${rowCounter}-${code.toLowerCase()}`,
    code,
    name,
    category,
    section,
    supersetId,
    weeks: rowWeeks,
  };
}

const INITIAL_SESSIONS: ProgrammeSession[] = [
  {
    id: "lower",
    name: "Lower Body",
    shortName: "Lower",
    focus: "Max strength + posterior chain",
    rows: [
      makeRow("MOB-12", "90/90 Hip Switch + Hip Airplane", "Mobility", "warmup", undefined, weeks(
        rx(2, "8 ea", "BW", 30), rx(2, "8 ea", "BW", 30), rx(2, "10 ea", "BW", 30),
        rx(2, "10 ea", "BW", 30), rx(2, "10 ea", "BW", 30), rx(3, "10 ea", "BW", 30),
      )),
      makeRow("MOB-04", "World's Greatest Stretch", "Mobility", "warmup", undefined, weeks(
        rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20),
        rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20),
      )),
      makeRow("SQ-01", "Barbell Back Squat", "Strength", "main", "ss-a", weeks(
        rx(4, "6", "92.5", 90), rx(4, "6", "95", 90), rx(4, "6", "100", 90),
        rx(4, "6", "102.5", 90), rx(4, "5", "105", 105), rx(4, "4", "107.5", 120),
      )),
      makeRow("PLY-03", "Seated Box Jump", "Power", "main", "ss-a", weeks(
        rx(3, "5", "BW", 60), rx(3, "5", "BW", 60), rx(3, "5", "BW", 60),
        rx(3, "6", "BW", 60), rx(4, "5", "BW", 75), rx(4, "5", "BW", 75),
      )),
      makeRow("HNG-02", "Romanian Deadlift", "Strength", "main", "ss-b", weeks(
        rx(3, "8", "70", 75), rx(3, "8", "72.5", 75), rx(4, "8", "75", 75),
        rx(4, "8", "77.5", 90), rx(4, "6", "82.5", 90), rx(4, "6", "85", 105),
      )),
      makeRow("COR-07", "Copenhagen Plank", "Core", "main", "ss-b", weeks(
        rx(3, "25s", "BW", 45), rx(3, "30s", "BW", 45), rx(3, "30s", "BW", 45),
        rx(3, "35s", "BW", 45), rx(3, "40s", "BW", 45), rx(4, "40s", "BW", 45),
      )),
      makeRow("HNG-07", "Barbell Hip Thrust", "Strength", "main", undefined, weeks(
        rx(3, "10", "80", 75), rx(3, "10", "82.5", 75), rx(3, "10", "85", 75),
        rx(4, "10", "87.5", 90), rx(4, "8", "92.5", 90), rx(4, "8", "95", 105),
      )),
    ],
  },
  {
    id: "push",
    name: "Upper Push",
    shortName: "Push",
    focus: "Press strength + shoulder health",
    rows: [
      makeRow("MOB-09", "Thoracic Open Book", "Mobility", "warmup", undefined, weeks(
        rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
        rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
      )),
      makeRow("MOB-04", "World's Greatest Stretch", "Mobility", "warmup", undefined, weeks(
        rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20),
        rx(2, "5 ea", "BW", 20), rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20),
      )),
      makeRow("BP-04", "Barbell Bench Press", "Strength", "main", "ss-a", weeks(
        rx(4, "6", "75", 90), rx(4, "6", "77.5", 90), rx(4, "6", "80", 90),
        rx(4, "6", "82.5", 90), rx(4, "5", "85", 105), rx(4, "4", "87.5", 120),
      )),
      makeRow("PSH-08", "Cable Face Pull", "Strength", "main", "ss-a", weeks(
        rx(3, "15", "20", 45), rx(3, "15", "20", 45), rx(3, "15", "22.5", 45),
        rx(3, "15", "22.5", 45), rx(3, "15", "25", 45), rx(3, "15", "25", 45),
      )),
      makeRow("PSH-05", "Incline Dumbbell Press", "Strength", "main", "ss-b", weeks(
        rx(3, "10", "24", 75), rx(3, "10", "24", 75), rx(3, "10", "26", 75),
        rx(3, "10", "26", 75), rx(4, "8", "28", 90), rx(4, "8", "30", 90),
      )),
      makeRow("COR-02", "Hanging Knee Raise", "Core", "main", "ss-b", weeks(
        rx(3, "12", "BW", 45), rx(3, "12", "BW", 45), rx(3, "14", "BW", 45),
        rx(3, "14", "BW", 45), rx(4, "12", "BW", 45), rx(4, "14", "BW", 45),
      )),
      makeRow("PSH-09", "Cable Lateral Raise", "Strength", "main", undefined, weeks(
        rx(3, "12", "7.5", 45), rx(3, "12", "7.5", 45), rx(3, "12", "10", 45),
        rx(3, "12", "10", 45), rx(3, "15", "10", 45), rx(3, "15", "12.5", 45),
      )),
    ],
  },
  {
    id: "pull",
    name: "Upper Pull",
    shortName: "Pull",
    focus: "Back strength + grip endurance",
    rows: [
      makeRow("MOB-09", "Thoracic Open Book", "Mobility", "warmup", undefined, weeks(
        rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
        rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
      )),
      makeRow("MOB-12", "90/90 Hip Switch", "Mobility", "warmup", undefined, weeks(
        rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
        rx(2, "8 ea", "BW", 20), rx(2, "10 ea", "BW", 20), rx(2, "10 ea", "BW", 20),
      )),
      makeRow("PUL-01", "Weighted Pull-Up", "Strength", "main", "ss-a", weeks(
        rx(4, "6", "10", 90), rx(4, "6", "12.5", 90), rx(4, "6", "15", 90),
        rx(4, "6", "17.5", 90), rx(4, "5", "20", 105), rx(4, "4", "22.5", 120),
      )),
      makeRow("PUL-02", "Chest-Supported Row", "Strength", "main", "ss-a", weeks(
        rx(3, "10", "30", 75), rx(3, "10", "32.5", 75), rx(3, "10", "35", 75),
        rx(3, "10", "37.5", 75), rx(3, "8", "40", 90), rx(3, "8", "42.5", 90),
      )),
      makeRow("HNG-06", "Barbell Bent-Over Row", "Strength", "main", "ss-b", weeks(
        rx(4, "8", "65", 90), rx(4, "8", "67.5", 90), rx(4, "8", "70", 90),
        rx(4, "8", "72.5", 90), rx(4, "6", "75", 105), rx(4, "6", "77.5", 105),
      )),
      makeRow("COR-02", "Hanging Knee Raise", "Core", "main", "ss-b", weeks(
        rx(3, "12", "BW", 45), rx(3, "12", "BW", 45), rx(3, "14", "BW", 45),
        rx(3, "14", "BW", 45), rx(4, "12", "BW", 45), rx(4, "14", "BW", 45),
      )),
      makeRow("PSH-08", "Cable Face Pull", "Strength", "main", undefined, weeks(
        rx(3, "15", "20", 45), rx(3, "15", "20", 45), rx(3, "15", "22.5", 45),
        rx(3, "15", "22.5", 45), rx(3, "15", "25", 45), rx(3, "15", "25", 45),
      )),
    ],
  },
  {
    id: "full",
    name: "Full Body + Conditioning",
    shortName: "Full Body",
    focus: "Power retention + engine",
    rows: [
      makeRow("MOB-04", "World's Greatest Stretch", "Mobility", "warmup", undefined, weeks(
        rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20), rx(2, "5 ea", "BW", 20),
        rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20), rx(2, "6 ea", "BW", 20),
      )),
      makeRow("MOB-12", "90/90 Hip Switch", "Mobility", "warmup", undefined, weeks(
        rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20), rx(2, "8 ea", "BW", 20),
        rx(2, "10 ea", "BW", 20), rx(2, "10 ea", "BW", 20), rx(2, "10 ea", "BW", 20),
      )),
      makeRow("HNG-03", "Trap Bar Deadlift", "Strength", "main", "ss-a", weeks(
        rx(4, "5", "110", 120), rx(4, "5", "115", 120), rx(4, "5", "120", 120),
        rx(4, "5", "125", 120), rx(4, "4", "130", 135), rx(4, "3", "135", 150),
      )),
      makeRow("PLY-06", "Kettlebell Swing", "Power", "main", "ss-a", weeks(
        rx(3, "12", "24", 75), rx(3, "12", "24", 75), rx(3, "14", "24", 75),
        rx(3, "14", "28", 75), rx(4, "12", "28", 75), rx(4, "14", "28", 75),
      )),
      makeRow("BP-04", "Barbell Bench Press", "Strength", "main", "ss-b", weeks(
        rx(4, "6", "75", 90), rx(4, "6", "77.5", 90), rx(4, "6", "80", 90),
        rx(4, "6", "82.5", 90), rx(4, "5", "85", 105), rx(4, "4", "87.5", 120),
      )),
      makeRow("PUL-02", "Chest-Supported Row", "Strength", "main", "ss-b", weeks(
        rx(3, "10", "30", 75), rx(3, "10", "32.5", 75), rx(3, "10", "35", 75),
        rx(3, "10", "37.5", 75), rx(3, "8", "40", 90), rx(3, "8", "42.5", 90),
      )),
      makeRow("CND-03", "Ski Erg Intervals", "Conditioning", "main", undefined, weeks(
        rx(5, "250m", "BW", 60), rx(5, "250m", "BW", 60), rx(6, "250m", "BW", 60),
        rx(6, "250m", "BW", 55), rx(8, "250m", "BW", 50), rx(8, "250m", "BW", 45),
      )),
    ],
  },
];

export function createInitialSessions(): ProgrammeSession[] {
  return INITIAL_SESSIONS.map((session) => ({
    ...session,
    rows: session.rows.map((row) => ({
      ...row,
      weeks: row.weeks.map((week) => ({ ...week })),
    })),
  }));
}

export function defaultWeeksForCategory(category: ExerciseCategory): Prescription[] {
  let base: Prescription;
  if (category === "Mobility") base = { sets: 2, reps: "8 ea", load: "BW", rest: 30 };
  else if (category === "Core") base = { sets: 3, reps: "12", load: "BW", rest: 45 };
  else if (category === "Power") base = { sets: 3, reps: "5", load: "BW", rest: 60 };
  else if (category === "Conditioning") base = { sets: 5, reps: "250m", load: "BW", rest: 60 };
  else base = { sets: 3, reps: "10", load: "20", rest: 75 };
  return Array.from({ length: 6 }, () => ({ ...base }));
}

export const WEEK_PHASES = ["Base", "Base", "Build", "Build", "Peak", "Peak"];
export const WEEK_NAMES = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"];

export const ASSIGNED_MEMBERS: GymMember[] = [
  {
    id: "m-alex",
    name: "Alex Rivera",
    initials: "AR",
    tier: "Unlimited · 4 sessions/wk",
    sync: "synced",
    note: "Opened today's session at 6:42 am",
    tone: "from-emerald-300 to-emerald-600",
  },
  {
    id: "m-maya",
    name: "Maya Chen",
    initials: "MC",
    tier: "Unlimited · 4 sessions/wk",
    sync: "customised",
    note: "Lower-body load reduced for left knee",
    tone: "from-amber-200 to-amber-500",
  },
  {
    id: "m-jordan",
    name: "Jordan Patel",
    initials: "JP",
    tier: "Unlimited · 4 sessions/wk",
    sync: "synced",
    note: "Following the master plan with no changes",
    tone: "from-zinc-200 to-zinc-500",
  },
  {
    id: "m-sophie",
    name: "Sophie Nguyen",
    initials: "SN",
    tier: "Off-peak · 3 sessions/wk",
    sync: "synced",
    note: "Returning from travel — started at Week 2",
    tone: "from-teal-200 to-teal-600",
  },
  {
    id: "m-liam",
    name: "Liam O'Connor",
    initials: "LO",
    tier: "Unlimited · 4 sessions/wk",
    sync: "customised",
    note: "3-day split; conditioning block swapped out",
    tone: "from-orange-200 to-orange-500",
  },
];

export const PDF_DRAFT: PdfDraftItem[] = [
  {
    id: "pdf-1",
    parsedCode: "MOB-12",
    parsedName: "90/90 Hip Switch + Hip Airplane",
    matchedCode: "MOB-12",
    matchedName: "90/90 Hip Switch + Hip Airplane",
    confidence: 100,
    prescription: "2 × 8 each · BW",
  },
  {
    id: "pdf-2",
    parsedCode: "MOB-04",
    parsedName: "World's Greatest Stretch",
    matchedCode: "MOB-04",
    matchedName: "World's Greatest Stretch",
    confidence: 100,
    prescription: "2 × 5 each · BW",
  },
  {
    id: "pdf-3",
    parsedCode: "SQ-01",
    parsedName: "Barbell Back Squat",
    matchedCode: "SQ-01",
    matchedName: "Barbell Back Squat",
    confidence: 100,
    prescription: "4 × 6 · 92.5 kg",
  },
  {
    id: "pdf-4",
    parsedCode: "—",
    parsedName: "DB RFESS (Rear-Foot Elevated Split Squat)",
    confidence: null,
    prescription: "3 × 10 each · 12 kg DBs",
  },
  {
    id: "pdf-5",
    parsedCode: "PLY-03",
    parsedName: "Seated Box Jump",
    matchedCode: "PLY-03",
    matchedName: "Seated Box Jump",
    confidence: 100,
    prescription: "3 × 5 · BW",
  },
  {
    id: "pdf-6",
    parsedCode: "COR-07",
    parsedName: "Copenhagen Plank (Long Lever)",
    matchedCode: "COR-07",
    matchedName: "Copenhagen Plank",
    confidence: 94,
    prescription: "3 × 30 s · BW",
  },
];

export const PDF_UNMATCHED_TARGET = "LUN-04";

/* -------------------------------------------------------------------------- */
/*  Member app data                                                           */
/* -------------------------------------------------------------------------- */

export const MEMBER_WARMUP: MemberWarmupItem[] = [
  {
    id: "warm-1",
    code: "MOB-12",
    title: "90/90 Hip Switch",
    prescription: "2 × 8 each side",
    detail: "Open the hips before loading",
  },
  {
    id: "warm-2",
    code: "MOB-04",
    title: "World's Greatest Stretch",
    prescription: "2 × 5 each side",
    detail: "Lunge, rotate, reach tall",
  },
  {
    id: "warm-3",
    code: "ACT-02",
    title: "Bike Erg Primer",
    prescription: "3 min",
    detail: "Easy pace · nasal breathing only",
  },
];

export const MEMBER_EXERCISES: MemberExercise[] = [
  {
    id: "squat",
    prefix: "A1",
    code: "SQ-01",
    name: "Barbell Back Squat",
    category: "Strength",
    superset: "A",
    target: { sets: 4, reps: "6", weight: "100", restSec: 90 },
    previous: "95 kg × 6",
    pb: { type: "load", value: 97.5 },
    cue: "Brace 360°, sit between your hips and drive through mid-foot.",
    setup: "Bar sits below the spine of the scapula. Grip just outside the knurling rings, elbows stacked under the bar.",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=520&q=80",
  },
  {
    id: "box-jump",
    prefix: "A2",
    code: "PLY-03",
    name: "Seated Box Jump",
    category: "Power",
    superset: "A",
    target: { sets: 3, reps: "5", weight: "BW", restSec: 60 },
    previous: "4 reps · 45 cm box",
    pb: { type: "reps", value: 4 },
    cue: "Step down every rep. Reset, then jump with both feet through the floor.",
    setup: "Sit tall on a 45 cm box with shins vertical. Swing the arms and extend the hips explosively to land softly.",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=520&q=80",
  },
  {
    id: "rdl",
    prefix: "B1",
    code: "HNG-02",
    name: "Romanian Deadlift",
    category: "Strength",
    superset: "B",
    target: { sets: 4, reps: "8", weight: "75", restSec: 75 },
    previous: "72.5 kg × 8",
    pb: { type: "load", value: 80 },
    cue: "Push the hips back, keep the bar shaving your thighs and ribs down.",
    setup: "Feet hip-width, double overhand grip just outside the thighs. Soft knees, neutral spine, lats switched on.",
    image: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=520&q=80",
  },
  {
    id: "copenhagen",
    prefix: "B2",
    code: "COR-07",
    name: "Copenhagen Plank",
    category: "Core",
    superset: "B",
    target: { sets: 3, reps: "30s", weight: "BW", restSec: 45 },
    previous: "25 s each side",
    pb: { type: "reps", value: 35 },
    cue: "Stack the shoulder over the elbow and squeeze the top knee into the pad.",
    setup: "Short lever: top knee on the bench, bottom leg straight. Own each side before progressing to the long lever.",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=520&q=80",
  },
  {
    id: "hip-thrust",
    prefix: "C1",
    code: "HNG-07",
    name: "Barbell Hip Thrust",
    category: "Strength",
    superset: "C",
    target: { sets: 3, reps: "10", weight: "85", restSec: 75 },
    previous: "82.5 kg × 10",
    pb: { type: "load", value: 82.5 },
    cue: "Ribs down, chin tucked. Finish with the glutes, not the lower back.",
    setup: "Upper back on the bench at the bottom of the scapula. Bar over the hip crease with a pad. Feet shoulder-width.",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=520&q=80",
  },
];

export const MEMBER_SUPERSET_META: Record<
  "A" | "B" | "C",
  { kicker: string; title: string; meta: string }
> = {
  A: { kicker: "Superset A", title: "Max strength", meta: "A1 → A2 · 12 min" },
  B: { kicker: "Superset B", title: "Posterior chain", meta: "B1 → B2 · 14 min" },
  C: { kicker: "Main lift C", title: "Glute finisher", meta: "Straight sets · 8 min" },
};

export const LIFT_TARGETS: LiftTarget[] = [
  {
    exerciseId: "squat",
    name: "Back Squat",
    short: "Squat",
    unit: "kg",
    targets: [92.5, 95, 100, 102.5, 105, 107.5],
    targetLabels: ["92.5", "95", "100", "102.5", "105", "107.5"],
  },
  {
    exerciseId: "rdl",
    name: "Romanian Deadlift",
    short: "RDL",
    unit: "kg",
    targets: [70, 72.5, 75, 77.5, 82.5, 85],
    targetLabels: ["70", "72.5", "75", "77.5", "82.5", "85"],
  },
  {
    exerciseId: "hip-thrust",
    name: "Hip Thrust",
    short: "Hip Thrust",
    unit: "kg",
    targets: [80, 82.5, 85, 87.5, 92.5, 95],
    targetLabels: ["80", "82.5", "85", "87.5", "92.5", "95"],
  },
];

export const MEMBER_PBS: MemberPb[] = [
  { id: "pb-1", lift: "Back Squat", value: "97.5 kg", detail: "+2.5 kg", when: "Week 2 · Lower Body" },
  { id: "pb-2", lift: "Romanian Deadlift", value: "80 kg", detail: "+5 kg", when: "Week 2 · Lower Body" },
  { id: "pb-3", lift: "Hip Thrust", value: "82.5 kg", detail: "+2.5 kg", when: "Week 1 · Lower Body" },
];

export const RPE_OPTIONS = [
  { value: 1, label: "Easy", hint: "Could go all day" },
  { value: 2, label: "Moderate", hint: "Working, not straining" },
  { value: 3, label: "Hard", hint: "Tough but repeatable" },
  { value: 4, label: "Very hard", hint: "Grinding the last rep" },
  { value: 5, label: "Max", hint: "Nothing left in the tank" },
];

export const MEMBER_PROFILE = {
  name: "Alex Rivera",
  initials: "AR",
  block: "6-Week Strength & Conditioning Block",
  week: "Week 3, Day 2",
  coach: "Mia Hartley",
  nextBooking: "Thu 18 Dec · 6:00 am",
};
