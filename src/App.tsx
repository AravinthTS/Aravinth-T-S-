import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Users, 
  BookOpen, 
  Cpu, 
  Zap, 
  Award, 
  FileText, 
  Search, 
  Plus, 
  Loader2, 
  CheckCircle,
  ArrowRight,
  Shield,
  Lightbulb,
  Building,
  GraduationCap,
  MessageSquare,
  AlertCircle
} from "lucide-react";
import { SubSector, Playbook, TalentProfile, GrantListing, StartupJob, GapAnalysisResult } from "./types";

export default function App() {
  // Navigation & View Tabs
  const [activeTab, setActiveTab] = useState<"playbooks" | "career" | "sandbox">("career"); // Defaults to career (Matchmaking & Upskilling Portal)
  const [selectedSubSector, setSelectedSubSector] = useState<SubSector>(SubSector.QUANTUM);

  // Platform State & Statistics
  const [stats, setStats] = useState({
    activePlaybooks: 0,
    registeredTalent: 0,
    totalGrants: 0,
    totalJobs: 0,
    matchedTeams: 38,
    hasGeminiKey: false
  });
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // Core Data Lists
  const [playlists, setPlaylists] = useState<Playbook[]>([]);
  const [talents, setTalents] = useState<TalentProfile[]>([]);
  const [grants, setGrants] = useState<GrantListing[]>([]);
  const [jobs, setJobs] = useState<StartupJob[]>([]);
  const [dataError, setDataError] = useState("");

  // Step 1: Post a Job Form State
  const [showAddJobForm, setShowAddJobForm] = useState(false);
  const [jobSubmitSuccess, setJobSubmitSuccess] = useState(false);
  const [jobForm, setJobForm] = useState({
    startupName: "",
    roleTitle: "",
    subSector: SubSector.QUANTUM,
    description: "",
    requiredSkills: "",
    targetTRL: 3,
    operationalNeeds: ""
  });

  // Step 2 & 3: Applicant Profile State (Dynamic & fully editable)
  const [activeProfile, setActiveProfile] = useState<TalentProfile>({
    id: "temp-applicant",
    name: "Dr. Elena Rostova",
    academicTitle: "Postdoctoral Fellow in Quantum Optics",
    institution: "MIT Research Laboratory of Electronics",
    subSector: SubSector.QUANTUM,
    skills: ["QKD Protocols", "Single-Photon Emitters", "Interferometry", "Laser Waveguides"],
    bio: "Focused on building reliable single-photon generators on chip-scales. I have logged 5+ publications in Nature Photonics and hold two patent applications.",
    thesisFocus: "High-yield polarization stable quantum systems on chip waveguides",
    careerAspirations: "Launch or join a telecom key distribution infrastructure startup",
    lookingFor: "Seeking system engineers and operators to run field pilot trials.",
    avatarSeed: "elena"
  });

  // Gap Analysis states (Step 3)
  const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);
  const [gapAnalysisResult, setGapAnalysisResult] = useState<GapAnalysisResult | null>(null);
  const [selectedJobForAnalysis, setSelectedJobForAnalysis] = useState<StartupJob | null>(null);

  // Career: Resume Translator State (To auto-fill Step 2!)
  const [resumeText, setResumeText] = useState("");
  const [translateSector, setTranslateSector] = useState<SubSector>(SubSector.QUANTUM);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedProfile, setTranslatedProfile] = useState<{
    demystifiedTitle: string;
    startupReadyBio: string;
    extractedTechStack: string[];
    transitionRoadmap: string[];
    recommendedRoles: string[];
    isFallback?: boolean;
  } | null>(null);

  // Career: Talent Registration Modal State
  const [isRegistering, setIsRegistering] = useState(false);
  const [regForm, setRegForm] = useState({
    name: "",
    academicTitle: "",
    institution: "",
    subSector: SubSector.QUANTUM,
    skills: "",
    bio: "",
    thesisFocus: "",
    careerAspirations: "",
    lookingFor: ""
  });
  const [regSuccess, setRegSuccess] = useState(false);

  // Sandbox: Co-founder Match State
  const [matchProjectIdea, setMatchProjectIdea] = useState("");
  const [matchDesiredSkills, setMatchDesiredSkills] = useState("");
  const [matchSector, setMatchSector] = useState<SubSector>(SubSector.QUANTUM);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<{
    matches: {
      talentId: string;
      matchScore: number;
      synergySummary: string;
      concreteFirstStep: string;
    }[];
    sandboxVentureAnalysis: string;
    isFallback?: boolean;
  } | null>(null);

  // Sandbox: Grant Proposal State
  const [selectedGrantId, setSelectedGrantId] = useState<string>("");
  const [grantProjectIdea, setGrantProjectIdea] = useState("");
  const [grantApplicantName, setGrantApplicantName] = useState("");
  const [isDraftingProposal, setIsDraftingProposal] = useState(false);
  const [draftedProposal, setDraftedProposal] = useState<{
    proposalMarkdown: string;
    isFallback?: boolean;
  } | null>(null);

  // Filtering Options
  const [talentFilterSector, setTalentFilterSector] = useState<string>("ALL");
  const [talentSearchQuery, setTalentSearchQuery] = useState("");

  // Load platform statistics and core static listings from Express Server
  const fetchEcosystemData = async () => {
    try {
      setIsStatsLoading(true);
      const [statsRes, playRes, talentRes, grantRes, jobsRes] = await Promise.all([
        fetch("/api/ecosystem/stats"),
        fetch("/api/ecosystem/roadmaps"),
        fetch("/api/ecosystem/talents"),
        fetch("/api/ecosystem/grants"),
        fetch("/api/ecosystem/jobs")
      ]);

      if (!statsRes.ok || !playRes.ok || !talentRes.ok || !grantRes.ok || !jobsRes.ok) {
        throw new Error("Unable to contact backend platform endpoints.");
      }

      const statsData = await statsRes.json();
      const playData = await playRes.json();
      const talentData = await talentRes.json();
      const grantData = await grantRes.json();
      const jobsData = await jobsRes.json();

      setStats(statsData);
      setPlaylists(playData);
      setTalents(talentData);
      setGrants(grantData);
      setJobs(jobsData);

      if (grantData.length > 0) {
        setSelectedGrantId(grantData[0].id);
      }
      
      // Auto-initialize active Profile with first user or pre-seeded item
      if (talentData.length > 0) {
        const defaultU = talentData.find((t: any) => t.isCurrentUser) || talentData[0];
        setActiveProfile({
          ...defaultU,
          thesisFocus: defaultU.thesisFocus || "High-amplitude frequency modulation of laser nodes for secure channel keys",
          careerAspirations: defaultU.careerAspirations || "Pioneer scalable secure telecommunication frameworks for quantum infrastructures"
        });
      }

      setDataError("");
    } catch (e: any) {
      console.error(e);
      setDataError("Failed to fetch initial ecosystem assets from the core container.");
    } finally {
      setIsStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchEcosystemData();
  }, []);

  // Handler: Post a New Startup Job Posting
  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/ecosystem/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...jobForm,
          requiredSkills: jobForm.requiredSkills.split(",").map(s => s.trim()).filter(Boolean)
        })
      });
      if (!res.ok) throw new Error("Job posting error.");
      const registeredJob = await res.json();
      setJobs(prev => [registeredJob, ...prev]);
      setStats(prev => ({ ...prev, totalJobs: prev.totalJobs + 1 }));
      setJobForm({
        startupName: "",
        roleTitle: "",
        subSector: SubSector.QUANTUM,
        description: "",
        requiredSkills: "",
        targetTRL: 3,
        operationalNeeds: ""
      });
      setJobSubmitSuccess(true);
      setShowAddJobForm(false);
    } catch (err: any) {
      alert("Failed to submit job posting: " + err.message);
    }
  };

  // Handler: Run Gap Analysis with a selected job
  const handleRunGapAnalysis = async (job: StartupJob) => {
    setIsAnalyzingGap(true);
    setGapAnalysisResult(null);
    setSelectedJobForAnalysis(job);
    try {
      const res = await fetch(`/api/ecosystem/jobs/${job.id}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantId: activeProfile.id
        })
      });
      if (!res.ok) throw new Error("Analysis failed.");
      const result = await res.json();
      setGapAnalysisResult(result);
    } catch (err: any) {
      alert("Gap analysis failure: " + err.message);
    } finally {
      setIsAnalyzingGap(false);
    }
  };

  // Handler: Translate Raw VC Resume and auto-fill Profile Builder
  const handleTranslateResumeToProfile = async () => {
    if (!resumeText.trim()) {
      alert("Please paste your academic resume text first.");
      return;
    }
    setIsTranslating(true);
    try {
      const res = await fetch("/api/ecosystem/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          subSector: translateSector
        })
      });
      if (!res.ok) throw new Error("Translation failed.");
      const data = await res.json();
      setTranslatedProfile(data);
      // Auto-fill activeProfile builder fields
      setActiveProfile(prev => ({
        ...prev,
        academicTitle: data.demystifiedTitle,
        bio: data.startupReadyBio,
        skills: data.extractedTechStack,
        thesisFocus: data.transitionRoadmap.join(", "),
        careerAspirations: data.recommendedRoles.join(", "),
        subSector: translateSector
      }));
    } catch (err: any) {
      alert("Translation error: " + err.message);
    } finally {
      setIsTranslating(false);
    }
  };

  // Handler: Resume Academic-to-Foundry Translation
  const handleTranslateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;

    setIsTranslating(true);
    setTranslatedProfile(null);

    try {
      const res = await fetch("/api/ecosystem/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          subSector: translateSector
        })
      });

      if (!res.ok) throw new Error("Translation endpoint failed.");
      const data = await res.json();
      setTranslatedProfile(data);
    } catch (err: any) {
      alert("Error parsing resume: " + err.message);
    } finally {
      setIsTranslating(false);
    }
  };

  // Handler: Register New Profile
  const handleRegisterProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name || !regForm.academicTitle) {
      alert("Please fill in your name and academic title.");
      return;
    }

    try {
      const res = await fetch("/api/ecosystem/talents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...regForm,
          skills: regForm.skills.split(",").map(s => s.trim()).filter(Boolean)
        })
      });

      if (!res.ok) throw new Error("Registration error.");
      const registeredData = await res.json();
      
      // Update local state and trigger stats increment
      setTalents(prev => [...prev, registeredData]);
      setStats(prev => ({ ...prev, registeredTalent: prev.registeredTalent + 1 }));
      setRegForm({
        name: "",
        academicTitle: "",
        institution: "",
        subSector: SubSector.QUANTUM,
        skills: "",
        bio: "",
        lookingFor: ""
      });
      setRegSuccess(true);
      setTimeout(() => setRegSuccess(false), 4000);
      setIsRegistering(false);
    } catch (err: any) {
      alert("Failed to submit profile: " + err.message);
    }
  };

  // Handler: Co-Founder Matching Engine
  const handleCoFounderMatching = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchProjectIdea.trim()) return;

    setIsMatching(true);
    setMatchResult(null);

    try {
      const res = await fetch("/api/ecosystem/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectIdea: matchProjectIdea,
          targetSkills: matchDesiredSkills,
          selectedSubSector: matchSector
        })
      });

      if (!res.ok) throw new Error("Match sandbox returned an error status.");
      const data = await res.json();
      setMatchResult(data);
    } catch (err: any) {
      alert("Ecosystem matching failure: " + err.message);
    } finally {
      setIsMatching(false);
    }
  };

  // Handler: Draft Grant Proposal
  const handleDraftProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantProjectIdea.trim()) return;

    setIsDraftingProposal(true);
    setDraftedProposal(null);

    try {
      const res = await fetch("/api/ecosystem/grants/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grantId: selectedGrantId,
          projectIdea: grantProjectIdea,
          applicantName: grantApplicantName
        })
      });

      if (!res.ok) throw new Error("Grants draft agent returned error.");
      const data = await res.json();
      setDraftedProposal(data);
    } catch (err: any) {
      alert("Proposal generation error: " + err.message);
    } finally {
      setIsDraftingProposal(false);
    }
  };

  const filteredTalents = talents.filter(t => {
    const matchesSector = talentFilterSector === "ALL" || t.subSector === talentFilterSector;
    const matchesSearch = t.name.toLowerCase().includes(talentSearchQuery.toLowerCase()) || 
                          t.skills.some(s => s.toLowerCase().includes(talentSearchQuery.toLowerCase())) ||
                          t.academicTitle.toLowerCase().includes(talentSearchQuery.toLowerCase());
    return matchesSector && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-black">
      
      {/* Platform Secret / Warning Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 border-b border-emerald-900/40 px-4 py-2.5 text-xs text-center flex flex-wrap justify-center items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px] border border-emerald-500/20">
          <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400 animate-pulse" />
          {stats.hasGeminiKey ? "PRO MODE ACTIVE" : "LOCAL SANDBOX ENGINE"}
        </span>
        <span className="text-slate-300">
          {stats.hasGeminiKey 
            ? "Gemini AI models configured perfectly of direct research analysis or draft outputs."
            : "Running in sandbox mode with predefined deeptech knowledge trees. Expose 'GEMINI_API_KEY' in Secrets to activate live customized AI generation."}
        </span>
      </div>

      {/* Main Header Container */}
      <header className="border-b border-slate-900 bg-slate-950/80 sticky top-0 backdrop-blur z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30">
              <Cpu className="w-6 h-6 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
                DeepTech Ecosystem Platform 
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800">v1.2.0</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Demystifying, Bridging & Accelerating High-Fidelity Scientific Startups</p>
            </div>
          </div>

          {/* Nav Links */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab("playbooks")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                activeTab === "playbooks" 
                  ? "bg-slate-800 text-white font-medium shadow-md" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Skill & IP Playbooks</span>
            </button>
            <button
              onClick={() => setActiveTab("career")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                activeTab === "career" 
                  ? "bg-slate-800 text-white font-medium shadow-md" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Matchmaking & Upskilling Portal</span>
            </button>
            <button
              onClick={() => setActiveTab("sandbox")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                activeTab === "sandbox" 
                  ? "bg-slate-800 text-white font-medium shadow-md" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Grants Sandbox</span>
            </button>
          </div>
        </div>
      </header>

      {/* Core Ecosystem Metrics Belt */}
      <section className="bg-slate-950 border-b border-slate-900/60 py-5 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Subsector Playbooks</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-slate-100 font-mono mt-0.5">
                  {isStatsLoading ? "..." : stats.activePlaybooks}
                </span>
                <span className="text-[9px] text-cyan-400 font-mono">Live Nodes</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">PhD Talents</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-slate-100 font-mono mt-0.5">
                  {isStatsLoading ? "..." : stats.registeredTalent}
                </span>
                <span className="text-[9px] text-emerald-400 font-mono">Verified Researchers</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-950 text-amber-500">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Available Grants</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-slate-100 font-mono mt-0.5">
                  {isStatsLoading ? "..." : stats.totalGrants}
                </span>
                <span className="text-[9px] text-amber-500 font-mono">Pre-Seed</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-950 text-purple-400">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Startup JDs Available</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-slate-100 font-mono mt-0.5">
                  {isStatsLoading ? "..." : stats.totalJobs}
                </span>
                <span className="text-[9px] text-purple-400 font-mono">Active Postings</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Central Content Canvas */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {dataError && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-900 text-red-200 text-sm rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span>{dataError} - Please restart the development node.</span>
          </div>
        )}

        {/* TAB 1: TECH-TO-MARKET PLAYBOOKS */}
        {activeTab === "playbooks" && (
          <div>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-cyan-400" />
                  Multidisciplinary Skill & IP Playbooks
                </h2>
                <p className="text-sm text-slate-450 text-slate-400 mt-1">
                  Comprehensive commercialization tracks outlining technology transfer protocols, key physical milestones, and regulatory compliance patterns.
                </p>
              </div>

              {/* Node selector buttons */}
              <div className="flex flex-wrap gap-2">
                {Object.values(SubSector).map((node) => {
                  const getColors = (isActive: boolean) => {
                    if (!isActive) return "bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800";
                    if (node === SubSector.QUANTUM) return "bg-cyan-950/80 text-cyan-300 border border-cyan-500/50";
                    if (node === SubSector.BIOTECH) return "bg-emerald-950/80 text-emerald-300 border border-emerald-500/50";
                    if (node === SubSector.SPACE) return "bg-indigo-950/80 text-indigo-300 border border-indigo-500/50";
                    if (node === SubSector.CLIMATE) return "bg-amber-950/80 text-amber-300 border border-amber-500/50";
                    return "bg-rose-950/80 text-rose-300 border border-rose-500/50";
                  };

                  return (
                    <button
                      key={node}
                      onClick={() => setSelectedSubSector(node)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all uppercase font-mono ${getColors(selectedSubSector === node)}`}
                    >
                      {node.split(" & ")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left 2/3: Active Node Playbooks list */}
              <div className="lg:col-span-2 space-y-6">
                {playlists.filter(p => p.subSector === selectedSubSector).length === 0 ? (
                  <div className="p-12 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
                    <Building className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No primary playbooks registered in this sub-sector catalog yet.</p>
                    <p className="text-xs text-slate-500 mt-1">Our academic fellows are actively drafting playbooks for this segment.</p>
                  </div>
                ) : (
                  playlists
                    .filter(p => p.subSector === selectedSubSector)
                    .map((play) => (
                      <div key={play.id} className="glass-panel rounded-2xl p-6 border border-slate-800 hover:border-slate-700/80 transition-all">
                        <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-800/60">
                          <div>
                            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-900 text-slate-450 uppercase text-slate-400">
                              {play.subSector}
                            </span>
                            <h3 className="text-lg font-bold text-white mt-2 leading-snug">{play.title}</h3>
                          </div>
                          <span className="text-xs font-mono bg-slate-900/60 text-slate-550 border border-slate-800 px-2 py-1 rounded">
                            ID: {play.id}
                          </span>
                        </div>

                        <p className="text-sm text-slate-300 mt-4 leading-relaxed font-sans">{play.overview}</p>

                        {/* Milestones Steps */}
                        <div className="mt-6 space-y-5">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-500">Commercialization Milestones</h4>
                          <div className="relative border-l border-slate-800/80 pl-5 ml-2.5 space-y-6">
                            {play.milestones.map((mil, idx) => (
                              <div key={idx} className="relative">
                                {/* Dot */}
                                <div className="absolute -left-7.5 top-1 w-4 h-4 rounded-full bg-slate-950 border-2 border-emerald-500 flex items-center justify-center">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                </div>
                                <h5 className="text-xs font-mono text-emerald-400 font-semibold">{mil.phase}</h5>
                                <p className="text-xs text-slate-300 mt-1">{mil.description}</p>
                                <ul className="mt-2 space-y-1">
                                  {mil.actions.map((act, actIdx) => (
                                    <li key={actIdx} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                                      <span className="text-emerald-500 font-bold mt-0.5">›</span>
                                      <span>{act}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Regulatory & IP Block */}
                        <div className="mt-6 p-4 rounded-xl bg-slate-900/35 border border-slate-800/60 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="text-xs font-mono text-cyan-400 uppercase tracking-wide flex items-center gap-1">
                              <Shield className="w-3.5 h-3.5" />
                              IP Strategy Lock
                            </h5>
                            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{play.regulatoryOrIP.ipStrategy}</p>
                          </div>
                          <div>
                            <h5 className="text-xs font-mono text-slate-400 uppercase tracking-wide flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                              Required Standards
                            </h5>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {play.regulatoryOrIP.standards.map((std, stdIdx) => (
                                <span key={stdIdx} className="text-[10px] font-mono bg-slate-900 p-1.5 px-2.5 rounded border border-slate-800 text-slate-300">
                                  {std}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>

              {/* Right 1/3: Explaining and sector frameworks */}
              <div className="space-y-6">
                <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/30">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    How to read playbooks
                  </h3>
                  <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                    <p>
                      Traditional startup frameworks fail deep scientific ventures because physical timelines require long cycles of regulatory audits and laboratory validations before achieving a market-ready status.
                    </p>
                    <p>
                      Each Playbook is formulated by multidisciplinary experts bridging the gap between PhD university laboratories and industry.
                    </p>
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-400">
                      <span className="text-white font-semibold">Key Advantage:</span> Aggregating global standards early limits tech transition risk and aligns IP defense targets from Day One.
                    </div>
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-4">Quick Guidance Resources</h4>
                  <div className="space-y-3.5">
                    <a href="https://autm.net" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 transition">
                      <div>
                        <span className="text-xs font-medium text-slate-200 block">AUTM Licensing Manual</span>
                        <span className="text-[10px] text-slate-500">Learn standard Tech-Transfer Agreements</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500" />
                    </a>
                    <a href="https://www.wipo.int" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 transition">
                      <div>
                        <span className="text-xs font-medium text-slate-200 block">WIPO Patent Gateway</span>
                        <span className="text-[10px] text-slate-500">Verify global deeptech filing parameters</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PORTAL FOR DEEPTECH MATCHMAKING & CIRCULAR UPSKILLING */}
        {activeTab === "career" && (
          <div>
            {/* Header Description of the 3-Step Circular Pipeline */}
            <div className="mb-8 bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
              <div className="max-w-4xl">
                <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  <Zap className="w-6 h-6 text-emerald-400 animate-pulse" />
                  Deeptech Circular Matchmaking & Custom Upskilling Hub
                </h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed font-sans">
                  Welcome to our comprehensive research-to-market gateway. Our platform bridges the critical gap between exploratory science and commercial launch through a recursive three-step pipeline:
                </p>
                
                {/* Visual Pipeline Indicators */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4 mt-5 pt-4 border-t border-slate-900">
                  <div className="flex gap-3 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-slate-200 font-bold">Startup Job Portal</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-normal font-sans">Deeptech firms post rigid JDs tagged with required skills, Technology Readiness Levels (TRL), and operational bottlenecks.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-800 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-slate-200 font-bold">Research Profile Builder</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-normal font-sans">PhDs and deeptech experts register backgrounds, detailing lab competencies, scientific thesis focus, and market aspirations.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-800 text-purple-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-slate-200 font-bold">AI Upskilling Bridge</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-normal font-sans">Gemini runs predictive gap analyses comparing profile to JD requirements—generating a roadmap and recommending Playbook modules.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* STEP 1: Startup Job Posting Portal (col-span-4) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel rounded-2xl p-5 border border-slate-900 bg-slate-950/45 animate-fadeIn">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded bg-purple-500/10 border border-purple-500/20">
                        <Building className="w-4 h-4 text-purple-400" />
                      </div>
                      <h3 className="text-sm font-bold tracking-tight text-white font-sans">
                        [Step 1] Startup Job Portal
                      </h3>
                    </div>

                    <button
                      onClick={() => {
                        setShowAddJobForm(!showAddJobForm);
                        setJobSubmitSuccess(false);
                      }}
                      className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[10px] uppercase font-mono px-2 py-1 rounded-lg transition animate-pulse"
                    >
                      {showAddJobForm ? "Close Form" : "+ Post Role"}
                    </button>
                  </div>

                  {/* Infinite/Live Startup Job Posting Form */}
                  {showAddJobForm && (
                    <form onSubmit={handlePostJob} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 mb-4 space-y-3.5 text-xs">
                      <div>
                        <h4 className="font-mono text-[10px] text-purple-300 uppercase tracking-wider block mb-2 font-bold">
                          Register Deeptech Startup Requirement
                        </h4>
                        <label className="text-slate-400 block mb-1">Startup Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Aether Quantum Networks"
                          value={jobForm.startupName}
                          onChange={(e) => setJobForm({...jobForm, startupName: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1">Role Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Telemetry Architect"
                          value={jobForm.roleTitle}
                          onChange={(e) => setJobForm({...jobForm, roleTitle: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-slate-400 block mb-1 font-sans">Deeptech Category</label>
                          <select
                            value={jobForm.subSector}
                            onChange={(e) => setJobForm({...jobForm, subSector: e.target.value as SubSector})}
                            className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-purple-500"
                          >
                            {Object.values(SubSector).map(v => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1 font-sans">Target TRL (1-9) *</label>
                          <select
                            value={jobForm.targetTRL}
                            onChange={(e) => setJobForm({...jobForm, targetTRL: parseInt(e.target.value)})}
                            className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-purple-500"
                          >
                            <option value="1">TRL 1 - Basic Principles</option>
                            <option value="2">TRL 2 - Technology Formulation</option>
                            <option value="3">TRL 3 - Experimental Proof</option>
                            <option value="4">TRL 4 - Lab Component Validation</option>
                            <option value="5">TRL 5 - Model Sandbox Validation</option>
                            <option value="6">TRL 6 - Beta System Pilot</option>
                            <option value="7">TRL 7 - Space/Field Demonstration</option>
                            <option value="8">TRL 8 - Operational Qualification</option>
                            <option value="9">TRL 9 - Deployed Run</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1 font-mono text-[10px]">Job Description (Core Tasks)</label>
                        <textarea
                          rows={3}
                          placeholder="What will they build? Describe the technology..."
                          value={jobForm.description}
                          onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                          className="w-full bg-slate-955 bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1 font-mono text-[10px]">Skill Tags (Comma-separated)</label>
                        <input
                          type="text"
                          placeholder="Qiskit, Single-Photon Emitters, C++"
                          value={jobForm.requiredSkills}
                          onChange={(e) => setJobForm({...jobForm, requiredSkills: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1 font-mono text-[10px]">Operational Constraints / Bottlenecks</label>
                        <input
                          type="text"
                          placeholder="e.g. Packing laser waveguides inside 1U standard modules."
                          value={jobForm.operationalNeeds}
                          onChange={(e) => setJobForm({...jobForm, operationalNeeds: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-purple-500 hover:bg-purple-600 text-black font-semibold uppercase py-2 rounded-xl text-xs transition cursor-pointer"
                      >
                        Publish Detailed Startup JD
                      </button>
                    </form>
                  )}

                  {jobSubmitSuccess && (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-900/60 text-emerald-300 text-xs rounded-xl flex items-center gap-2 mb-4 animate-fadeIn">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span>Role registered successfully! Stats and rosters updated dynamically.</span>
                    </div>
                  )}

                  {/* Startup JDs List */}
                  <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
                    {jobs.map((job) => (
                      <div
                        key={job.id}
                        className={`p-4 rounded-xl border transition-all ${
                          selectedJobForAnalysis?.id === job.id
                            ? "bg-purple-950/20 border-purple-500 shadow-md shadow-purple-500/5"
                            : "bg-slate-900/25 hover:bg-slate-900/40 border-slate-900/60"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-sm font-bold text-white leading-tight">{job.roleTitle}</h4>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">{job.startupName}</p>
                          </div>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-purple-950/50 text-purple-400 border border-purple-950 uppercase font-mono tracking-wider font-semibold font-sans">
                            TRL {job.targetTRL}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-350 leading-relaxed line-clamp-3 mb-3 font-sans">
                          {job.description}
                        </p>

                        <div className="space-y-2 text-[11px] pb-3 border-b border-slate-900/50 mb-3">
                          <div>
                            <span className="text-slate-550 text-slate-500 font-mono text-[9px] block uppercase font-bold">Skills Demanded:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {job.requiredSkills.map((s, idx) => (
                                <span key={idx} className="bg-slate-950 border border-slate-900 text-slate-400 font-mono text-[10px] px-1.5 py-0.2 rounded hover:text-slate-200 transition">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          {job.operationalNeeds && (
                            <div>
                              <span className="text-slate-500 font-mono text-[9px] block uppercase font-bold">Foundry Bottleneck:</span>
                              <span className="text-slate-350 italic mt-0.5 block font-sans">{job.operationalNeeds}</span>
                            </div>
                          )}
                        </div>

                        {/* Match & Compare Action button */}
                        <button
                          onClick={() => handleRunGapAnalysis(job)}
                          disabled={isAnalyzingGap}
                          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-black text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 fill-black" />
                          <span>Compare & Run AI Bridge</span>
                        </button>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* STEP 2: Interactive Applicant Profile Builder (col-span-4) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel rounded-2xl p-5 border border-slate-900 bg-slate-950/40 animate-fadeIn">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-bold tracking-tight text-white font-sans">
                      [Step 2] Applicant Profile Builder
                    </h3>
                  </div>

                  {/* Sandbox Presets Booster */}
                  <div className="p-3 bg-slate-900/30 border border-slate-900 rounded-xl mb-4 text-xs font-sans">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono tracking-wider mb-2 font-bold select-none">
                      ⚡ PRESETS FOR SYSTEM TESTERS (Click to Quick-Load)
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          setActiveProfile({
                            id: "temp-applicant-1",
                            name: "Dr. Elena Rostova",
                            academicTitle: "Postdoctoral Fellow in Quantum Optics",
                            institution: "MIT Research Laboratory of Electronics",
                            subSector: SubSector.QUANTUM,
                            skills: ["QKD Protocols", "Single-Photon Emitters", "Interferometry", "Laser Waveguides"],
                            bio: "Developing stable single-photon generators on scalability-efficient chip-scale waveguides. Published on Nature Photonics.",
                            thesisFocus: "High-yield polarization stable quantum systems on chip waveguides",
                            careerAspirations: "Join deeptech scaleups or build a secure quantum network pipeline",
                            lookingFor: "Seeking system engineers and operators to run field pilot trials.",
                            avatarSeed: "elena"
                          });
                          setGapAnalysisResult(null);
                        }}
                        className={`p-1.5 text-left border rounded-lg text-[10.5px] leading-tight transition ${
                          activeProfile.name.includes("Elena")
                            ? "bg-emerald-950/20 border-emerald-500 text-emerald-300 font-medium"
                            : "bg-slate-950 border-slate-900 text-slate-450 hover:bg-slate-900"
                        }`}
                      >
                        Dr. Elena Rostova <br/>
                        <span className="text-[8.5px] text-slate-500 font-mono">MIT Optics (Quantum)</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveProfile({
                            id: "temp-applicant-2",
                            name: "Liam Chen",
                            academicTitle: "PhD Candidate in Gene Therapy Delivery Systems",
                            institution: "Stanford Bioengineering",
                            subSector: SubSector.BIOTECH,
                            skills: ["CRISPR-Cas12", "Lipid Nanoparticles", "Cell Culturing", "Transfection Yield Analysis"],
                            bio: "Developing non-toxic ionizable lipids for CRISPR transfection. Optimizing structural ratios under mammalian preclinical models.",
                            thesisFocus: "Optimization of multi-lipid encapsulation systems for delivery of mammalian CRISPR vectors",
                            careerAspirations: "Lead therapeutic delivery architectures and chemical pipelines at biotech startups",
                            lookingFor: "Seeking business developers and clinical pipeline operators.",
                            avatarSeed: "liam"
                          });
                          setGapAnalysisResult(null);
                        }}
                        className={`p-1.5 text-left border rounded-lg text-[10.5px] leading-tight transition ${
                          activeProfile.name.includes("Liam")
                            ? "bg-emerald-950/20 border-emerald-500 text-emerald-300 font-medium"
                            : "bg-slate-950 border-slate-900 text-slate-450 hover:bg-slate-900"
                        }`}
                      >
                        Liam Chen <br/>
                        <span className="text-[8.5px] text-slate-500 font-mono">Stanford Bio (Biotech)</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveProfile({
                            id: "temp-applicant-3",
                            name: "Sarah Jenkins",
                            academicTitle: "Lead Dynamics Researcher",
                            institution: "Caltech Aerospace Hub",
                            subSector: SubSector.SPACE,
                            skills: ["Orbital Telemetry", "FPGA Programming", "RF Satellite Systems", "Autonomy Control Loops"],
                            bio: "Focused on autonomous orbital maneuvers, trajectory state estimators, and satellite telemetry packages.",
                            thesisFocus: "Real-time non-linear ephemeris estimators for dense constellation operations",
                            careerAspirations: "Drive spacecraft navigation software systems at founding aerospace hubs",
                            lookingFor: "Seeking orbital sensor designers and aerospace founders.",
                            avatarSeed: "sarah"
                          });
                          setGapAnalysisResult(null);
                        }}
                        className={`p-1.5 text-left border rounded-lg text-[10.5px] leading-tight transition ${
                          activeProfile.name.includes("Sarah")
                            ? "bg-emerald-950/20 border-emerald-500 text-emerald-300 font-medium"
                            : "bg-slate-950 border-slate-900 text-slate-450 hover:bg-slate-900"
                        }`}
                      >
                        Sarah Jenkins <br/>
                        <span className="text-[8.5px] text-slate-500 font-mono">Caltech Aero (SpaceTech)</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveProfile({
                            id: "temp-applicant-4",
                            name: "Marcus Vance",
                            academicTitle: "Plasma Simulation Fellow",
                            institution: "Princeton Plasma Physics Lab",
                            subSector: SubSector.CLIMATE,
                            skills: ["Plasma Confinement", "High-Temp Superconductors", "COMSOL Multiphysics", "Stellarator Design"],
                            bio: "Modeling stellarator magnetic field lines to maximize beta-limit diagnostics and neutron confinement stability.",
                            thesisFocus: "Modeling beta limit confinement stability in multi-coil stellarator geometries",
                            careerAspirations: "Apply diagnostics and multiphysics modeling to commercial green fusion cells",
                            lookingFor: "Seeking magnetic coil manufacturers and pre-seed fusion capital networks.",
                            avatarSeed: "marcus"
                          });
                          setGapAnalysisResult(null);
                        }}
                        className={`p-1.5 text-left border rounded-lg text-[10.5px] leading-tight transition ${
                          activeProfile.name.includes("Marcus")
                            ? "bg-emerald-950/20 border-emerald-500 text-emerald-300 font-medium"
                            : "bg-slate-950 border-slate-900 text-slate-450 hover:bg-slate-900"
                        }`}
                      >
                        Marcus Vance <br/>
                        <span className="text-[8.5px] text-slate-500 font-mono">Princeton Physics (Climate)</span>
                      </button>
                    </div>
                  </div>

                  {/* Booster Option: Resume Translation Auto-fill helper */}
                  <details className="group mb-4 bg-emerald-950/5 border border-emerald-900/30 rounded-xl overflow-hidden text-xs font-sans">
                    <summary className="p-3 text-emerald-400 font-mono text-[10px] tracking-wider uppercase font-bold flex items-center justify-between cursor-pointer select-none">
                      <span>🧪 Resume AI Translation Booster</span>
                      <span className="text-slate-500 group-open:rotate-180 transition-transform font-bold">▼</span>
                    </summary>
                    <div className="p-3 border-t border-emerald-900/20 bg-slate-950/70 space-y-3">
                      <p className="text-[10px] text-slate-400">
                        Paste your raw academic thesis abstract or scientific curriculum vitae description below to auto-fill the profile builder fields instantly using our translation endpoints!
                      </p>
                      
                      <div>
                        <label className="block text-[9px] text-slate-500 uppercase mb-1">Target Sector Focus</label>
                        <select
                          value={translateSector}
                          onChange={(e) => setTranslateSector(e.target.value as SubSector)}
                          className="w-full bg-slate-900 border border-slate-800 text-slate-300 rounded px-2 py-1 text-[11px]"
                        >
                          {Object.values(SubSector).map(v => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>

                      <textarea
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste research paper abstract, CV summary, or lab notes..."
                        rows={4}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-600 rounded p-2 text-[11px] focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={handleTranslateResumeToProfile}
                        disabled={isTranslating}
                        className="w-full bg-emerald-500 text-black text-[10px] font-bold py-1.5 rounded transition uppercase hover:bg-emerald-600 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {isTranslating ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>AI Extracting Scientific Nodes...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 fill-black text-black" />
                            <span>Translate & Auto-Fill Builder</span>
                          </>
                        )}
                      </button>
                    </div>
                  </details>

                  {/* Fully Editable Form Fields for active profile builder */}
                  <div className="space-y-4 text-xs font-sans mt-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 block mb-1">Full Name</label>
                        <input
                          type="text"
                          value={activeProfile.name}
                          onChange={(e) => setActiveProfile({...activeProfile, name: e.target.value})}
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1">Ecosystem Sector</label>
                        <select
                          value={activeProfile.subSector}
                          onChange={(e) => setActiveProfile({...activeProfile, subSector: e.target.value as SubSector})}
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500"
                        >
                          {Object.values(SubSector).map(v => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 block mb-1">Academic Position</label>
                        <input
                          type="text"
                          value={activeProfile.academicTitle}
                          onChange={(e) => setActiveProfile({...activeProfile, academicTitle: e.target.value})}
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1">Institution / Facility</label>
                        <input
                          type="text"
                          value={activeProfile.institution}
                          onChange={(e) => setActiveProfile({...activeProfile, institution: e.target.value})}
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Scientific Bio & Core Work</label>
                      <textarea
                        rows={2}
                        value={activeProfile.bio}
                        onChange={(e) => setActiveProfile({...activeProfile, bio: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500 font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 block mb-1">PhD Thesis Core Focus</label>
                        <input
                          type="text"
                          value={activeProfile.thesisFocus || ""}
                          onChange={(e) => setActiveProfile({...activeProfile, thesisFocus: e.target.value})}
                          placeholder="e.g. Single-photon waveguides research"
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1">Career Aspirations</label>
                        <input
                          type="text"
                          value={activeProfile.careerAspirations || ""}
                          onChange={(e) => setActiveProfile({...activeProfile, careerAspirations: e.target.value})}
                          placeholder="e.g. Lead deeptech scaleups or build products"
                          className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">My Technical Lab Skills (Comma-separated)</label>
                      <input
                        type="text"
                        value={activeProfile.skills.join(", ")}
                        onChange={(e) => setActiveProfile({
                          ...activeProfile,
                          skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean)
                        })}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-sans">Synergy Request (Looking For)</label>
                      <input
                        type="text"
                        value={activeProfile.lookingFor || ""}
                        onChange={(e) => setActiveProfile({...activeProfile, lookingFor: e.target.value})}
                        placeholder="e.g. Hardware operators, biobusiness developers..."
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await fetch("/api/ecosystem/talents", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(activeProfile)
                          });
                          if (res.ok) {
                            const registeredData = await res.json();
                            setTalents(prev => {
                              if (prev.some(t => t.name === registeredData.name)) return prev;
                              return [...prev, registeredData];
                            });
                            setStats(prev => ({ ...prev, registeredTalent: prev.registeredTalent + 1 }));
                            alert("Success: Profile saved to persistent expert catalogue! Real-time synergy directories re-seeded.");
                          } else {
                            throw new Error();
                          }
                        } catch {
                          alert("Profile updated in local sandbox state. Ready to run comparative gap analyses.");
                        }
                      }}
                      className="w-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-center tracking-wide block py-2.5 rounded-xl uppercase font-bold hover:bg-emerald-500/20 transition-all cursor-pointer text-xs"
                    >
                      Save Profile & Join Directory
                    </button>
                  </div>
                </div>
              </div>

              {/* STEP 3: AI-Driven Gap Analysis & Playbook Bridge (col-span-4) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel rounded-2xl p-5 border border-slate-905 bg-slate-950/45 animate-fadeIn text-xs font-sans">
                  <div className="flex items-center gap-2 mb-4 font-sans">
                    <div className="p-1.5 rounded bg-purple-500/10 border border-purple-500/20">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                    </div>
                    <h3 className="text-sm font-bold tracking-tight text-white font-sans">
                      [Step 3] AI-Driven Gap Analysis Bridge
                    </h3>
                  </div>

                  {/* Empty State placeholder */}
                  {!isAnalyzingGap && !gapAnalysisResult && (
                    <div className="p-8 text-center border border-dashed border-slate-900 rounded-2xl bg-slate-900/10 space-y-4">
                      <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-550 animate-pulse">
                        <Sparkles className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
                          Ecosystem Matcher Standby
                        </h4>
                        <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed mt-1.5 font-sans">
                          Choose any startup job posting on the left in <strong className="text-purple-400 font-medium">Step 1</strong> and click <strong className="text-emerald-400 font-medium">"Compare & Run AI Bridge"</strong> to trigger real-time Gemini alignment scoring, identify critical gaps, and auto-recommend playbook milestones.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Real-time Loading animation */}
                  {isAnalyzingGap && (
                    <div className="p-8 text-center border border-slate-905 bg-slate-905/20 rounded-2xl space-y-4">
                      <Loader2 className="w-8 h-8 animate-spin text-purple-400 mx-auto" />
                      <div className="space-y-1.5 text-center">
                        <span className="text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-widest block animate-pulse">
                          INTELLIGENT RECURSIVE BRIDGE
                        </span>
                        <div className="text-[10px] text-left font-mono bg-slate-950 border border-slate-900 p-2.5 rounded-lg text-slate-400 space-y-1 mt-3 leading-relaxed">
                          <p className="text-purple-400">➜ Mapping applicant thesis: "{activeProfile.thesisFocus?.slice(0, 30)}..."</p>
                          <p className="text-emerald-400">➜ Analyzing JD target TRL: TRL {selectedJobForAnalysis?.targetTRL}</p>
                          <p className="text-cyan-400">➜ Fetching relevant Sub-Sector Playbooks...</p>
                          <p className="text-pink-400 animate-pulse">➜ Computing alignment scores via Google Gemini...</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Report Card Render */}
                  {!isAnalyzingGap && gapAnalysisResult && selectedJobForAnalysis && (
                    <div className="space-y-4 animate-fadeIn">
                      
                      {/* Metric Circle Indicator */}
                      <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl text-center space-y-2">
                        <div className="relative inline-flex items-center justify-center p-3 rounded-full bg-slate-955 bg-slate-955 border-2 border-slate-900 shadow-md">
                          <span className="text-2xl font-bold font-mono text-emerald-400">
                            {gapAnalysisResult.matchScore}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-550 block uppercase tracking-wider font-bold">
                            Ecosystem Alignment Index
                          </span>
                          <span className="text-xs font-bold text-slate-205 text-slate-200 mt-0.5 block">
                            {gapAnalysisResult.matchScore >= 80 
                              ? "✓ High Scientific & Operational Synergy" 
                              : gapAnalysisResult.matchScore >= 60 
                              ? "⚡ Moderate Alignment - Playbooks Recommended" 
                              : "⚠ High Engineering Barriers"}
                          </span>
                        </div>
                      </div>

                      {/* Gaps Found */}
                      <div className="space-y-2 font-sans">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-wider font-bold">
                          ⚠ Identified Scientific-to-Commercial Gaps:
                        </span>
                        <div className="space-y-1.5">
                          {gapAnalysisResult.identifiedGaps.map((gap, idx) => (
                            <div key={idx} className="flex gap-2 items-start p-2.5 rounded-lg bg-red-950/15 border border-red-900/30 text-red-200">
                              <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                              <span className="leading-relaxed text-[11px] font-sans">{gap}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recommended playbooks (Circular Linkage) */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-wider font-bold">
                          📖 Recommended Skill & IP Playbooks:
                        </span>
                        
                        <div className="space-y-2">
                          {gapAnalysisResult.recommendedPlaybooks.map((p, idx) => (
                            <div key={idx} className="p-3 bg-cyan-950/10 border border-cyan-900/30 rounded-lg text-xs font-sans">
                              <div className="flex justify-between items-start mb-1.5 text-xs">
                                <span className="font-bold text-cyan-300 block leading-tight font-sans">{p.playbookTitle}</span>
                                <span className="text-[8px] font-mono bg-cyan-950 text-cyan-400 p-0.5 rounded border border-cyan-900 shrink-0 uppercase tracking-wider font-bold">
                                  Recommend Module
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-350 leading-relaxed mb-3">
                                {p.reason}
                              </p>
                              
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab("playbooks");
                                  setSelectedSubSector(selectedJobForAnalysis.subSector);
                                }}
                                className="w-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-mono py-1 rounded-md text-[10px] uppercase font-bold transition flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                              >
                                <span>Go to Playbook Room</span>
                                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Dynamic Playbook Actions Roadmap */}
                      <div className="space-y-2 font-mono">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-wider font-bold">
                          🚀 Personalized Action Steps to Bridge Requirements:
                        </span>
                        <div className="space-y-1.5 font-sans">
                          {gapAnalysisResult.customUpskillingRoadmap.map((step, idx) => (
                            <div key={idx} className="flex gap-2 items-center text-[10.5px] p-2 bg-slate-900/50 border border-slate-900 rounded-lg text-slate-200 animate-fadeIn">
                              <span className="text-emerald-400 font-bold bg-slate-950 px-1.5 py-0.2 rounded shrink-0">
                                {idx + 1}
                              </span>
                              <span className="line-clamp-2 leading-relaxed font-mono">{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Mentorship Tips */}
                      <div className="p-3 bg-slate-900/40 border border-slate-900 rounded-xl leading-relaxed text-xs">
                        <span className="text-[10px] font-mono text-slate-550 block uppercase tracking-wider mb-1 font-bold">
                          💬 DeepTech Founding Mentorship Advice:
                        </span>
                        <p className="text-slate-300 text-[11px] italic font-sans animate-fadeIn">
                          "{gapAnalysisResult.careerGuidance}"
                        </p>
                      </div>

                    </div>
                  )}

                  {/* Fallback warning indicating bypass state */}
                  {gapAnalysisResult && gapAnalysisResult.isFallback && (
                    <div className="mt-3 text-[9px] font-mono text-slate-550 border-t border-slate-900/60 pt-3 text-center select-none animate-pulse">
                      * Running in Local Sandbox mode. Activate 'GEMINI_API_KEY' in Settings to trigger live customized AI generation.
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MATCHING & GRANTS SANDBOX */}
        {activeTab === "sandbox" && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                Co-Founder Match Simulator & Pre-Seed Grant Generator
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                A sub-sector agnostic sandbox to test deeptech business ideas, simulate synergy scores against registered PhDs, and draft physical grant proposals.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* LEFT COLUMN: Co-Founder Matching sandbox */}
              <div className="space-y-6">
                <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/20">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-300 mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                    Venture Synergy & Match Sandbox
                  </h3>

                  <form onSubmit={handleCoFounderMatching} className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Sector Target</label>
                      <select
                        value={matchSector}
                        onChange={(e) => setMatchSector(e.target.value as SubSector)}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
                      >
                        {Object.values(SubSector).map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Describe your DeepTech Startup Idea</label>
                      <textarea
                        value={matchProjectIdea}
                        onChange={(e) => setMatchProjectIdea(e.target.value)}
                        placeholder="E.g., An automated LEO collision controller that runs light telemetry checks and launches micro-watt electric thrusters to dodge space garbage."
                        rows={4}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 placeholder:text-slate-500 rounded-xl px-3 py-2 text-xs focus:outline-none font-sans"
                        required
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Target Co-Founder Tech Stack (Optional)</label>
                      <input
                        type="text"
                        value={matchDesiredSkills}
                        onChange={(e) => setMatchDesiredSkills(e.target.value)}
                        placeholder="E.g., RF telemetry, COMSOL dynamics, Space Law"
                        className="w-full bg-slate-900 border border-slate-800 text-slate-200 placeholder:text-slate-500 rounded-xl px-3 py-2 text-xs focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isMatching}
                      className="w-full bg-cyan-500 hover:bg-cyan-650 hover:bg-cyan-600 disabled:bg-slate-800 text-black font-semibold text-xs py-2.5 px-4 rounded-xl transition flex justify-center items-center gap-1.5"
                    >
                      {isMatching ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-black" />
                          <span>AI Scanning Scientific Synergy Vectors...</span>
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 text-black" />
                          <span>Search Match Compatibility</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Match Sandbox Result */}
                {matchResult && (
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-500/20 bg-slate-900/50 animate-fadeIn space-y-5">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-850">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase font-semibold">
                        Compatible co-founder recommendations
                      </span>
                      <span className="text-xs text-cyan-400 font-mono">Matched</span>
                    </div>

                    {matchResult.matches.map((match, idx) => {
                      const peerInfo = talents.find(t => t.id === match.talentId);
                      return (
                        <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-3">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <h4 className="text-sm font-bold text-white">{peerInfo?.name || "Independent Scholar"}</h4>
                              <p className="text-[10px] text-slate-400">{peerInfo?.academicTitle}</p>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-lg font-mono font-bold text-cyan-400">{match.matchScore}%</span>
                              <span className="text-[9px] text-slate-500 font-mono uppercase">Compatibility Match</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{match.synergySummary}</p>

                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-850 text-xs text-emerald-400 flex items-start gap-1.5">
                            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-slate-450 text-slate-400 font-mono text-[10px] block uppercase">Next Concrete Action:</strong>
                              {match.concreteFirstStep}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-850 space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wide block">Bottleneck Risk Assessment</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{matchResult.sandboxVentureAnalysis}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Grant listing and outline generator */}
              <div className="space-y-6">
                {/* Seeded Grant Aggregate Box */}
                <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/10 space-y-4">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    DeepTech Pre-Seed Grants & Fellowship Aggregator
                  </h3>

                  <div className="space-y-3">
                    {grants.map((gr) => (
                      <div
                        key={gr.id}
                        onClick={() => setSelectedGrantId(gr.id)}
                        className={`p-3.5 rounded-xl border transition cursor-pointer text-xs space-y-1.5 ${
                          selectedGrantId === gr.id
                            ? "bg-amber-950/20 border-amber-500/50"
                            : "bg-slate-900/40 border-slate-900 hover:border-slate-850"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <h4 className="font-bold text-white text-xs">{gr.title}</h4>
                          <span className="text-amber-400 font-mono shrink-0 bg-slate-950 p-1 px-1.5 rounded">{gr.amount}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">{gr.description}</p>
                        <div className="flex justify-between text-[10px] text-slate-500 font-mono pt-1">
                          <span>By: {gr.funder}</span>
                          <span>Deadline: {gr.deadline}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proposals drafting assistant */}
                {selectedGrantId && (
                  <div className="glass-panel p-6 rounded-2xl border border-slate-800 bg-slate-900/20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-1 rounded bg-amber-500/10 border border-amber-500/25">
                        <FileText className="w-4 h-4 text-amber-500" />
                      </div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300">
                        AI Proposal outline builder
                      </h4>
                    </div>

                    <form onSubmit={handleDraftProposal} className="space-y-4">
                      <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                        Filing for: <strong className="text-white">{grants.find(g => g.id === selectedGrantId)?.title}</strong>. Draft a detailed experimental workflow for programmatic reviewers.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-400 mb-1">Company / Team Identifier</label>
                          <input
                            type="text"
                            value={grantApplicantName}
                            onChange={(e) => setGrantApplicantName(e.target.value)}
                            placeholder="QuantumShield Labs"
                            className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Grant Target Sector</label>
                          <input
                            type="text"
                            disabled
                            value={grants.find(g => g.id === selectedGrantId)?.subSector || "DeepTech"}
                            className="w-full bg-slate-950 border border-slate-855 rounded-lg p-2 focus:outline-none text-slate-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Abstract Proposal Focus / Innovation Statement</label>
                        <textarea
                          value={grantProjectIdea}
                          onChange={(e) => setGrantProjectIdea(e.target.value)}
                          placeholder="E.g., QuantumShield is building single-photon cryogenic fiber switches that achieve optical channel hopping speeds in micro-seconds to evade eavesdroppers."
                          rows={3}
                          className="w-full bg-slate-900 border border-slate-850 text-slate-200 placeholder:text-slate-500 rounded-lg px-3 py-2 text-xs focus:outline-none"
                          required
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        disabled={isDraftingProposal}
                        className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 text-black font-semibold text-xs py-2 px-4 rounded-xl transition flex justify-center items-center gap-1.5"
                      >
                        {isDraftingProposal ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-black" />
                            <span>AI Formatting Scientific Outline...</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 text-black" />
                            <span>Generate Proposal Technical Structure</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                )}

                {/* Proposal Markdown view output */}
                {draftedProposal && (
                  <div className="glass-panel p-6 rounded-2xl border-2 border-amber-500/20 bg-slate-900/50 font-sans text-xs text-slate-350 animate-fadeIn space-y-4">
                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-850">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase font-semibold">
                        Proposal Draft Output
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono font-medium">Ready</span>
                    </div>

                    <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed font-sans space-y-4 overflow-y-auto max-h-96 pr-2">
                      <pre className="whitespace-pre-wrap font-sans text-xs bg-slate-950 p-4 rounded-xl border border-slate-900 text-slate-200 leading-relaxed">
                        {draftedProposal.proposalMarkdown}
                      </pre>
                    </div>

                    <div className="p-3 bg-amber-950/20 rounded-xl border border-amber-500/30 text-[10px] text-slate-400 leading-normal">
                      Note: Reviewer bodies evaluate proposals strictly on physical feasibility, scientific uniqueness, and commercial paths. Use AUTM compliance checklists in the Playbooks view to further verify licensing.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Primary Footer */}
      <footer className="border-t border-slate-900 mt-20 py-8 px-6 bg-slate-950/60 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>DeepTech Ecosystem Platform © 2026. All Rights Reserved.</p>
          <div className="flex gap-4 font-mono font-medium">
            <span className="text-[10px] text-emerald-400">● Core Node: Running (Port 3000)</span>
            <span className="text-[10px] text-cyan-400">● DB Session State Store: In-Memory</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
