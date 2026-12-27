import type { Text } from "../lib/types.ts";

type Entry = Text & { id: string };

/** Made-up sample list of job titles. Replace with the approved list when it is available. */
export const JOBS: Entry[] = [
  { id: "legal-researcher", ar: "باحث قانوني", en: "Legal researcher" },
  { id: "hr-specialist", ar: "أخصائي موارد بشرية", en: "HR specialist" },
  { id: "accountant", ar: "محاسب", en: "Accountant" },
  { id: "civil-engineer", ar: "مهندس مدني", en: "Civil engineer" },
  { id: "systems-analyst", ar: "محلل نظم", en: "Systems analyst" },
  { id: "department-head", ar: "رئيس قسم", en: "Head of section" },
  { id: "admin-secretary", ar: "سكرتير إداري", en: "Administrative secretary" },
  { id: "training-officer", ar: "مسؤول تدريب", en: "Training officer" },
];

export const TOPICS: (Entry & { keywords: string[] })[] = [
  { id: "leave", ar: "الإجازات", en: "Leave", keywords: ["إجازة", "إجازات", "leave"] },
  { id: "attendance", ar: "الدوام والحضور", en: "Working hours", keywords: ["دوام", "حضور", "بصمة", "attendance", "working hours"] },
  { id: "pay", ar: "الرواتب والبدلات", en: "Pay and allowances", keywords: ["راتب", "رواتب", "بدل", "مكافأة", "allowance", "salary", "pay"] },
  { id: "promotion", ar: "الترقيات والتقييم", en: "Promotion and appraisal", keywords: ["ترقية", "ترقيات", "تقييم", "promotion", "appraisal"] },
  { id: "training", ar: "التدريب", en: "Training", keywords: ["تدريب", "دورة", "دورات", "training", "course"] },
  { id: "conduct", ar: "السلوك والتأديب", en: "Conduct and discipline", keywords: ["تأديب", "مخالفة", "جزاء", "سلوك", "discipline", "conduct", "penalty"] },
  { id: "hiring", ar: "التعيين والوظائف", en: "Hiring and posts", keywords: ["تعيين", "توظيف", "شاغرة", "appointment", "hiring", "vacant"] },
  { id: "digital", ar: "الخدمات الرقمية", en: "Digital services", keywords: ["إلكتروني", "رقمي", "بيانات", "electronic", "digital", "data"] },
];

export const jobById = (id: string) => JOBS.find((j) => j.id === id);
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
