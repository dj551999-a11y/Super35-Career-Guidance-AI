/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SubjectMark {
  subject: string;
  marks: number;
  maxMarks: number;
}

export interface StudentProfile {
  name: string;
  classType: "10th" | "12th" | "";
  board: string; // e.g. "CBSE", "ICSE", "State Board"
  school: string;
  manualMarks: SubjectMark[];
  interests: string[];
  personalityTraits: string[];
  aptitudeScore?: number;
  aptitudeSummary?: string;
  language: "en" | "hi" | "mr";
}

export interface CareerOption {
  title: string;
  category: "Science" | "Commerce" | "Arts" | "Vocational" | "AI & Tech";
  description: string;
  suitabilityScore: number; // Percentage out of 100
  whySuitable: string;
  growthProspects: string;
  averageSalary?: string;
}

export interface Scholarship {
  name: string;
  eligibility: string;
  awardAmount: string;
  applicationDeadline: string;
  description: string;
}

export interface ExamRoadmapStep {
  phase: string;
  timeline: string;
  milestone: string;
  actions: string[];
}

export interface EntranceExam {
  name: string;
  description: string;
  syllabusOverview: string;
  tentativeDate: string;
  roadmap: ExamRoadmapStep[];
}

export interface StudyPlanDay {
  focusArea: string;
  activities: string[];
  duration: string;
}

export interface CareerReport {
  recommendedStream: string;
  streamExplanation: string;
  topCareerOptions: CareerOption[];
  scholarships: Scholarship[];
  entranceExams: EntranceExam[];
  academicStrengths: string[];
  developmentAreas: string[];
  personalizedStudyPlan: StudyPlanDay[];
  parentalGuidanceNote: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "student" | "counselor";
  text: string;
  timestamp: string;
  translation?: string; // Optional translation for multi-language display
}

export interface AptitudeQuestion {
  id: number;
  question: string;
  options: { label: string; text: string; dimension: string }[];
  category: "logical" | "numerical" | "spatial" | "verbal" | "scientific";
}
