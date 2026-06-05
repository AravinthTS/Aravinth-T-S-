export enum SubSector {
  QUANTUM = "Quantum Tech & Computing",
  BIOTECH = "Biotech & CRISPR",
  SPACE = "SpaceTech & Aerospace",
  CLIMATE = "Climate & Fusion Energy",
  ROBOTICS = "Advanced Robotics & AI"
}

export interface Playbook {
  id: string;
  title: string;
  subSector: SubSector;
  overview: string;
  milestones: {
    phase: string;
    description: string;
    actions: string[];
  }[];
  regulatoryOrIP: {
    ipStrategy: string;
    standards: string[];
  };
}

export interface TalentProfile {
  id: string;
  name: string;
  academicTitle: string;
  institution: string;
  subSector: SubSector;
  skills: string[];
  bio: string;
  thesisFocus?: string;
  careerAspirations?: string;
  lookingFor: string;
  avatarSeed: string;
  isCurrentUser?: boolean;
}

export interface StartupJob {
  id: string;
  startupName: string;
  roleTitle: string;
  subSector: SubSector;
  description: string;
  requiredSkills: string[];
  targetTRL: number; // Technology Readiness Level: 1 to 9
  operationalNeeds: string;
  createdAt: string;
}

export interface GapAnalysisResult {
  jobId: string;
  applicantId: string;
  matchScore: number;
  identifiedGaps: string[];
  recommendedPlaybooks: {
    playbookId: string;
    playbookTitle: string;
    reason: string;
  }[];
  customUpskillingRoadmap: string[];
  careerGuidance: string;
  isFallback?: boolean;
}

export interface GrantListing {
  id: string;
  title: string;
  funder: string;
  amount: string;
  deadline: string;
  subSector: SubSector;
  description: string;
  requirements: string[];
}
