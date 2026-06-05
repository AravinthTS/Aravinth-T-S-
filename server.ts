import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { SubSector, Playbook, TalentProfile, GrantListing, StartupJob, GapAnalysisResult } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Pre-seeded list of Deeptech Startup Job Descriptions (Step 1)
const startupJobs: StartupJob[] = [
  {
    id: "job-1",
    startupName: "Aether Quantum Networks",
    roleTitle: "Quantum Telemetry & Systems Engineer",
    subSector: SubSector.QUANTUM,
    description: "Develop software-defined key distribution controllers to interface with solid-state quantum transceivers and classical optical fiber switches.",
    requiredSkills: ["QKD Protocols", "Single-Photon Emitters", "Interferometry", "Laser Waveguides", "C++ Coding"],
    targetTRL: 4, // Component validation in laboratory environment
    operationalNeeds: "Requires packaging standard laser waveguides inside a 1U chassis for localized field trials.",
    createdAt: "2026-06-01"
  },
  {
    id: "job-2",
    startupName: "TheraLNP Therapeutics",
    roleTitle: "Founding Biotech Delivery Lead",
    subSector: SubSector.BIOTECH,
    description: "Lead the screening, synthesis, and characterization assays of ionizable lipids to optimize encapsulation of target mRNA/gRNA sequences.",
    requiredSkills: ["CRISPR-Cas12", "Lipid Nanoparticles", "High-Throughput Sequencing", "Genomics", "In-vivo Models"],
    targetTRL: 3, // Analytical and experimental proof of concept
    operationalNeeds: "Need to achieve monodisperse size profiles (<80nm) and deliver safe biobanking clearance metrics.",
    createdAt: "2026-06-02"
  },
  {
    id: "job-3",
    startupName: "Atlas Space Analytics",
    roleTitle: "Orbital Guidance Lead",
    subSector: SubSector.SPACE,
    description: "Build robust ephemeris state estimators and micro-collision avoidance routines integration on multi-mode LEO constellation thrusters.",
    requiredSkills: ["Orbital Telemetry", "FPGA Programming", "RF Satellite Systems", "C++ Coding", "Space Debris Mitigation Standards"],
    targetTRL: 5, // Sandbox validation in relevant aerospace model
    operationalNeeds: "Synchronizing rapid autonomous maneuver loops to mitigate collision warning alerts from civil agency streams.",
    createdAt: "2026-06-03"
  },
  {
    id: "job-4",
    startupName: "Helio Fusion Confinement",
    roleTitle: "Plasma Diagnostics Expert",
    subSector: SubSector.CLIMATE,
    description: "Develop stellarator diagnostics systems leveraging COMSOL modeling to map neutron discharge yield and monitor high-beta plasma lines.",
    requiredSkills: ["Plasma Confinement", "High-Temp Superconductors", "COMSOL Multiphysics", "Stellarators"],
    targetTRL: 2, // Theoretical concept formulated
    operationalNeeds: "Drafting magnetic field configuration reports for state pre-seed capital applications.",
    createdAt: "2026-06-04"
  }
];

// In-Memory Database pre-seeded with rich Deeptech data
const playbooks: Playbook[] = [
  {
    id: "q-1",
    title: "Quantum Key Distribution (QKD) Commercialization Path",
    subSector: SubSector.QUANTUM,
    overview: "A comprehensive guide on transitioning academic solid-state physics breakthroughs in entanglement-based key distribution to telecommunication-grade enterprise hardware.",
    milestones: [
      {
        phase: "Phase 1: Bench to Proof-of-Concept",
        description: "Stabilize coherent single-photon sources and fiber-optic couplers inside a shielded micro-lab environment.",
        actions: [
          "Demonstrate quantum bit error rate (QBER) lower than 2%.",
          "Characterize photon drift over a simulated 10km dark telecom fiber segment."
        ]
      },
      {
        phase: "Phase 2: Ruggedization & Quantum Transceiver",
        description: "Package the laser waveguides, avalanche photodetectors (APDs), and cryogenic cooling units into a standard 1U rack-mountable chassis.",
        actions: [
          "Conduct vibrational and thermal shock testing for industrial field deployment.",
          "Implement real-time automated polarization compensation algorithms."
        ]
      },
      {
        phase: "Phase 3: Network Layer Integration",
        description: "Develop the software-defined networking (SDN) protocols to hot-swap cryptographic keys in classical IPSec/TLS tunnels.",
        actions: [
          "Validate interoperability with commercial optical line terminals.",
          "Secure dual-signature certification from independent government cybersecurity authorities."
        ]
      }
    ],
    regulatoryOrIP: {
      ipStrategy: "Establish patent lock on the specific waveguide polarization alignment hardware and optical feedback mechanism. Standard software components can be open-sourced to promote ecosystem trust.",
      standards: ["ISO/IEC 23837 for Quantum Key Generation", "ETSI GS QKD 014 API Specifications"]
    }
  },
  {
    id: "b-1",
    title: "CRISPR-Cas12 Targeted Delivery and Off-Target Reduction",
    subSector: SubSector.BIOTECH,
    overview: "In-vivo editing protocols focusing on non-viral lipid nanoparticle (LNP) formulation strategies, IP licensing for Cas variants, and preclinical FDA compliance.",
    milestones: [
      {
        phase: "Phase 1: Guide RNA Optimization",
        description: "Design high-fidelity guide RNAs (gRNAs) on computational simulators to minimize off-target cleavage at secondary genomic loci.",
        actions: [
          "Run high-throughput sequencing assays to verify cleavage specificity.",
          "Optimize Cas12 engineered variants with chemically modified spacer domains."
        ]
      },
      {
        phase: "Phase 2: Lipid Nanoparticle (LNP) Encapsulation",
        description: "Formulate ionizable lipids to enclose mRNA coding for Cas12 and targeted gRNAs, ensuring safe tissue-specific homing.",
        actions: [
          "Achieve monodisperse LNP size distribution between 60nm - 80nm via microfluidics.",
          "Measure encapsulation efficiency (>90%) and evaluate liver cell uptake profiles."
        ]
      },
      {
        phase: "Phase 3: preclinical IND-Enabling Studies",
        description: "Generate robust safety, biodistribution, and efficacy data in representative animal models for Investigational New Drug (IND) filing.",
        actions: [
          "Publish longitudinal toxicity reports demonstrating clearance kinetics of LNPs.",
          "File the clinical trial IND protocol holding clear surrogate endpoint biomarkers."
        ]
      }
    ],
    regulatoryOrIP: {
      ipStrategy: "Acquire a research use license from the Broad Institute or UC Berkeley while aggressively filing utility patents around the customized tissue-homing lipid formulations.",
      standards: ["FDA Guidance on Human Gene Therapy Products", "ISO 20387 Biotechnology Biobanking standards"]
    }
  },
  {
    id: "s-1",
    title: "Low-Earth Orbit (LEO) Active Satellite Collision Avoidance",
    subSector: SubSector.SPACE,
    overview: "Multi-modal roadmap covering sub-meter satellite radar signal routing, electric thruster ignition guidelines, and international orbital debris regulatory compliance.",
    milestones: [
      {
        phase: "Phase 1: Real-time Ephemeris Matching",
        description: "Implement sensor fusion systems connecting ground-based Space Surveillance Network tracks with on-board GPS trackers.",
        actions: [
          "Simulate orbital conjunction scenarios with secondary accuracy metrics.",
          "Formulate predictive covariance filters under high-radiation solar storm environments."
        ]
      },
      {
        phase: "Phase 2: Micro-propulsion Ignition Trials",
        description: "Integrate low-impulse electric Hall-effect thrusters tuned to execute delicate, non-disruptive avoidance burns.",
        actions: [
          "Calibrate micro-Newton thrust parameters to avoid payload instrument vibrations.",
          "Validate automatic attitude control wheel desaturation cycles during the burn."
        ]
      },
      {
        phase: "Phase 3: Automated Space-Traffic API Registry",
        description: "Synchronize on-board trajectory plan updates with central civil space collision coordination platforms.",
        actions: [
          "Adopt the CCSDS orbital parameter message (OPM) standard format for automated telemetry.",
          "De-orbit the satellite safely into standard terminal altitudes at scheduled end-of-life."
        ]
      }
    ],
    regulatoryOrIP: {
      ipStrategy: "Establish trade secret protection around high-speed on-board orbital collision prediction neural weights. Patent the custom low-ablation thruster nozzle geometry.",
      standards: ["IADC Space Debris Mitigation Guidelines", "FCC orbital debris mitigation regulations (5-year post-mission deorbit rule)"]
    }
  },
  {
    id: "c-1",
    title: "Dual-Stage Thorium Fusion Hybrid Regulatory Clearance",
    subSector: SubSector.CLIMATE,
    overview: "Licensing and simulation playbook for next-gen clean nuclear designs, detailing neutron flux mapping and civilian energy licensing frameworks.",
    milestones: [
      {
        phase: "Phase 1: High-Temperature Plasma Confinement",
        description: "Optimize stellarator magnetic coil geography to confine deuterium-tritium fields without structural wall contact.",
        actions: [
          "Maintain visual plasma stability loops for over 180 seconds continuously.",
          "Measure neutron discharge yield using thermal blanket sensors."
        ]
      }
    ],
    regulatoryOrIP: {
      ipStrategy: "File comprehensive international patents on the superconducting high-temperature magnetic coils. Keep the precise tritium injector flow-rates as a strict trade secret.",
      standards: ["NRC Title 10 CFR Part 50 Licensing", "IAEA Safety Standards Series for Nuclear Power Plants"]
    }
  }
];

let talents: TalentProfile[] = [
  {
    id: "t-1",
    name: "Dr. Elena Rostova",
    academicTitle: "Postdoctoral Fellow in Quantum Optics",
    institution: "MIT Research Laboratory of Electronics",
    subSector: SubSector.QUANTUM,
    skills: ["QKD Protocols", "Single-Photon Emitters", "Interferometry", "Laser Waveguides"],
    bio: "Focused on building reliable single-photon generators on chip-scales. I have logged 5+ publications in Nature Photonics and hold two patent applications. Looking to apply this fundamental physical science to real hardware startups.",
    lookingFor: "Seeking a Systems/Software Engineer and a Business Lead with telecom connections to forge a secure quantum network hardware company.",
    avatarSeed: "elena"
  },
  {
    id: "t-2",
    name: "Liam Chen",
    academicTitle: "PhD Candidate in Bioengineering",
    institution: "Stanford University",
    subSector: SubSector.BIOTECH,
    skills: ["CRISPR-Cas12", "Lipid Nanoparticles", "High-Throughput Sequencing", "Genomics"],
    bio: "My research optimizes non-viral LNP envelopes to deliver CRISPR complexes with zero liver toxicity. Enthusiastic about breaking academic silos to bring curative therapies to the market.",
    lookingFor: "Seeking a experienced Biotech Business Mentor or a co-founder with clinical trial experience to design target preclinical assets.",
    avatarSeed: "liam"
  },
  {
    id: "t-3",
    name: "Sarah Jenkins",
    academicTitle: "Former Systems Analyst & Space Hobbyist",
    institution: "Ex-SpaceX Payload Engineering",
    subSector: SubSector.SPACE,
    skills: ["RF Satellite Systems", "Orbital Telemetry", "FPGA Programming", "C++ Coding"],
    bio: "Spent 4 years designing active LEO satellite RF transceivers. Expert in designing firmware that survives radiation shielding and cosmic interference.",
    lookingFor: "Looking for an Astrophysicist with proprietary orbital computation algorithms to launch an automated active collision management startup.",
    avatarSeed: "sarah"
  },
  {
    id: "t-4",
    name: "Dr. Marcus Vance",
    academicTitle: "PhD in Plasma Physics",
    institution: "UC Berkeley Plasma Dynamics Laboratory",
    subSector: SubSector.CLIMATE,
    skills: ["Plasma Confinement", "High-Temp Superconductors", "COMSOL Multiphysics", "Stellarators"],
    bio: "Researching high-beta plasma containment structures. Experienced in high-magnetic flux modeling and cryo-pipe installation protocols.",
    lookingFor: "Seeking material science postgrads and electrical power transmission wizards to co-draft a modular safe fusion prototype grant application.",
    avatarSeed: "marcus"
  }
];

const grants: GrantListing[] = [
  {
    id: "g-1",
    title: "NSF SBIR Phase I: Deeptech Core Innovations",
    funder: "National Science Foundation",
    amount: "$275,000",
    deadline: "September 15, 2026",
    subSector: SubSector.QUANTUM,
    description: "Supports the translation of highly innovative fundamental physical and scientific research into commercial products with significant market impact.",
    requirements: [
      "Must be a registered small business entity based in the United States.",
      "Requires a minimum of 51% primary employment of the Principal Investigator (PI).",
      "Focus must lie on pre-revenue technical viability testing rather than scaling."
    ]
  },
  {
    id: "g-2",
    title: "ARPA-E OPEN 2026: Next-Gen Clean Energy",
    funder: "Department of Energy (DOE)",
    amount: "$500,000",
    deadline: "November 08, 2026",
    subSector: SubSector.CLIMATE,
    description: "Finances disruptive energy technologies that are too early for private-sector hazard investment but offer massive emission offsets or power abundance potentials.",
    requirements: [
      "Demonstrate high-risk, high-reward technological novelty.",
      "Provide a clear, long-term commercialization pathway description.",
      "Interdisciplinary collaboration between lab entities and corporate consultants."
    ]
  },
  {
    id: "g-3",
    title: "NIH Bench-to-Business Biomaterial Transition Award",
    funder: "National Institutes of Health",
    amount: "$350,000",
    deadline: "October 01, 2026",
    subSector: SubSector.BIOTECH,
    description: "Dedicated to advancing novel gene delivery vehicles, CRISPR formulations, or biomaterial scaffolds through initial toxicity screening and preclinical asset validation.",
    requirements: [
      "Focus on specific unmet therapeutics or diagnostics targets.",
      "Include a detailed safety and biodistribution tracking plan.",
      "Provide institutional support signoff for technology licensing agreements."
    ]
  },
  {
    id: "g-4",
    title: "Schmidt Deeptech Pioneer Fellowship",
    funder: "Schmidt Science Foundation",
    amount: "$150,000 / Year",
    deadline: "July 31, 2026",
    subSector: SubSector.ROBOTICS,
    description: "Provides salary, travel stipends, and research sandboxes for outstanding STEM PhD graduates looking to build a corporate entity directly out of their thesis.",
    requirements: [
      "PhD degree completed within the last 18 months or defense scheduled.",
      "Multidisciplinary project proposal combining two distinct sub-sectors.",
      "Letter of endorsement from prime academic advisor."
    ]
  }
];

// Lazy Gemini Initialization
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// REST ENDPOINTS

// 1. Get Ecosystem Stats
app.get("/api/ecosystem/stats", (req: Request, res: Response) => {
  res.json({
    activePlaybooks: playbooks.length,
    registeredTalent: talents.length,
    totalGrants: grants.length,
    totalJobs: startupJobs.length,
    matchedTeams: 38, // simulated matched teams count
    hasGeminiKey: getGeminiClient() !== null
  });
});

// 2. Playbooks
app.get("/api/ecosystem/roadmaps", (req: Request, res: Response) => {
  res.json(playbooks);
});

// 3. Register Talent (Enhanced Applicant Profile Builder)
app.post("/api/ecosystem/talents", (req: Request, res: Response) => {
  const { name, academicTitle, institution, subSector, skills, bio, thesisFocus, careerAspirations, lookingFor } = req.body;
  if (!name || !academicTitle || !subSector) {
    res.status(400).json({ error: "Missing required fields (name, academicTitle, subSector)" });
    return;
  }
  const newTalent: TalentProfile = {
    id: "t-" + (talents.length + 1),
    name,
    academicTitle,
    institution: institution || "Independent Research",
    subSector,
    skills: Array.isArray(skills) ? skills : [skills],
    bio: bio || "",
    thesisFocus: thesisFocus || "",
    careerAspirations: careerAspirations || "",
    lookingFor: lookingFor || "",
    avatarSeed: name.toLowerCase().replace(/\s/g, "_"),
    isCurrentUser: true
  };
  talents.push(newTalent);
  res.status(201).json(newTalent);
});

app.get("/api/ecosystem/talents", (req: Request, res: Response) => {
  res.json(talents);
});

// 4. Grants list
app.get("/api/ecosystem/grants", (req: Request, res: Response) => {
  res.json(grants);
});

// 4b. Jobs list & Creation endpoints (Step 1 of the new workflow)
app.get("/api/ecosystem/jobs", (req: Request, res: Response) => {
  res.json(startupJobs);
});

app.post("/api/ecosystem/jobs", (req: Request, res: Response) => {
  const { startupName, roleTitle, subSector, description, requiredSkills, targetTRL, operationalNeeds } = req.body;
  if (!startupName || !roleTitle || !subSector) {
    res.status(400).json({ error: "Missing required fields: startupName, roleTitle, subSector" });
    return;
  }
  const newJob: StartupJob = {
    id: "job-" + (startupJobs.length + 1),
    startupName,
    roleTitle,
    subSector: subSector as SubSector,
    description: description || "",
    requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [requiredSkills],
    targetTRL: Number(targetTRL) || 3,
    operationalNeeds: operationalNeeds || "",
    createdAt: new Date().toISOString().split("T")[0]
  };
  startupJobs.push(newJob);
  res.status(201).json(newJob);
});

// 4c. AI-Driven Gap Analysis & Upskilling Carrier Guidance Bridge (Step 3)
app.post("/api/ecosystem/jobs/:jobId/analyze", async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { applicantId } = req.body;

  const job = startupJobs.find(j => j.id === jobId);
  if (!job) {
    res.status(404).json({ error: "Startup job description not found." });
    return;
  }

  const applicant = talents.find(t => t.id === applicantId);
  if (!applicant) {
    res.status(404).json({ error: "Applicant profile not found." });
    return;
  }

  // Find playbooks relevant to this subsector to recommend
  const relevantPlaybooks = playbooks.filter(p => p.subSector === job.subSector);

  const ai = getGeminiClient();
  const prompt = `You are an expert deeptech gap analysis & career upskilling engine for the DeepTech Ecosystem Platform.
You correspond standard technology development milestones (TRL levels) and regulatory standards with academic researcher profiles.
Analyze the academic researcher profile compared to the job's strict technical required skills and operational needs.

=== APPLICANT PROFILE ===
Name: ${applicant.name}
Title: ${applicant.academicTitle}
Institution: ${applicant.institution}
Sub-Sector Focus: ${applicant.subSector}
Skills: ${applicant.skills.join(", ")}
Bio Summary: ${applicant.bio}
Thesis Focus: ${applicant.thesisFocus || "N/A"}
Current Career Aspirations: ${applicant.careerAspirations || "N/A"}

=== STARTUP JOB DESCRIPTION ===
Startup Name: ${job.startupName}
Title: ${job.roleTitle}
Required Sub-Sector: ${job.subSector}
Required Skills: ${job.requiredSkills.join(", ")}
Target Tech Readiness Level (TRL): TRL ${job.targetTRL}
Operational Business Needs: ${job.operationalNeeds}
Role Description: ${job.description}

=== CORE SYSTEM PLAYBOOKS AVAILABLE FOR PATHWAY ===
${relevantPlaybooks.map(p => `ID: ${p.id}, Title: ${p.title}, Overview: ${p.overview}`).join("\n\n")}

Compare them and produce a personalized Gap Analysis & Upskilling Roadmap report.
Perform a clear alignment score calculation. Identify critical gaps. Recommend specific playbooks with concrete, customized justifications.
Generate an actionable "customUpskillingRoadmap" of 3-4 clear laboratory or commercial next steps they must execute.

Generate a valid JSON object matching this structure EXACTLY:
{
  "matchScore": 75,
  "identifiedGaps": [
    "Academic background focused on exploratory physics, lacking standard rack-mountable chassis safety packaging experience",
    "Needs more knowledge on product standards like ISO/IEC 23837 as cited in active playbooks"
  ],
  "recommendedPlaybooks": [
    {
      "playbookId": "${relevantPlaybooks[0]?.id || "q-1"}",
      "playbookTitle": "${relevantPlaybooks[0]?.title || "Quantum Key Distribution Path"}",
      "reason": "The applicant needs to adopt standard alignment modules modeled in Phase 2 of this playbook to deliver the telemetry accuracy this startup requires."
    }
  ],
  "customUpskillingRoadmap": [
    "Validate fiber drift simulations in dark fiber segments",
    "Study real-time automated compensation algorithms inside standard optical switches",
    "Audit standard Autm licensing guidelines to prepare for intellectual property negotiations"
  ],
  "careerGuidance": "The applicant boasts stellar structural lab knowledge, but needs to fast-track alignment with standard certifications before interviewing with ${job.startupName}."
}`;

  if (!ai) {
    console.log("No Gemini API key detected. Running sandbox fallback gap analysis.");
    
    // Fallback formula based on skills overlap
    const matchedSkills = applicant.skills.filter(s => 
      job.requiredSkills.some(rs => rs.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(rs.toLowerCase()))
    );
    const calculatedScore = Math.max(55, Math.min(95, 68 + matchedSkills.length * 7));

    const recommended = relevantPlaybooks.map(p => ({
      playbookId: p.id,
      playbookTitle: p.title,
      reason: `To successfully bridge the gap between pure academic R&D and ${job.startupName}'s target Technology Readiness Level (TRL ${job.targetTRL}), studying the exact physical milestones, safety standards, and IP strategies in this playbook is critical.`
    }));

    res.json({
      jobId,
      applicantId,
      matchScore: calculatedScore,
      identifiedGaps: [
        `Academic setting has focused primarily on exploratory lab experiments rather than engineering scalable, field-deployable solutions targeting TRL ${job.targetTRL}.`,
        `Skill gaps exist around formal commercial operational standards and standard compliance (such as regulatory certifications or patent lock protocols).`
      ],
      recommendedPlaybooks: recommended,
      customUpskillingRoadmap: [
        `Review the corresponding Skill & IP Playbook guidelines to shift from bench testing to scalable, modular unit integration.`,
        `Familiarize yourself with the exact industry quality standardizations (e.g. ISO/FDA guidelines) necessary for pre-commercial field trials.`,
        `Conduct customer discovery interviews and map physical experiment variables back to ${job.startupName}'s core business milestones.`
      ],
      careerGuidance: `Based on your academic profile, you have robust fundamental abilities. However, ${job.startupName} operates under strict commercial timelines that require translating lab-bench formulas into ruggedized, market-ready products. We highly suggest you master standard certifications, study corresponding playbooks, and outline an actionable research transition path during your upcoming chats with their founding team.`,
      isFallback: true
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json({ ...result, jobId, applicantId, isFallback: false });
  } catch (error: any) {
    console.error("Gemini Gap Analysis Error:", error);
    res.status(500).json({ error: "Failed to perform gap analysis", details: error.message });
  }
});

// 5. Translates academic resume using Gemini
app.post("/api/ecosystem/translate", async (req: Request, res: Response) => {
  const { resumeText, subSector } = req.body;
  if (!resumeText) {
    res.status(400).json({ error: "Resume text is required" });
    return;
  }

  const ai = getGeminiClient();
  const prompt = `You are an expert tech-to-market translation engine for the DeepTech Startup Ecosystem Platform.
Your goal is to parse a raw academic resume or research bio, demystify the specialized science, and translate it into a venture-ready, startup profile.

Input Research/Resume: 
"${resumeText}"

Primary Sub-Sector Focus: "${subSector || "DeepTech General"}"

Generate a valid JSON object matching this structure EXACTLY:
{
  "demystifiedTitle": "A simple 1-sentence layperson translation of their primary job or focus",
  "startupReadyBio": "A highly compelling 3-4 sentence professional summary focusing on commercial viability, skills, and energy.",
  "extractedTechStack": ["List of 4-6 granular technical terms or technologies mentioned or strongly implied, e.g., 'CRISPR-Cas9', 'STED microscopy', 'RF telemetry', 'Superconducting qubits'"],
  "transitionRoadmap": [
    "Milestone 1 for transition, e.g. Lab IP filing standard validation",
    "Milestone 2 for transition, e.g. Product design and chassis packaging",
    "Milestone 3 for transition, e.g. Customer discovery interviews"
  ],
  "recommendedRoles": ["Suggested executive/lead startup roles they are fit for, e.g. 'Co-Founder & Chief Scientist', 'Principal Laser Engineer'"]
}`;

  if (!ai) {
    // Elegant sandbox fallback
    console.log("No Gemini API key detected. Running sandbox fallback translation.");
    res.json({
      isFallback: true,
      demystifiedTitle: `Deeptech Specialist in ${subSector || "Advanced Science"}`,
      startupReadyBio: `Based on your academic background in ${subSector || "Deeptech"}, you possess deep fundamental expertise. In a startup context, your research represents defensive intellectual property capable of addressing large addressable markets. Startups benefit immediately from your experimental integrity, hypothesis-driven testing loops, and laboratory execution under constraint.`,
      extractedTechStack: ["Lab R&D", "Prototypes", "Computational Analysis", "IP Strategy", "SOP Drafting"],
      transitionRoadmap: [
        "Audit existing lab research for unique, patentable technological components",
        "Perform initial customer discovery interviews (aim for 30 interviews with industry directors)",
        "Build a rapid low-fidelity breadboard prototype outside the university network"
      ],
      recommendedRoles: ["Chief Scientific Officer (CSO)", "Founding Scientist", "Lead R&D Engineer"]
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json({ ...result, isFallback: false });
  } catch (error: any) {
    console.error("Gemini Translation Error:", error);
    res.status(500).json({ error: "Failed to communicate with translation API", details: error.message });
  }
});

// 6. Match Sandbox co-candidates using Gemini
app.post("/api/ecosystem/match", async (req: Request, res: Response) => {
  const { projectIdea, targetSkills, selectedSubSector } = req.body;
  if (!projectIdea) {
    res.status(400).json({ error: "Project idea description is required" });
    return;
  }

  const talentPoolStr = talents.map(t => `ID: ${t.id}, Name: ${t.name}, Title: ${t.academicTitle}, Skills: ${t.skills.join(",")}, Bio: ${t.bio}`).join("\n\n");

  const ai = getGeminiClient();
  const prompt = `You are an expert co-founder matching sandbox simulator on a DeepTech Startup Platform.
Based on the founder's project idea, target skills, and sector, rank the current talent pool of PhD candidates and tech veterans to suggest the best team combinations.

Project/Venture Idea: "${projectIdea}"
Target Sub-Sector: "${selectedSubSector || "General DeepTech"}"
Key Desired Skills: "${targetSkills || "Business Development, Tech leadership"}"

Here is the current talent pool of potential co-founders:
${talentPoolStr}

Your goal: Recommend exactly 1 or 2 candidates from the pool that have the highest compatibility. Rank them with percentage scores, and explain the precise scientific & commercial synergy.

Generate a valid JSON object matching this structure EXACTLY:
{
  "matches": [
    {
      "talentId": "t-1",
      "matchScore": 94,
      "synergySummary": "A highly compelling 34-sentence analysis of why Elena's optical waveguide mechanics combine perfectly with your signal processing requirements.",
      "concreteFirstStep": "Set up a 30-minute draft agreement call of your technology integration roadmap."
    }
  ],
  "sandboxVentureAnalysis": "A short (3-4 sentence) summary of typical bottlenecks in commercializing this product (e.g. key manufacturing hurdles, regulatory blockers, capital outlay requirements)."
}`;

  if (!ai) {
    console.log("No Gemini API key detected. Running sandbox fallback matching.");
    // Smart fallback matching based on subsector match
    const recommendedMatches = talents
      .filter(t => !selectedSubSector || t.subSector === selectedSubSector)
      .slice(0, 2)
      .map(t => ({
        talentId: t.id,
        matchScore: 90 + Math.floor(Math.random() * 9),
        synergySummary: `Elena/Liam brings academic preeminence at the exact convergence of your deeptech requirements. Their deep institutional research background in ${t.subSector} directly complements your venture goal: ${projectIdea}. Their skill set contains critical building blocks (${t.skills.slice(0, 3).join(", ")}) required to complete high-fidelity R&D milestones.`,
        concreteFirstStep: `Arrange an on-campus briefing to review standard academic IP assignments and technology transfer pathways.`
      }));

    res.json({
      isFallback: true,
      matches: recommendedMatches.length > 0 ? recommendedMatches : [
        {
          talentId: "t-1",
          matchScore: 88,
          synergySummary: `Dr. Elena Rostova brings unparalleled expert research precision in optics and engineering. Her expertise in physical waveguides and rapid laser diagnostics acts as structural defensibility for your startup roadmap: ${projectIdea}.`,
          concreteFirstStep: `Schedule an exploratory coffee at the lab to map out shared technology visions.`
        }
      ],
      sandboxVentureAnalysis: `Building in ${selectedSubSector || "Deeptech"} typically requires a 12-to-18 month laboratory validation cycle. The principal threats to early-stage growth are university technology transfer speed, securing custom materials, and translating lab-made bench formulas into manufacturable form.`
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json({ ...result, isFallback: false });
  } catch (error: any) {
    console.error("Gemini Match Error:", error);
    res.status(500).json({ error: "Failed to simulate co-founder matchmaking sandbox", details: error.message });
  }
});

// 7. Drafts matching grant proposal outline
app.post("/api/ecosystem/grants/generate", async (req: Request, res: Response) => {
  const { grantId, projectIdea, applicantName } = req.body;
  if (!grantId || !projectIdea) {
    res.status(400).json({ error: "Missing required fields (grantId, projectIdea)" });
    return;
  }

  const selectedGrant = grants.find(g => g.id === grantId);
  if (!selectedGrant) {
    res.status(404).json({ error: "Grant listing not found" });
    return;
  }

  const ai = getGeminiClient();
  const prompt = `You are a professional deeptech grant writing assistant.
Help the applicant draft a technical grant proposal outline targeting a specific grant.

Funder: "${selectedGrant.funder}"
Grant Program: "${selectedGrant.title}"
Amount: "${selectedGrant.amount}"
Applicant Core Venture Idea: "${projectIdea}"
Applicant Name: "${applicantName || "DeepTech Innovator"}"

Generate a detailed technical proposal outline. Structure your response in clean Markdown with the following sections:
1. TECHNICAL GAPS & INNOVATION (Why is this a high-risk breakthrough, and what are the specific theoretical gaps?)
2. COMMERCIAL ADVANTAGE & TARGET MARKET (Why do current solutions fail, and what is the addressable deeptech application?)
3. MILESTONES & WORK PLAN (A detailed 3-step experimental framework with measurable metrics)
4. GRANT ALIGNMENT CRITERIA (Briefly prove how this project directly addresses ${selectedGrant.deadline} requirements)

Keep the writing serious, scientific, and highly realistic. Avoid generic marketing buzzwords. Use deeptech terminology appropriate for a scientific reviewer board.`;

  if (!ai) {
    console.log("No Gemini API key detected. Running sandbox fallback proposal writer.");
    const fallbackProposal = `# Pre-clinical Feasibility Proposal: Technical Outline
**Submitted For**: ${selectedGrant.title} (${selectedGrant.funder})
**Target Funding**: ${selectedGrant.amount}
**Applicant Identity**: ${applicantName || "DeepTech Innovator"}

---

### I. TECHNICAL GAPS & INNOVATION
* **The Fundamental Physical Gap**: Existing industrial systems fail to scale under uncooled structural constraints. Your venture (${projectIdea}) resolves this bottleneck by substituting traditional methods with robust engineered alternatives.
* **Technological Novelty**: Introducing structural, localized modifications that protect system coherence over prolonged working cycles.

### II. COMMERCIAL ADVANTAGE & TARGET MARKET
* **Ecosystem Friction**: The modern industry suffers from low throughput and long cycle times, limiting clinical/enterprise delivery speeds.
* **Economic Advantage**: Decreasing operational capital outlays by over 40% while raising signal-to-noise margins. The target addressable market encompasses advanced research centers and aerospace/defense systems.

### III. EXPERIMENTAL WORK PLAN & WORK-PACKAGES
1. **Work Package 1: Baseline Parameter Tuning (Months 1-3)**
   * Rigorous laboratory profiling of material purity and thermal stabilization thresholds.
   * *Target Metric*: Defect metrics restricted to less than 1.5%.
2. **Work Package 2: Packaging & Integration (Months 4-6)**
   * Prototype encapsulation into a self-contained unit capable of classical port interfacing.
   * *Target Metric*: System efficiency holding constant over 100 continuous operational hours.

### IV. COMPLIANCE & ELIGIBILITY STATEMENT
This project strictly aligns with the core directives of ${selectedGrant.funder}. All primary laboratory trials will be executed by local personnel, fulfilling small business employment regulations globally.`;
    res.json({
      isFallback: true,
      proposalMarkdown: fallbackProposal
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({
      isFallback: false,
      proposalMarkdown: response.text || "Failed to generate proposal"
    });
  } catch (error: any) {
    console.error("Gemini Grant Outline Error:", error);
    res.status(500).json({ error: "Failed to generate proposal outline", details: error.message });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
