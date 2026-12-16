export type ViewMode = "member" | "owner";

export type ExerciseCategory =
  | "Strength"
  | "Power"
  | "Mobility"
  | "Core"
  | "Conditioning";

export interface LibraryExercise {
  id: string;
  code: string;
  name: string;
  category: ExerciseCategory;
  keywords: string;
}

export interface Prescription {
  sets: number;
  reps: string;
  load: string;
  rest: number;
}

export interface ProgrammeRow {
  id: string;
  code: string;
  name: string;
  category: ExerciseCategory;
  section: "warmup" | "main";
  supersetId?: string;
  weeks: Prescription[];
  note?: string;
}

export interface ProgrammeSession {
  id: string;
  name: string;
  shortName: string;
  focus: string;
  rows: ProgrammeRow[];
}

export interface GymMember {
  id: string;
  name: string;
  initials: string;
  tier: string;
  sync: "synced" | "customised";
  note: string;
  tone: string;
}

export interface PdfDraftItem {
  id: string;
  parsedCode: string;
  parsedName: string;
  matchedCode?: string;
  matchedName?: string;
  confidence: number | null;
  prescription: string;
}

export interface MemberWarmupItem {
  id: string;
  code: string;
  title: string;
  prescription: string;
  detail: string;
}

export interface MemberExercise {
  id: string;
  prefix: string;
  code: string;
  name: string;
  category: ExerciseCategory;
  superset: "A" | "B" | "C";
  target: {
    sets: number;
    reps: string;
    weight: string;
    restSec: number;
  };
  previous: string;
  pb: {
    type: "load" | "reps";
    value: number;
  };
  cue: string;
  setup: string;
  image: string;
}

export interface SetLog {
  weight: string;
  reps: string;
  done: boolean;
  isPb: boolean;
}

export interface LiftTarget {
  exerciseId: string;
  name: string;
  short: string;
  unit: "kg" | "reps";
  targets: number[];
  targetLabels: string[];
}

export interface MemberPb {
  id: string;
  lift: string;
  value: string;
  detail: string;
  when: string;
}
