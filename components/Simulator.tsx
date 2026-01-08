
import React, { useState, useEffect, useMemo } from 'react';
import { Voter, Candidate, PollStatus, Constituency } from '../types';
import { GoogleGenAI } from "@google/genai";

type DashboardTab = 'SETUP' | 'BALLOT' | 'ANALYTICS';

const CONSTITUENCIES: { id: Constituency; label: string }[] = [
  { id: 'NORTH_INDIA', label: 'Northern Region (Delhi, Punjab, HR, JK, etc.)' },
  { id: 'SOUTH_INDIA', label: 'Southern Region (TN, KL, KA, AP, TS)' },
  { id: 'EAST_INDIA', label: 'Eastern Region (WB, BR, OR, JH)' },
  { id: 'WEST_INDIA', label: 'Western Region (MH, GJ, RJ, GA)' },
  { id: 'CENTRAL_INDIA', label: 'Central Region (MP, CH, UP)' },
  { id: 'NORTHEAST_INDIA', label: 'North-Eastern Region (Seven Sisters)' },
];

const Confetti: React.FC = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 4}s`,
      color: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899'][Math.floor(Math.random() * 5)],
      size: `${Math.random() * 8 + 4}px`,
    }));
  }, []);

  return (
    <>
      {particles.map(p => (
        <div 
          key={p.id} 
          className="confetti-particle"
          style={{
            left: p.left,
            animationDelay: p.delay,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px'
          }}
        />
      ))}
    </>
  );
};

export const Simulator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('SETUP');
  const [pollStatus, setPollStatus] = useState<PollStatus>(PollStatus.UPCOMING);
  const [voters, setVoters] = useState<Map<string, Voter>>(new Map());
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  
  // States for simulated voting process
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [isProcessingVote, setIsProcessingVote] = useState(false);
  const [isRecounting, setIsRecounting] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  
  // Registration Inputs
  const [voterName, setVoterName] = useState("");
  const [voterAge, setVoterAge] = useState<string>("");
  const [voterDob, setVoterDob] = useState("");
  const [voterGender, setVoterGender] = useState("");
  const [voterFatherName, setVoterFatherName] = useState("");
  const [voterConstituency, setVoterConstituency] = useState<Constituency | "">("");
  const [nextVoterId, setNextVoterId] = useState(1001);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  
  // Candidate Inputs
  const [candName, setCandName] = useState("");
  const [candParty, setCandParty] = useState("");
  const [candConstituency, setCandConstituency] = useState<Constituency | "">("");
  const [candLogo, setCandLogo] = useState<string | null>(null);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  
  // Portal Inputs
  const [authId, setAuthId] = useState("");
  const [selectedCand, setSelectedCand] = useState<string>("");
  const [voterSearchTerm, setVoterSearchTerm] = useState("");

  // Modals
  const [viewingVoterSlip, setViewingVoterSlip] = useState<Voter | null>(null);

  const calculateAge = (dobString: string): string => {
    if (!dobString) return "";
    const today = new Date();
    const birthDate = new Date(dobString);
    if (isNaN(birthDate.getTime())) return "";
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age >= 0 ? age.toString() : "0";
  };

  useEffect(() => {
    if (voterDob) setVoterAge(calculateAge(voterDob));
  }, [voterDob]);

  const handleRegisterVoter = (e: React.FormEvent) => {
    e.preventDefault();
    if (pollStatus !== PollStatus.UPCOMING) {
      setRegistrationError("Registration is closed during live or ended elections.");
      return;
    }
    if (!voterName || !voterAge || !voterDob || !voterGender || !voterFatherName || !voterConstituency) {
      setRegistrationError("All fields including Indian Region are required.");
      return;
    }
    if (parseInt(voterAge) < 18) {
      setRegistrationError("Minimum voting age in India is 18.");
      return;
    }
    const id = nextVoterId.toString();
    const newVoter: Voter = {
      id, name: voterName, age: parseInt(voterAge), dob: voterDob,
      gender: voterGender, fatherName: voterFatherName,
      constituency: voterConstituency as Constituency, hasVoted: false
    };
    setVoters(new Map(voters.set(id, newVoter)));
    setNextVoterId(prev => prev + 1);
    setViewingVoterSlip(newVoter); // Show slip immediately
    setVoterName(""); setVoterAge(""); setVoterDob(""); setVoterGender(""); setVoterFatherName(""); setVoterConstituency(""); setRegistrationError(null);
  };

  const generateAILogo = async () => {
    if (!candParty) return;
    setIsGeneratingLogo(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `A formal, circular political emblem logo for "${candParty}" party in India. Simple minimalist design, symbolic, high contrast, white background.` }] }
      });
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setCandLogo(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (e) { console.error(e); } finally { setIsGeneratingLogo(false); }
  };

  const handleRegisterCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candName || !candParty || !candConstituency) return;
    const newCand: Candidate = {
      id: '0x' + Math.random().toString(16).slice(2, 6).toUpperCase(),
      name: candName, party: candParty, logo: candLogo || undefined,
      constituency: candConstituency as Constituency, voteCount: 0
    };
    setCandidates(prev => [...prev, newCand]);
    setCandName(""); setCandParty(""); setCandConstituency(""); setCandLogo(null);
  };

  const handleVoteSubmission = async () => {
    const voter = voters.get(authId);
    if (!voter || voter.hasVoted || pollStatus !== PollStatus.LIVE) return;

    // Phase 1: Biometric Simulation
    setIsBiometricScanning(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsBiometricScanning(false);

    // Phase 2: Processing
    setIsProcessingVote(true);
    const steps = ["Hashing Voter ID...", "Validating Aadhaar Node...", "Recording Vote in Secure Ledger...", "Blockchain Confirmed"];
    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i);
      await new Promise(r => setTimeout(r, 800));
    }

    // Phase 3: Finalize
    const newCands = candidates.map(c => c.id === selectedCand ? { ...c, voteCount: c.voteCount + 1 } : c);
    setCandidates(newCands);
    setVoters(new Map(voters.set(authId, { ...voter, hasVoted: true })));
    setIsProcessingVote(false);
    setShowSuccessToast(true);
    setAuthId(""); setSelectedCand("");
    setTimeout(() => setShowSuccessToast(false), 4000);
  };

  const handleRecount = async () => {
    setIsRecounting(true);
    setProcessingStep(0);
    const steps = ["Initializing Recount...", "Traversing Candidate Registry...", "Summing Secure Ledger Nodes...", "Audit Complete"];
    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i);
      await new Promise(r => setTimeout(r, 600));
    }
    setIsRecounting(false);
  };

  const turnout = voters.size > 0 ? (Array.from(voters.values()).filter(v => v.hasVoted).length / voters.size) * 100 : 0;
  
  const currentVoter = voters.get(authId);
  const filteredCandidates = candidates.filter(c => currentVoter ? c.constituency === currentVoter.constituency : true);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-10 space-y-8 animate-in fade-in duration-700 relative">
      
      {/* SUCCESS TOAST */}
      {showSuccessToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] bg-emerald-600 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-10 duration-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          <span className="text-sm font-black uppercase tracking-widest">Vote Registered Successfully</span>
        </div>
      )}

      {/* OVERLAYS: BIOMETRIC, PROCESSING, RECOUNTING */}
      {(isBiometricScanning || isProcessingVote || isRecounting) && (
        <div className="fixed inset-0 z-[400] bg-slate-900/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
          {isBiometricScanning ? (
            <div className="space-y-8">
              <div className="relative w-32 h-32 mx-auto">
                 <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full animate-ping"></div>
                 <div className="relative w-full h-full bg-indigo-600/20 rounded-full flex items-center justify-center text-indigo-500 border-2 border-indigo-500/50">
                    <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                 </div>
                 <div className="absolute top-0 left-0 w-full h-1 bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.8)] animate-[scan_2s_infinite]"></div>
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-widest">Scanning Biometric ID...</h3>
              <p className="text-slate-400 font-bold text-xs uppercase">Identity Verification in Progress</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${(processingStep + 1) * 25}%` }}></div>
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-widest animate-pulse">
                {isRecounting 
                  ? ["Initializing Recount...", "Traversing Candidate Registry...", "Summing Secure Ledger Nodes...", "Audit Complete"][processingStep]
                  : ["Hashing Voter ID...", "Validating Aadhaar Node...", "Recording Vote in Secure Ledger...", "Blockchain Confirmed"][processingStep]
                }
              </h3>
              {isRecounting && <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">Auditing Linked List and Hash Table Nodes</p>}
            </div>
          )}
        </div>
      )}

      {/* Header & Poll Control */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Election HQ (India)</h2>
          <div className="flex items-center gap-3 mt-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${
              pollStatus === PollStatus.LIVE ? 'bg-rose-500 text-white animate-pulse' : 
              pollStatus === PollStatus.ENDED ? 'bg-slate-800 text-white' : 'bg-amber-500 text-white'
            }`}>
              {pollStatus}
            </span>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Poll ID: #IN-ELEC-2024</p>
          </div>
        </div>

        <div className="flex bg-white p-2 rounded-3xl border border-slate-200 shadow-sm gap-1">
          {Object.values(PollStatus).map(status => (
            <button
              key={status}
              onClick={() => setPollStatus(status)}
              className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                pollStatus === status ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Set {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Registered Indian Voters', value: voters.size, sub: 'Verified Citizens' },
          { label: 'Voter Turnout', value: `${turnout.toFixed(1)}%`, sub: 'Active Participation' },
          { label: 'Nominated Candidates', value: candidates.length, sub: 'Across 6 Major Regions' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/20">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-4xl font-black text-slate-900">{stat.value}</p>
            <p className="text-[10px] font-bold text-indigo-500 uppercase mt-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-2 rounded-[2rem] border border-slate-200 shadow-sm w-fit gap-1 mx-auto lg:mx-0">
        {[
          { id: 'SETUP', label: '1. Registration', icon: '📝' },
          { id: 'BALLOT', label: '2. Vote Portal', icon: '🗳️' },
          { id: 'ANALYTICS', label: '3. Real-time Results', icon: '📈' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as DashboardTab)}
            className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all ${
              activeTab === tab.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50'
            }`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      <main className="bg-white rounded-[3.5rem] border border-slate-200 shadow-2xl shadow-slate-200/40 min-h-[600px] overflow-hidden relative">
        {/* Confetti Animation when poll ends and on analytics tab */}
        {activeTab === 'ANALYTICS' && pollStatus === PollStatus.ENDED && <Confetti />}

        {/* TAB 1: SETUP */}
        {activeTab === 'SETUP' && (
          <div className="p-8 lg:p-14 grid grid-cols-1 lg:grid-cols-2 gap-16 animate-in slide-in-from-bottom-4 duration-500 relative z-10">
            <section className="space-y-8">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Voter Enrollment</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {pollStatus === PollStatus.UPCOMING ? 'Registration Phase: OPEN' : 'Registration Phase: CLOSED'}
                </p>
              </div>

              <form onSubmit={handleRegisterVoter} className={`space-y-4 ${pollStatus !== PollStatus.UPCOMING ? 'opacity-30 pointer-events-none' : ''}`}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">Full Name</label>
                    <input type="text" value={voterName} onChange={e => setVoterName(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold focus:bg-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">Father's Name</label>
                    <input type="text" value={voterFatherName} onChange={e => setVoterFatherName(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold focus:bg-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">DOB (Age 18+)</label>
                    <input type="date" value={voterDob} onChange={e => setVoterDob(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">Indian Region</label>
                    <select value={voterConstituency} onChange={e => setVoterConstituency(e.target.value as Constituency)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold">
                      <option value="">Select Region</option>
                      {CONSTITUENCIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">Gender</label>
                    <select value={voterGender} onChange={e => setVoterGender(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold">
                      <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                    </select>
                   </div>
                   <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-2 tracking-widest">Calculated Age</label>
                    <input type="text" value={voterAge} readOnly className="w-full px-6 py-4 rounded-2xl bg-slate-100 text-indigo-600 text-sm font-black" />
                   </div>
                </div>

                {registrationError && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest ml-2">{registrationError}</p>}
                
                <button className="w-full py-5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-3xl hover:bg-black transition-all shadow-xl active:scale-95">
                  Confirm Digital Identity
                </button>
              </form>

              {pollStatus !== PollStatus.UPCOMING && (
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 border-dashed text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registration Frozen for Active Polls</p>
                </div>
              )}
            </section>

            <section className="space-y-8">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Candidate Nomination</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enroll political participants by region</p>
              </div>

              <form onSubmit={handleRegisterCandidate} className="space-y-4">
                <div className="flex gap-6 items-start">
                  <div className="relative shrink-0">
                    <div className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-slate-100 flex items-center justify-center overflow-hidden transition-all hover:border-indigo-500">
                      {candLogo ? <img src={candLogo} className="w-full h-full object-cover" /> : <div className="text-[10px] font-black text-slate-300">LOGO</div>}
                      <input type="file" accept="image/*" onChange={(e) => {
                         const file = e.target.files?.[0];
                         if (file) {
                           const r = new FileReader(); r.onloadend = () => setCandLogo(r.result as string); r.readAsDataURL(file);
                         }
                      }} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                    <button type="button" onClick={generateAILogo} className="w-full mt-2 text-[8px] font-black uppercase text-indigo-500 hover:text-indigo-600 transition-colors">
                       {isGeneratingLogo ? 'AI Engraving...' : 'Use AI Symbol'}
                    </button>
                  </div>
                  <div className="flex-1 space-y-4">
                    <input type="text" placeholder="Candidate Name" value={candName} onChange={e => setCandName(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold" />
                    <input type="text" placeholder="Party / Movement" value={candParty} onChange={e => setCandParty(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold" />
                    <select value={candConstituency} onChange={e => setCandConstituency(e.target.value as Constituency)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold">
                      <option value="">Select Candidate Region</option>
                      {CONSTITUENCIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>
                </div>
                <button className="w-full py-5 bg-indigo-600 text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-3xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
                  Seal Nomination
                </button>
              </form>
            </section>
          </div>
        )}

        {/* TAB 2: BALLOT */}
        {activeTab === 'BALLOT' && (
          <div className="p-8 lg:p-14 space-y-12 animate-in slide-in-from-right-4 duration-500 relative z-10">
            {pollStatus !== PollStatus.LIVE ? (
              <div className="py-24 text-center space-y-6">
                 <div className="w-24 h-24 bg-slate-100 rounded-[2.5rem] flex items-center justify-center text-slate-400 mx-auto">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-3xl font-black text-slate-900">Voting is Disabled</h3>
                    <p className="text-slate-500 font-medium">Poll status must be set to <b>LIVE</b> for the Indian National Elections.</p>
                 </div>
              </div>
            ) : (
              <>
                <header className="flex flex-col lg:flex-row justify-between items-end gap-6 border-b border-slate-100 pb-10">
                  <div className="space-y-2">
                    <h3 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">Voting Terminal</h3>
                    <p className="text-slate-500 font-medium">Identify yourself using your Allotted Voter ID.</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Digital ID</label>
                    <input type="text" placeholder="####" value={authId} onChange={e => setAuthId(e.target.value)} className="w-48 block px-6 py-4 rounded-2xl border-2 border-indigo-100 bg-indigo-50/50 text-xl font-black focus:bg-white focus:border-indigo-600 outline-none transition-all" />
                  </div>
                </header>

                {currentVoter ? (
                  <div className="space-y-10 animate-in zoom-in-95 duration-500">
                    <div className="p-6 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                             <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                          </div>
                          <div>
                            <p className="text-xs font-black text-emerald-800 uppercase tracking-widest leading-none">Verified Identity</p>
                            <p className="text-lg font-black text-emerald-900 leading-tight">{currentVoter.name}</p>
                          </div>
                       </div>
                       <div className="text-right">
                         <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Registered Region</p>
                         <p className="text-sm font-black text-emerald-900">{CONSTITUENCIES.find(c => c.id === currentVoter.constituency)?.label}</p>
                       </div>
                    </div>

                    {currentVoter.hasVoted ? (
                      <div className="py-20 text-center space-y-4">
                        <p className="text-4xl">✅</p>
                        <h4 className="text-2xl font-black text-slate-800">Your Ballot is Recorded</h4>
                        <p className="text-slate-500 font-medium">Thank you for participating in the largest democracy.</p>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {filteredCandidates.length === 0 ? (
                            <div className="col-span-2 py-12 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                              <p className="text-slate-400 font-black uppercase tracking-widest">No candidates found for your region</p>
                            </div>
                          ) : (
                            filteredCandidates.map(c => (
                              <button 
                                key={c.id} 
                                onClick={() => setSelectedCand(c.id)}
                                className={`p-6 rounded-[2.5rem] border-2 text-left transition-all flex items-center gap-6 relative group ${
                                  selectedCand === c.id ? 'border-indigo-600 bg-indigo-50/50 shadow-xl' : 'border-slate-50 bg-slate-50/50 hover:border-slate-200'
                                }`}
                              >
                                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 overflow-hidden flex items-center justify-center">
                                  {c.logo ? <img src={c.logo} className="w-full h-full object-cover" /> : <div className="text-[10px] font-black text-slate-200">??</div>}
                                </div>
                                <div className="flex-1">
                                  <p className="text-xl font-black text-slate-800 leading-tight">{c.name}</p>
                                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">{c.party}</p>
                                </div>
                                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                                  selectedCand === c.id ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 opacity-0 group-hover:opacity-100'
                                }`}>
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                        <button 
                          onClick={handleVoteSubmission} 
                          disabled={!selectedCand}
                          className="w-full py-6 bg-indigo-600 text-white text-xs font-black uppercase tracking-[0.5em] rounded-[2rem] hover:bg-indigo-700 disabled:opacity-20 shadow-2xl transition-all"
                        >
                          Cast Official Regional Ballot
                        </button>
                      </div>
                    )}
                  </div>
                ) : authId && (
                  <div className="p-12 text-center bg-rose-50 rounded-[3rem] border border-rose-100 animate-in shake duration-500">
                     <p className="text-rose-600 font-black uppercase tracking-widest">ID Not Recognized</p>
                     <p className="text-rose-800/60 font-medium text-sm mt-1">Check your Indian Voter Slip for the correct Digital ID.</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <div className="p-8 lg:p-14 space-y-14 animate-in zoom-in-95 duration-500 relative z-10">
             <header className="text-center space-y-4">
                <h3 className="text-5xl font-black text-slate-900 tracking-tighter">Verified Regional Ledger</h3>
                <p className="text-slate-500 font-medium text-lg">National tally broken down by geographical zones.</p>
                <div className="flex flex-col items-center gap-4">
                  {pollStatus === PollStatus.ENDED && (
                    <div className="inline-block px-10 py-4 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-full font-black uppercase tracking-[0.4em] shadow-2xl border border-white/10 animate-bounce">
                      Final National Results Certified
                    </div>
                  )}
                  <button 
                    onClick={handleRecount}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    Trigger System Recount
                  </button>
                </div>
             </header>

             <div className="space-y-6">
               {candidates.length === 0 ? (
                 <div className="py-20 text-center opacity-30 uppercase font-black text-xs tracking-widest">Waiting for regional data</div>
               ) : (
                 candidates
                   .sort((a, b) => b.voteCount - a.voteCount)
                   .map((c, i) => {
                     const isWinner = pollStatus === PollStatus.ENDED && i === 0 && c.voteCount > 0;
                     const maxVotes = Math.max(...candidates.map(x => x.voteCount)) || 1;
                     const progress = (c.voteCount / maxVotes) * 100;

                     return (
                       <div 
                         key={c.id} 
                         className={`relative p-8 rounded-[3.5rem] border transition-all duration-1000 flex items-center gap-8 ${
                           isWinner 
                            ? 'border-amber-400 bg-amber-50 shadow-[0_40px_80px_-20px_rgba(245,158,11,0.25)] scale-[1.02] ring-8 ring-amber-400/10' 
                            : 'border-slate-100 bg-slate-50/40'
                         }`}
                       >
                         {isWinner && (
                           <div className="absolute -top-6 -right-6 w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white shadow-2xl border-4 border-white animate-success-pop">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                           </div>
                         )}
                         <div className={`relative z-10 w-24 h-24 rounded-[2rem] bg-white border overflow-hidden shrink-0 shadow-sm flex items-center justify-center ${isWinner ? 'border-amber-200' : 'border-slate-100'}`}>
                            {c.logo ? <img src={c.logo} className="w-full h-full object-cover" /> : <div className="text-[12px] font-black text-slate-100">DS</div>}
                         </div>
                         <div className="relative z-10 flex-1 flex justify-between items-center">
                            <div>
                              <div className="flex items-center gap-3">
                                <p className={`text-2xl font-black leading-none ${isWinner ? 'text-amber-900' : 'text-slate-800'}`}>{c.name}</p>
                                {isWinner && <span className="bg-amber-400 text-amber-900 text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">ELECTED OFFICIAL</span>}
                              </div>
                              <div className="flex items-center gap-3 mt-3">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${isWinner ? 'text-amber-700' : 'text-indigo-500'}`}>{c.party}</span>
                                <span className="text-[8px] font-bold text-slate-400 px-2 py-0.5 rounded-full border border-slate-200 uppercase">{CONSTITUENCIES.find(con => con.id === c.constituency)?.label}</span>
                              </div>
                            </div>
                            <div className="text-right">
                               <p className={`text-5xl font-black leading-none ${isWinner ? 'text-amber-600' : 'text-slate-900'}`}>{c.voteCount}</p>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Verified Count</p>
                            </div>
                         </div>
                         {/* Progress fill */}
                         <div 
                           className={`absolute inset-y-0 left-0 transition-all duration-1000 ease-out ${isWinner ? 'bg-amber-400/10' : 'bg-indigo-500/5'}`}
                           style={{ width: `${progress}%` }}
                         ></div>
                       </div>
                     );
                   })
               )}
             </div>
          </div>
        )}
      </main>

      {/* VOTER LIST SECTION */}
      <section className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-xl space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h4 className="text-xl font-black text-slate-900">Registered National Roll</h4>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Publically verifiable digital voter roll</p>
          </div>
          <div className="relative">
            <input 
              type="text" placeholder="Search Citizens..." value={voterSearchTerm} onChange={e => setVoterSearchTerm(e.target.value)}
              className="px-6 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-black outline-none w-64 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from(voters.values())
            .filter(v => v.name.toLowerCase().includes(voterSearchTerm.toLowerCase()) || v.id.includes(voterSearchTerm))
            .map(v => (
            <div key={v.id} className="p-6 rounded-[2rem] border border-slate-100 bg-slate-50/50 flex flex-col justify-between group hover:bg-white hover:border-indigo-200 transition-all">
               <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-lg shadow-indigo-100">
                    {v.id}
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${v.hasVoted ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                    {v.hasVoted ? 'Ballot Cast' : 'Eligible'}
                  </span>
               </div>
               <div className="space-y-1">
                 <p className="text-sm font-black text-slate-800 truncate">{v.name}</p>
                 <p className="text-[9px] font-bold text-slate-400 uppercase">{CONSTITUENCIES.find(c => c.id === v.constituency)?.label}</p>
               </div>
               <button 
                 onClick={() => setViewingVoterSlip(v)}
                 className="mt-6 w-full py-3 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
               >
                 View Indian Voter Slip
               </button>
            </div>
          ))}
        </div>
      </section>

      {/* VOTER SLIP MODAL */}
      {viewingVoterSlip && (
        <div className="fixed inset-0 z-[500] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                <div>
                   <h4 className="text-sm font-black uppercase tracking-[0.2em]">National Voter Slip</h4>
                   <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Indian General Elections</p>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-indigo-400">
                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"/></svg>
                </div>
             </div>
             <div className="p-8 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-4">
                    <div><p className="text-[8px] font-black text-slate-400 uppercase">Voter Full Name</p><p className="text-lg font-black text-slate-900 leading-none">{viewingVoterSlip.name}</p></div>
                    <div><p className="text-[8px] font-black text-slate-400 uppercase">S/o - D/o</p><p className="text-xs font-bold text-slate-800">{viewingVoterSlip.fatherName}</p></div>
                    <div><p className="text-[8px] font-black text-slate-400 uppercase">DOB / Age</p><p className="text-xs font-bold text-slate-800">{viewingVoterSlip.dob} ({viewingVoterSlip.age})</p></div>
                    <div><p className="text-[8px] font-black text-slate-400 uppercase">Geographical Zone</p><p className="text-xs font-black text-indigo-600 uppercase">{CONSTITUENCIES.find(c => c.id === viewingVoterSlip.constituency)?.label}</p></div>
                  </div>
                  <div className="w-24 h-24 bg-slate-50 border border-slate-100 rounded-2xl p-2 flex flex-col items-center justify-center">
                     <div className="w-full h-full bg-[radial-gradient(circle_at_center,_#334155_2px,_transparent_0)] bg-[length:6px_6px] opacity-20"></div>
                     <p className="text-[8px] font-black text-slate-300 mt-2">SIMULATED QR</p>
                  </div>
                </div>
                
                <div className="p-6 bg-slate-900 rounded-3xl text-center space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Digital Voter ID</p>
                   <p className="text-3xl font-black text-indigo-400 tracking-tighter">{viewingVoterSlip.id}</p>
                </div>

                <button onClick={() => setViewingVoterSlip(null)} className="w-full py-4 bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-200 transition-all">Close Slip</button>
             </div>
             <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 text-center">
                <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Election Commission Simulator - Mini Project</p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
