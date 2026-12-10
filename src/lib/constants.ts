import type {
  FootfallLevel,
  PriorityLevel,
  ReportCategory,
  ReportStatus,
  SeverityLevel,
} from "./types";

export interface NeighborhoodMeta {
  name: string;
  zone: string;
  defaultFootfall: FootfallLevel;
  sampleLandmark: string;
}

export const PESHAWAR_NEIGHBORHOODS: NeighborhoodMeta[] = [
  {
    name: "Hayatabad Phase 1–3",
    zone: "West Zone",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Phase 3 Chowk & BRT Station",
  },
  {
    name: "Hayatabad Phase 4–7",
    zone: "West Zone",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Phase 6 Commercial Market",
  },
  {
    name: "University Town",
    zone: "Central-West",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near University Road & Park Avenue",
  },
  {
    name: "Saddar Cantonment",
    zone: "Central Core",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Mall Road & Saddar Bazaar",
  },
  {
    name: "Qissa Khwani Bazaar",
    zone: "Old City",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Kabuli Gate & Main Bazaar",
  },
  {
    name: "Board Bazaar",
    zone: "West-Central",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Jamrud Road & BRT Corridor",
  },
  {
    name: "Karkhano Market",
    zone: "West Corridor",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Karkhano Terminal & Pirano Market",
  },
  {
    name: "Warsak Road",
    zone: "North-West",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Sabz Ali Town & Canal Bridge",
  },
  {
    name: "Ring Road",
    zone: "Peripheral Belt",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Pishtakhara Chowk & Flyover",
  },
  {
    name: "Gulbahar",
    zone: "East-Central",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Gulbahar No. 2 Main Street",
  },
  {
    name: "Tehkal Bala",
    zone: "Central-West",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Tehkal Payan Crossing",
  },
  {
    name: "Dalazak Road",
    zone: "North-East",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Haji Camp & Dalazak Crossing",
  },
  {
    name: "Hashtnagri",
    zone: "Old City",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near GT Road & Hashtnagri Gate",
  },
  {
    name: "Kohat Road",
    zone: "South Corridor",
    defaultFootfall: "HIGH",
    sampleLandmark: "Near Kohat Adda & Garhi Qamardin",
  },
  {
    name: "Charsadda Road",
    zone: "North Corridor",
    defaultFootfall: "MEDIUM",
    sampleLandmark: "Near Naguman & Budhni Bridge",
  },
  {
    name: "Abdara Road",
    zone: "Central-West",
    defaultFootfall: "LOW",
    sampleLandmark: "Near Abdara Residential Block",
  },
];

export const NEIGHBORHOOD_NAMES = PESHAWAR_NEIGHBORHOODS.map((n) => n.name);

export const NEIGHBORHOOD_MAP = new Map<string, NeighborhoodMeta>(
  PESHAWAR_NEIGHBORHOODS.map((n) => [n.name, n])
);

export interface CategoryMeta {
  name: ReportCategory;
  shortLabel: string;
  baseWeight: number; // out of 24
  intrinsicSafety: number; // out of 12
  defaultDepartment: string;
  sampleImage: string;
  riskDescription: string;
  accentColor: string;
}

export const REPORT_CATEGORIES: CategoryMeta[] = [
  {
    name: "Open Manholes",
    shortLabel: "Open Manhole",
    baseWeight: 24,
    intrinsicSafety: 12,
    defaultDepartment: "WSSP Peshawar",
    sampleImage: "/images/evidence-manhole.jpg",
    riskDescription: "Immediate fall & pedestrian life-safety hazard",
    accentColor: "#EF4444",
  },
  {
    name: "Drainage Problems",
    shortLabel: "Drainage",
    baseWeight: 19,
    intrinsicSafety: 8,
    defaultDepartment: "WSSP Peshawar",
    sampleImage: "/images/evidence-drainage.jpg",
    riskDescription: "Urban flooding, sewage contamination & road blockage",
    accentColor: "#F97316",
  },
  {
    name: "Water Leakage",
    shortLabel: "Water Leak",
    baseWeight: 18,
    intrinsicSafety: 7,
    defaultDepartment: "Water & Sewerage Directorate",
    sampleImage: "/images/evidence-water.jpg",
    riskDescription: "Clean water loss, roadbed erosion & slip hazard",
    accentColor: "#06B6D4",
  },
  {
    name: "Damaged Roads",
    shortLabel: "Damaged Road",
    baseWeight: 17,
    intrinsicSafety: 8,
    defaultDepartment: "TMA Roads & Works",
    sampleImage: "/images/evidence-road.jpg",
    riskDescription: "Vehicle collision risk & emergency transit delay",
    accentColor: "#F59E0B",
  },
  {
    name: "Broken Streetlights",
    shortLabel: "Streetlights",
    baseWeight: 14,
    intrinsicSafety: 6,
    defaultDepartment: "PESCO Streetlight Wing",
    sampleImage: "/images/evidence-streetlight.jpg",
    riskDescription: "Nighttime visibility loss & public security risk",
    accentColor: "#8B5CF6",
  },
  {
    name: "Garbage Problems",
    shortLabel: "Garbage",
    baseWeight: 13,
    intrinsicSafety: 5,
    defaultDepartment: "Municipal Sanitation Wing",
    sampleImage: "/images/evidence-garbage.jpg",
    riskDescription: "Sanitation hazard, vector breeding & drain clogging",
    accentColor: "#14B8A6",
  },
  {
    name: "Other Infrastructure",
    shortLabel: "Other Infra",
    baseWeight: 11,
    intrinsicSafety: 4,
    defaultDepartment: "PDA (Peshawar Dev. Authority)",
    sampleImage: "/images/evidence-road.jpg",
    riskDescription: "General civic asset degradation & public access issue",
    accentColor: "#64748B",
  },
];

export const CATEGORY_NAMES = REPORT_CATEGORIES.map((c) => c.name);

export const CATEGORY_MAP = new Map<string, CategoryMeta>(
  REPORT_CATEGORIES.map((c) => [c.name, c])
);

export const REPORT_STATUSES: ReportStatus[] = [
  "NEW",
  "UNDER REVIEW",
  "ASSIGNED",
  "IN PROGRESS",
  "RESOLVED",
];

export const SEVERITY_LEVELS: SeverityLevel[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];

export const PRIORITY_LEVELS: PriorityLevel[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];

export const FOOTFALL_LEVELS: FootfallLevel[] = ["HIGH", "MEDIUM", "LOW"];

export const MUNICIPAL_DEPARTMENTS: string[] = [
  "WSSP Peshawar",
  "PDA (Peshawar Dev. Authority)",
  "TMA Roads & Works",
  "PESCO Streetlight Wing",
  "Water & Sewerage Directorate",
  "Municipal Sanitation Wing",
  "Rescue 1122 Safety Unit",
];

export const AUTHOR_PROFILE = {
  name: "Muhammad Ishaq",
  alias: "IB Afridi",
  role: "Cybersecurity Enthusiast | Python Tool Developer | Full-Stack Developer",
  location: "Peshawar, Pakistan",
  affiliation: "Saylani Mass IT Training (SMIT)",
  email: "ib.afridi.cs@gmail.com",
  phone: "+92 333 2149829",
  portfolio: "https://ib-afridi.netlify.app",
  portfolioLabel: "ib-afridi.netlify.app",
  github: "https://github.com/afridi017",
  githubLabel: "github.com/afridi017",
  linkedin: "https://linkedin.com/in/ishaqafridi017",
  linkedinLabel: "linkedin.com/in/ishaqafridi017",
  skills: {
    programming: ["Python", "JavaScript", "TypeScript", "HTML5", "CSS3", "Bash"],
    web: ["React", "Next.js", "Node.js", "Express.js", "Tailwind CSS", "Bootstrap"],
    database: ["PostgreSQL", "Drizzle ORM", "Prisma ORM", "SQLite"],
    security: ["Kali Linux", "Nmap", "Wireshark", "Burp Suite", "OWASP Hardening"],
    tools: ["Git", "GitHub", "Netlify", "Vercel"],
  },
};
