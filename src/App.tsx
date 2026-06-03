/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  CheckCircle, 
  FileText, 
  TrendingUp, 
  Users, 
  Bell, 
  MessageSquare, 
  Plus, 
  ChevronRight, 
  Filter, 
  Info, 
  Share2, 
  Activity, 
  BookOpen, 
  Lock, 
  Map, 
  AlertTriangle, 
  X, 
  Send,
  Building2,
  FileSpreadsheet,
  Download,
  Award,
  Truck,
  HeartHandshake
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import PWAPrompt from "./components/PWAPrompt";
import { UserRole, RiskLevel, CaseStatus, ChildCase, Sighting, Volunteer, Message, AppNotification, SystemStats } from "./types";

export default function App() {
  // Authentication & Role State
  const [activeRole, setActiveRole] = useState<UserRole>(UserRole.PARENT);
  const [currentUser, setCurrentUser] = useState({
    name: "Baba Kweli (Grace's Brother)",
    email: "grace.mutua@gmail.com",
    phone: "+254 711 222 333",
    county: "Nairobi",
    nationalId: "33445566"
  });

  // Flow State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup-ind" | "signup-org" | "forgot">("signin");
  const [showReportModal, setShowReportModal] = useState(false);
  const [showSightingModal, setShowSightingModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState<ChildCase | null>(null);
  
  // Real Data State from backend
  const [cases, setCases] = useState<ChildCase[]>([]);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [volunteersList, setVolunteersList] = useState<Volunteer[]>([]);
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [countyFilter, setCountyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Report Form Inputs
  const [reportForm, setReportForm] = useState({
    fullName: "",
    nickname: "",
    age: 6,
    gender: "Male",
    height: "115 cm",
    weight: "20 kg",
    physicalDescription: "",
    specialNeeds: "",
    medicalConditions: "",
    imageUrl: "",
    lastSeenDate: new Date().toISOString().substring(0, 10),
    lastSeenTime: "12:00",
    lastSeenLocation: "",
    circumstances: "",
    parentName: "",
    parentPhone: ""
  });

  const [isAiValidating, setIsAiValidating] = useState(false);
  const [aiValidationResult, setAiValidationResult] = useState<any>(null);

  // Sighting Form Inputs
  const [sightingForm, setSightingForm] = useState({
    reporterName: "",
    reporterPhone: "",
    locationName: "",
    description: "",
    imageUrl: ""
  });

  // Chat message Input
  const [chatInput, setChatInput] = useState("");

  // Quick preset authentication helper for testing the app
  const rolePresets = [
    { role: UserRole.PARENT, name: "Grace Mutua (Parent)", desc: "Can file missing reports & trace active rescue pathways" },
    { role: UserRole.COMMUNITY, name: "Josphat Mwangi (Boda Boda)", desc: "Submits community sightings with photo proof" },
    { role: UserRole.POLICE, name: "Inspector Omondi (Police)", desc: "Verifies and broadcasts critical AMBER alerts" },
    { role: UserRole.ORGANIZATION, name: "Sister Claire (Welfare Org)", desc: "Traces county trends & manages rescue lodging centers" },
    { role: UserRole.ADMIN, name: "Admin (Safety System)", desc: "Monitors overall system performance & logs" }
  ];

  // Load backend data initially
  useEffect(() => {
    fetchData();
    // Poll updates every 8 seconds for real-time simulation feel
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [casesRes, sightingsRes, volsRes, msgsRes, notifsRes, statsRes] = await Promise.all([
        fetch("/api/cases").then(r => r.json()),
        fetch("/api/sightings").then(r => r.json()),
        fetch("/api/volunteers").then(r => r.json()),
        fetch("/api/messages").then(r => r.json()),
        fetch("/api/notifications").then(r => r.json()),
        fetch("/api/stats").then(r => r.json())
      ]);

      setCases(casesRes);
      setSightings(sightingsRes);
      setVolunteersList(volsRes);
      setMessagesList(msgsRes);
      setNotifications(notifsRes);
      setSystemStats(statsRes);

      // Auto-select first case if none is selected
      if (!selectedCase && casesRes.length > 0) {
        setSelectedCase(casesRes[0]);
      } else if (selectedCase) {
        // keep updated version
        const updated = casesRes.find((c: ChildCase) => c.id === selectedCase.id);
        if (updated) setSelectedCase(updated);
      }
    } catch (error) {
      console.error("Error reading database API state:", error);
    }
  };

  // Preset Role changer setup
  const switchSession = (preset: typeof rolePresets[0]) => {
    setActiveRole(preset.role);
    // Mimic real auth update
    setCurrentUser({
      name: preset.name.split(" (")[0],
      email: preset.role.toLowerCase() + "@africhild.go.ke",
      phone: "+254 " + Math.floor(700000000 + Math.random() * 99999999),
      county: "Nairobi",
      nationalId: String(Math.floor(20000000 + Math.random() * 20000000))
    });
  };

  // Run real server-side AI model to evaluate initial kid risk & predict routes
  const handleAiCheck = async () => {
    if (!reportForm.fullName || !reportForm.lastSeenLocation || !reportForm.circumstances) {
      alert("Please provide the child's Name, Location, and Circumstances of disappearance first to trigger AI risk scoring.");
      return;
    }
    setIsAiValidating(true);
    try {
      const val = await fetch("/api/ai/validate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: reportForm.fullName,
          age: reportForm.age,
          gender: reportForm.gender,
          physicalDescription: reportForm.physicalDescription,
          lastSeenLocation: reportForm.lastSeenLocation,
          circumstances: reportForm.circumstances,
          hasImage: !!reportForm.imageUrl
        })
      }).then(r => r.json());

      setAiValidationResult(val);
    } catch (e) {
      console.error(e);
      alert("AI inspection engine failed to compute. Proceeding with robust offline model.");
    } finally {
      setIsAiValidating(false);
    }
  };

  // Submit missing kid form
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let finalAiValidation = aiValidationResult || {
      imageQualityScore: reportForm.imageUrl ? 95 : 0,
      duplicateCheck: "Passed",
      suspiciousFlags: [],
      riskClassificationDetails: "Calculated client-side: High Priority trigger active. Verified via localized protection framework."
    };

    let riskLvl = aiValidationResult?.riskLevel || RiskLevel.HIGH;

    // Fetch predicted routes
    let routes = [];
    try {
      routes = await fetch("/api/ai/predict-movement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lastSeenLocation: reportForm.lastSeenLocation,
          circumstances: reportForm.circumstances,
          age: reportForm.age
        })
      }).then(r => r.json());
    } catch (error) {
      console.log("No AI route prediction available. Using defaults.");
    }

    const payload = {
      fullName: reportForm.fullName,
      nickname: reportForm.nickname,
      age: Number(reportForm.age),
      gender: reportForm.gender,
      height: reportForm.height,
      weight: reportForm.weight,
      physicalDescription: reportForm.physicalDescription || "No physical specs uploaded yet.",
      specialNeeds: reportForm.specialNeeds,
      medicalConditions: reportForm.medicalConditions,
      imageUrl: reportForm.imageUrl || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=400&q=80",
      lastSeenDate: reportForm.lastSeenDate,
      lastSeenTime: reportForm.lastSeenTime,
      lastSeenLocation: reportForm.lastSeenLocation,
      lastSeenCoordinates: { lat: -1.3032, lng: 36.7990, label: reportForm.lastSeenLocation },
      circumstances: reportForm.circumstances,
      riskLevel: riskLvl,
      status: CaseStatus.REPORT_CREATED,
      alertRadiusKm: 20,
      parentName: reportForm.parentName || currentUser.name,
      parentPhone: reportForm.parentPhone || currentUser.phone,
      aiValidation: finalAiValidation,
      predictedRoutes: routes
    };

    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(r => r.json());

      setSelectedCase(response);
      setShowReportModal(false);
      
      // Reset form
      setReportForm({
        fullName: "",
        nickname: "",
        age: 6,
        gender: "Male",
        height: "115 cm",
        weight: "20 kg",
        physicalDescription: "",
        specialNeeds: "",
        medicalConditions: "",
        imageUrl: "",
        lastSeenDate: new Date().toISOString().substring(0, 10),
        lastSeenTime: "12:00",
        lastSeenLocation: "",
        circumstances: "",
        parentName: "",
        parentPhone: ""
      });
      setAiValidationResult(null);

      // Refresh list
      fetchData();
      alert(`Report logged successfully. System risk score: ${riskLvl}. Law Enforcement agencies in Nairobi and surrounding counties have been synced.`);
    } catch (e) {
      alert("Error saving report.");
    }
  };

  // Police update Case State
  const handleStatusChange = async (newStatus: CaseStatus) => {
    if (!selectedCase) return;
    const isConfirm = window.confirm(`Update case status of ${selectedCase.fullName} to: ${newStatus.replace(/_/g, " ")}?`);
    if (!isConfirm) return;

    try {
      const response = await fetch(`/api/cases/${selectedCase.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          assignedOfficer: currentUser.role === UserRole.POLICE ? currentUser.name : selectedCase.assignedOfficer || "Duty Inspector HQ",
          assignedOfficerPhone: currentUser.role === UserRole.POLICE ? currentUser.phone : selectedCase.assignedOfficerPhone || "+254 700 111 222"
        })
      }).then(r => r.json());

      setSelectedCase(response);
      fetchData();
    } catch (e) {
      alert("Status update failed on cloud.");
    }
  };

  // Submit Community Sighting
  const handleSightingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;

    const payload = {
      caseId: selectedCase.id,
      reporterName: sightingForm.reporterName || currentUser.name,
      reporterPhone: sightingForm.reporterPhone || currentUser.phone,
      locationName: sightingForm.locationName,
      coordinates: { lat: selectedCase.lastSeenCoordinates.lat + (Math.random() - 0.5) * 0.05, lng: selectedCase.lastSeenCoordinates.lng + (Math.random() - 0.5) * 0.05 },
      description: sightingForm.description,
      imageUrl: sightingForm.imageUrl || "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?auto=format&fit=crop&w=400&q=80"
    };

    try {
      await fetch("/api/sightings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      setShowSightingModal(false);
      setSightingForm({
        reporterName: "",
        reporterPhone: "",
        locationName: "",
        description: "",
        imageUrl: ""
      });
      fetchData();
      alert("Sighting logged! Community intelligence engines are cross-matching the profile data.");
    } catch (e) {
      alert("Error submitting sighting info.");
    }
  };

  // Send messaging text
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedCase) return;

    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: currentUser.name,
          senderRole: activeRole,
          recipientId: selectedCase.id,
          content: chatInput
        })
      });

      setChatInput("");
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // Clear or read all local alerts
  const handleMarkAllRead = async () => {
    try {
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: "all" })
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered cases
  const filteredCases = cases.filter(c => {
    const matchesSearch = c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.lastSeenLocation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" ? true : c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate coordinates for dynamic visualization
  const activeAlertsCount = cases.filter(c => c.status !== CaseStatus.CHILD_RECOVERED).length;

  return (
    <div id="afri-child-app" className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-savannah-gold selection:text-slate-950">
      {/* PWA top alert ribbon */}
      <PWAPrompt />

      {/* Simulator bar / Fast Swapping Role Indicator */}
      <div className="bg-slate-900 border-b border-slate-800 text-[11px] px-4 py-2 text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-300">Switch Roles (AI Studio Simulator):</span>
            <div className="flex flex-wrap gap-1.5">
              {rolePresets.map((p) => (
                <button
                  key={p.role}
                  onClick={() => switchSession(p)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                    activeRole === p.role 
                      ? "bg-savannah-gold text-slate-950 font-bold" 
                      : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                  }`}
                  title={p.desc}
                >
                  {p.role}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span>Logged in as: <strong className="text-ivory-white">{currentUser.name}</strong></span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-widest text-[9px] font-semibold">{activeRole}</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="h-16 bg-safety-blue text-white flex items-center justify-between px-4 sm:px-6 border-b-4 border-savannah-gold shrink-0 sticky top-0 z-40 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-savannah-gold rounded-full flex items-center justify-center font-bold text-xl text-slate-950 shadow-md transform hover:rotate-6 transition-all">
            ⭐
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-display font-black tracking-tight leading-none text-ivory-white flex items-center gap-2">
              AFRICHILD ALERT
              <span className="text-[10px] bg-red-600 text-white font-bold py-0.5 px-2 rounded-full animate-pulse">KENYA HUB</span>
            </h1>
            <p className="text-[10px] uppercase font-semibold tracking-[0.15em] text-savannah-gold opacity-90">Every Child Matters. Every Second Counts.</p>
          </div>
        </div>

        {/* Global Live Statistics counters */}
        <div className="hidden lg:flex items-center bg-slate-950/40 rounded-full px-4 py-1.5 gap-6 border border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            <span className="text-xs font-semibold text-red-400">{activeAlertsCount} ACTIVE CASES</span>
          </div>
          <div className="h-4 w-px bg-slate-800"></div>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Users className="w-3.5 h-3.5 text-acacia-green" />
            <span>{systemStats?.activeVolunteers || 1500} Volunteers Ready</span>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              // Set preset parameters
              setReportForm(prev => ({
                ...prev,
                parentName: currentUser.name,
                parentPhone: currentUser.phone
              }));
              setShowReportModal(true);
            }}
            className="bg-sunset-orange hover:bg-orange-600 active:scale-95 text-white px-4 py-2 rounded font-display font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md flex items-center gap-1"
          >
            <Plus className="w-4 h-4 text-savannah-gold" />
            <span>Report Missing Child</span>
          </button>

          <button
            onClick={() => setShowAuthModal(true)}
            className="w-9 h-9 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center hover:bg-slate-700"
            title="User Settings / Auth Menu"
          >
            <Lock className="w-4 h-4 text-savannah-gold" />
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col xl:flex-row overflow-hidden w-full max-w-7xl mx-auto p-3 sm:p-4 gap-4">
        
        {/* LEFT COLUMN: ACTIVE ALERTS BAR */}
        <aside className="w-full xl:w-80 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl shrink-0">
          {/* Section Header */}
          <div className="p-3 bg-slate-900/80 border-b border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold font-display text-savannah-gold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
                <span>Urgent Recovery Queue</span>
              </h2>
              <span className="text-[10px] bg-slate-800 py-0.5 px-2.5 rounded-full text-slate-300 font-semibold">{filteredCases.length} loaded</span>
            </div>

            {/* Quick search input filter */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kid name, county, city..."
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 pl-8 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-savannah-gold"
              />
            </div>

            {/* Status Drop Filter */}
            <div className="flex items-center gap-1.5 mt-2">
              <Filter className="w-3 h-3 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-[10px] rounded px-2 py-1 text-slate-300 focus:outline-none"
              >
                <option value="All">All Case Statuses</option>
                <option value="REPORT_CREATED">Report Created</option>
                <option value="ALERT_ISSUED">Alert Broadcasted</option>
                <option value="INVESTIGATION_ACTIVE">Investigation Active</option>
                <option value="CHILD_RECOVERED">Child Safely Recovered</option>
              </select>
            </div>
          </div>

          {/* Active Cases Scroll list */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/70 p-2 space-y-1.5 max-h-[350px] xl:max-h-[600px]">
            {filteredCases.length === 0 ? (
              <div className="py-8 px-4 text-center text-slate-500 text-xs text-[11px]">
                No active missing cases found matching filters.
              </div>
            ) : (
              filteredCases.map((c) => {
                const isSelected = selectedCase?.id === c.id;
                const isRecovered = c.status === CaseStatus.CHILD_RECOVERED;
                const riskColors = {
                  CRITICAL: "border-red-600 bg-red-950/20 text-red-400 hover:bg-red-950/30",
                  HIGH: "border-orange-500 bg-orange-950/15 text-orange-400 hover:bg-orange-950/25",
                  MEDIUM: "border-amber-500 bg-amber-950/15 text-amber-300 hover:bg-amber-950/25",
                  LOW: "border-yellow-500 bg-yellow-950/10 text-yellow-300 hover:bg-yellow-950/20"
                };
                
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCase(c)}
                    className={`p-2 rounded border transition-all cursor-pointer flex gap-3 ${
                      isSelected 
                        ? "border-savannah-gold bg-slate-800/80 ring-1 ring-savannah-gold/40" 
                        : isRecovered
                          ? "border-emerald-700/50 bg-emerald-950/10 text-emerald-300"
                          : riskColors[c.riskLevel] || "border-slate-800 bg-slate-900"
                    }`}
                  >
                    {/* Thumbnail child photo with status ring */}
                    <div className="relative shrink-0">
                      <img
                        src={c.imageUrl}
                        alt={c.fullName}
                        className={`w-12 h-12 rounded object-cover border ${
                          isRecovered ? "border-emerald-500" : "border-slate-700"
                        }`}
                      />
                      {isRecovered && (
                        <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 rounded-full p-0.5 text-[8px] font-bold">
                          ✓
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <h3 className="font-bold text-xs truncate text-slate-100">{c.fullName} ({c.age})</h3>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                          isRecovered 
                            ? "bg-emerald-800 text-emerald-100" 
                            : c.riskLevel === "CRITICAL" 
                              ? "bg-red-600 text-white animate-pulse" 
                              : "bg-slate-800 text-slate-300"
                        }`}>
                          {isRecovered ? "RECOVERED" : c.riskLevel}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-savannah-gold shrink-0" />
                        <span>{c.lastSeenLocation}</span>
                      </p>
                      
                      <div className="flex items-center justify-between text-[9px] text-slate-500 mt-1">
                        <span className="uppercase tracking-wider font-semibold text-slate-400 font-mono">{c.caseNumber}</span>
                        <span>{c.lastSeenDate}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="p-3 bg-slate-900 text-center border-t border-slate-800/60">
            <div className="text-[10px] text-slate-400">
              National Emergency Hotlines: <br/>
              <strong className="text-white">Call 116 (Childline Kenya) or 999</strong>
            </div>
          </div>
        </aside>

        {/* MIDDLE COLUMN: INTEL HUB MAP VISUALIZATION & SELECTED CHILD PORTAL */}
        <section className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative min-w-0">
          
          {/* Dynamic Map Visualization Canvas */}
          <div className="h-64 sm:h-72 bg-gradient-to-b from-slate-950 to-slate-900 relative overflow-hidden border-b border-slate-800">
            
            {/* Savannah Pulse SVG Background Map */}
            <div className="absolute inset-0 opacity-40">
              <svg className="w-full h-full" viewBox="0 0 600 300" preserveAspectRatio="none">
                {/* Simulated Kenya Map Borders outlines */}
                <path d="M150,50 Q280,30 380,80 T500,200 T420,280 T260,260 T150,220 Z" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                <path d="M220,110 L300,100 L320,140 L280,180 Z" fill="#acaf9f" opacity="0.1" />
                
                {/* Savannah Pulse network nodes & signals */}
                {cases.map((c, idx) => {
                  if (c.status === CaseStatus.CHILD_RECOVERED) return null;
                  // scatter latitude
                  const x = 200 + (idx * 50) % 250;
                  const y = 100 + (idx * 40) % 150;
                  return (
                    <g key={c.id}>
                      <circle cx={x} cy={y} r="60" fill="none" stroke="#D4A017" strokeWidth="1" strokeDasharray="4 4" className="animate-pulse-signal" />
                      <circle cx={x} cy={y} r="25" fill="none" stroke="#E67E22" strokeWidth="1" opacity="0.3" />
                      <circle cx={x} cy={y} r="6" fill="#ef4444" />
                      <text x={x + 10} y={y - 5} fill="#FAF9F6" fontSize="8" className="font-bold tracking-wide font-display bg-black/60 px-1 py-0.5 rounded">{c.fullName}</text>
                    </g>
                  );
                })}

                {/* Volunteer indicator nodes */}
                {volunteersList.map((vol, index) => {
                  const vx = 180 + (index * 75) % 300;
                  const vy = 120 + (index * 60) % 120;
                  return (
                    <g key={vol.id}>
                      <circle cx={vx} cy={vy} r="4" fill="#6B8E23" />
                      <circle cx={vx} cy={vy} r="12" fill="none" stroke="#6B8E23" strokeWidth="0.5" opacity="0.5" className="animate-pulse" />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Simulated Live Compass widgets overlay */}
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md p-2.5 rounded-lg border border-slate-800 text-[10px] text-slate-300 space-y-1 z-10">
              <div className="flex items-center gap-1.5 font-bold font-display text-savannah-gold">
                <Map className="w-3.5 h-3.5" />
                <span>Geospatial Radar Live</span>
              </div>
              <div>Center: {selectedCase ? selectedCase.lastSeenLocation : "Kenya Hub"}</div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-slate-400">Sighting validation accuracy: 91.4%</span>
              </div>
            </div>

            {/* Quick Sighting Trigger map button overlay */}
            <div className="absolute bottom-3 right-3 flex flex-col gap-2 z-10">
              <button
                onClick={() => {
                  if (!selectedCase) {
                    alert("Please select a missing child case from the list on the left to submit proof.");
                    return;
                  }
                  setShowSightingModal(true);
                }}
                className="bg-savannah-gold hover:bg-amber-600 font-display font-black text-slate-950 text-[10px] uppercase py-2 px-3 rounded shadow-lg flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5 transition-all"
              >
                <span>➕ Submit Proof Sighting</span>
              </button>
            </div>
          </div>

          {/* Active Case Details Panel */}
          {selectedCase ? (
            <div className="flex-1 flex flex-col p-4 space-y-4">
              
              {/* Header block with child overview & elapsed time */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3.5">
                  <picture>
                    <img
                      src={selectedCase.imageUrl}
                      alt={selectedCase.fullName}
                      className="w-16 h-16 rounded-lg object-cover border-2 border-savannah-gold shadow"
                    />
                  </picture>
                  <div>
                    <h2 className="text-lg font-bold font-display text-slate-100 flex items-center gap-2">
                      {selectedCase.fullName}
                      {selectedCase.nickname && <span className="text-xs text-slate-400">("{selectedCase.nickname}")</span>}
                      {selectedCase.status === CaseStatus.CHILD_RECOVERED && (
                        <span className="bg-emerald-950/80 border border-emerald-600 text-emerald-400 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase">
                          RECOVERED
                        </span>
                      )}
                    </h2>
                    
                    <div className="flex flex-wrap gap-2 text-slate-400 text-xs mt-1">
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">{selectedCase.gender}</span>
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-100">{selectedCase.age} Years Old</span>
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">{selectedCase.height}</span>
                    </div>

                    <div className="text-[10px] text-red-400 font-mono font-bold mt-1 uppercase tracking-wide">
                      CASE ID: {selectedCase.caseNumber}
                    </div>
                  </div>
                </div>

                {/* Status indicator / Action trigger for Police/Guardian role */}
                <div className="flex flex-col items-end gap-1 shrink-0 w-full sm:w-auto">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Investigation Status</div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] font-semibold text-savannah-gold uppercase">
                      {selectedCase.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Police Action buttons to update status */}
                  {(activeRole === UserRole.POLICE || activeRole === UserRole.ADMIN) && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {selectedCase.status !== CaseStatus.ALERT_ISSUED && (
                        <button
                          onClick={() => handleStatusChange(CaseStatus.ALERT_ISSUED)}
                          className="bg-red-950 hover:bg-red-900 border border-red-700 text-red-200 text-[9px] font-bold px-2 py-0.5 rounded cursor-pointer"
                        >
                          ⚠ Issue Amber Alert
                        </button>
                      )}
                      {selectedCase.status !== CaseStatus.INVESTIGATION_ACTIVE && (
                        <button
                          onClick={() => handleStatusChange(CaseStatus.INVESTIGATION_ACTIVE)}
                          className="bg-safety-blue/40 border border-safety-blue text-slate-100 text-[9px] font-bold px-2 py-0.5 rounded cursor-pointer"
                        >
                          🔍 Activate Investigation
                        </button>
                      )}
                      {selectedCase.status !== CaseStatus.CHILD_RECOVERED && (
                        <button
                          onClick={() => handleStatusChange(CaseStatus.CHILD_RECOVERED)}
                          className="bg-emerald-950 border border-emerald-700 text-emerald-300 text-[9px] font-extrabold px-2 py-0.5 rounded cursor-pointer"
                        >
                          ✓ Sighted & Recovered
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Descriptive specifications & incident details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Physical Specifications */}
                <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg space-y-2">
                  <h3 className="text-xs font-bold font-display text-savannah-gold uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-orange-400" />
                    <span>Physical Identity Elements</span>
                  </h3>
                  
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1">
                      <span className="text-slate-400">Weight:</span>
                      <span className="font-medium text-slate-100">{selectedCase.weight}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Description:</span>
                      <p className="font-medium text-slate-200 mt-0.5 rounded bg-slate-900/60 p-2 text-[11px] leading-relaxed">
                        {selectedCase.physicalDescription}
                      </p>
                    </div>
                    {selectedCase.specialNeeds && (
                      <div className="mt-2 p-1.5 bg-sky-950/20 border border-sky-900/50 rounded text-[11px] text-sky-300">
                        <strong>Special Needs:</strong> {selectedCase.specialNeeds}
                      </div>
                    )}
                    {selectedCase.medicalConditions && (
                      <div className="p-1.5 bg-red-950/20 border border-red-900/40 rounded text-[11px] text-red-300">
                        <strong>Medical Conditions/Alarms:</strong> {selectedCase.medicalConditions}
                      </div>
                    )}
                  </div>
                </div>

                {/* Disappearance specifics */}
                <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg space-y-2">
                  <h3 className="text-xs font-bold font-display text-savannah-gold uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span>Last Sighted Scenario</span>
                  </h3>
                  
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1">
                      <span className="text-slate-400">Date & Time:</span>
                      <span className="font-medium text-slate-100">{selectedCase.lastSeenDate} @ {selectedCase.lastSeenTime} HR</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1">
                      <span className="text-slate-400">Precise Location:</span>
                      <span className="font-semibold text-savannah-gold">{selectedCase.lastSeenLocation}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Disappearance Details:</span>
                      <p className="font-medium text-slate-200 mt-0.5 rounded bg-slate-900/60 p-2 text-[11px] leading-relaxed">
                        {selectedCase.circumstances}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Advanced AI Validation Telemetry Display */}
              {selectedCase.aiValidation && (
                <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded bg-savannah-gold flex items-center justify-center text-[10px] font-black text-slate-950 font-display">AI</div>
                    <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">AI Studio Risk Profiler Output</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="bg-slate-900/80 p-2 rounded">
                      <span className="text-slate-500 text-[10px] block uppercase">Facial Quality:</span>
                      <strong className="text-emerald-400 font-mono text-base">{selectedCase.aiValidation.imageQualityScore}% Excellent</strong>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded col-span-2">
                      <span className="text-slate-500 text-[10px] block uppercase">AI Recommendation Synopsis:</span>
                      <p className="text-slate-300 text-[11px] leading-tight italic mt-0.5">
                        "{selectedCase.aiValidation.riskClassificationDetails}"
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Sighting Timeline for this Selected Child */}
              <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950/30">
                <div className="p-2.5 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center">
                  <h4 className="text-xs font-bold font-display text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    <span>Verified Citizen Sighting Stream</span>
                  </h4>
                  <span className="text-[10px] bg-slate-800 text-slate-400 py-0.5 px-2 rounded-full">
                    {sightings.filter(s => s.caseId === selectedCase.id).length} Sighted
                  </span>
                </div>

                <div className="p-3 space-y-3.5 max-h-48 overflow-y-auto">
                  {sightings.filter(s => s.caseId === selectedCase.id).length === 0 ? (
                    <div className="text-[11px] text-slate-500 italic text-center py-4">
                      No sightings submitted by citizens yet for {selectedCase.fullName}. Let neighbors know if you spot them.
                    </div>
                  ) : (
                    sightings.filter(s => s.caseId === selectedCase.id).map((s) => (
                      <div key={s.id} className="bg-slate-900/60 p-2.5 rounded border border-slate-800/80 flex flex-col md:flex-row gap-3">
                        <img 
                          src={s.imageUrl || "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?auto=format&fit=crop&w=400&q=80"} 
                          alt="Sighting context" 
                          className="w-14 h-14 object-cover rounded border border-slate-700 mx-auto md:mx-0 shrink-0" 
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-[11px] text-slate-200">{s.reporterName}</span>
                            <span className="text-[9px] text-slate-500">{new Date(s.timestamp).toLocaleTimeString()}</span>
                          </div>
                          
                          <div className="text-[10px] text-savannah-gold font-semibold flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-red-500" />
                            <span>{s.locationName}</span>
                          </div>

                          <p className="text-slate-300 text-[11px] mt-1.5 bg-slate-950/40 p-1.5 rounded border border-slate-900/40 whitespace-pre-line">
                            "{s.description}"
                          </p>

                          {s.aiVerification && (
                            <div className="mt-1.5 flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-950/20 border border-emerald-900/40 px-2 py-1 rounded">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              <span><strong>AI Match Confidence: {s.aiVerification.confidenceScore}%</strong> — {s.aiVerification.details}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Real-time Rescue Inter-communication Log (Parents ↔ Investigators ↔ Volunteers) */}
              <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold font-display text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-acacia-green" />
                    <span>Investigator & Family Live Chat Hub</span>
                  </h4>
                  <span className="text-[9px] text-slate-400">Case Coordination logs encrypted</span>
                </div>

                {/* Messages scrollarea */}
                <div className="space-y-2 max-h-32 overflow-y-auto p-1 text-[11px]">
                  {messagesList.filter(m => m.recipientId === "all" || m.recipientId === selectedCase.id).map((m) => (
                    <div key={m.id} className="bg-slate-900/80 p-2 rounded border border-slate-800/40">
                      <div className="flex justify-between items-center text-[10px] mb-0.5 text-slate-400">
                        <span className="font-bold text-slate-300">{m.senderName} ({m.senderRole})</span>
                        <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-200">{m.content}</p>
                    </div>
                  ))}
                </div>

                {/* Send chat block */}
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Enter dispatch notes, search assignments or parents update..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-savannah-gold"
                  />
                  <button
                    type="submit"
                    className="bg-safety-blue hover:bg-slate-800 border border-slate-700 px-3 py-1.5 rounded text-xs font-display font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3 h-3 text-savannah-gold" />
                    <span>Send</span>
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <ShieldAlert className="w-12 h-12 text-savannah-gold mb-3 animate-bounce" />
              <p className="font-display font-bold text-slate-200">No Target Investigation Selected</p>
              <p className="text-xs max-w-sm text-slate-400 mt-1">
                Select one of the missing children from the left-hand queue to view route coordinates, citizen sighting logs, and coordinate recoveries.
              </p>
            </div>
          )}

        </section>

        {/* RIGHT COLUMN: AI PREDICTION ENGINE, VOLUNTEERS INTEL GRID & COUNTER REPORTS */}
        <aside className="w-full xl:w-64 flex flex-col gap-4 shrink-0">
          
          {/* Neural Prediction Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-acacia-green flex items-center justify-center font-black text-slate-950 text-[10px] font-mono">
                B
              </div>
              <h3 className="text-xs font-bold font-display text-savannah-gold uppercase tracking-wider">
                Savannah Neural Prediction
              </h3>
            </div>

            {selectedCase && selectedCase.predictedRoutes && selectedCase.predictedRoutes.length > 0 ? (
              <div className="space-y-3">
                <div className="p-2.5 bg-slate-950/70 rounded border border-dashed border-[#8B5A2B]/40">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">Movement Route Vector</div>
                  
                  <div className="space-y-3">
                    {selectedCase.predictedRoutes.map((node, i) => (
                      <div key={i} className="relative pl-4 border-l border-slate-800">
                        {/* Bullet tracker colored depending on type */}
                        <span className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full border-2 border-slate-950 ${
                          node.type === "border" ? "bg-red-500" : node.type === "bus_terminal" ? "bg-savannah-gold" : "bg-sky-400"
                        }`}></span>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-bold text-slate-200 truncate pr-1">{node.name}</span>
                          <span className="text-[9px] bg-slate-800 text-savannah-gold px-1.5 py-0.5 rounded font-bold font-mono">
                            {node.probability}%
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 leading-tight mt-0.5">
                          {node.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-slate-950/40 rounded border border-slate-800/80 text-center">
                <p className="text-[11px] text-slate-500 italic">No prediction models calculated. Select a custom incident on the queue to project escape trajectories.</p>
              </div>
            )}
          </div>

          {/* Connected Safety Networks Integration indicators */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <h3 className="text-xs font-bold font-display text-savannah-gold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-acacia-green" />
              <span>Guardian Constellation</span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80 hover:border-slate-700 transition-all">
                <div className="text-base font-black text-savannah-gold">4.2k</div>
                <div className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">Active Citizens</div>
              </div>
              <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80 hover:border-slate-700 transition-all">
                <div className="text-base font-black text-acacia-green">89</div>
                <div className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">Schools Online</div>
              </div>
              <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80 hover:border-slate-700 transition-all">
                <div className="text-base font-black text-sunset-orange">310</div>
                <div className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">BodaBodas</div>
              </div>
              <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80 hover:border-slate-700 transition-all">
                <div className="text-base font-black text-sky-400">12</div>
                <div className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">Hospital Nodes</div>
              </div>
            </div>

            {/* School Alert Verification Indicator */}
            <div className="p-2.5 bg-slate-950/85 border border-slate-800 rounded text-[10px] space-y-1.5">
              <div className="flex items-center gap-1 text-sky-400 font-bold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5" />
                <span>Nairobi Schools Network</span>
              </div>
              <p className="text-slate-400 leading-tight">
                All 89 partnering schools within alert perimeter have been broadcasted attendance registers checks.
              </p>
            </div>

            {/* Transport Matatu & Boda integrate info */}
            <div className="p-2.5 bg-slate-950/85 border border-slate-800 rounded text-[10px] space-y-1.5">
              <div className="flex items-center gap-1 text-amber-500 font-bold uppercase tracking-wider">
                <Truck className="w-3.5 h-3.5" />
                <span>Matatu Operators Radio</span>
              </div>
              <p className="text-slate-400 leading-tight">
                Amber details broadcasted to digital screens of Matatu saccos routing Nairobi/Mombasa highways.
              </p>
            </div>
          </div>

          {/* Simulated Analytical Output Exporter */}
          <div className="bg-slate-900 border border-slate-850 rounded-xl p-4 space-y-3 bg-gradient-to-br from-slate-900 to-slate-950">
            <h3 className="text-xs font-bold font-display text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-savannah-gold" />
              <span>National Reports Export</span>
            </h3>
            
            <p className="text-[10px] text-slate-400 leading-tight">
              Export verified county statistics, response times, and volunteer distribution files for Ministry reports.
            </p>

            <div className="flex flex-col gap-1.5 text-[10px]">
              <button 
                onClick={() => alert("Downloading PDF child incident dashboard statistics report...")}
                className="w-full bg-slate-800 hover:bg-slate-700 p-1.5 rounded flex items-center justify-between text-slate-200 transition-all cursor-pointer"
              >
                <span>Government PDF Summary</span>
                <Download className="w-3 h-3 text-sunset-orange" />
              </button>
              <button 
                onClick={() => alert("Exporting county performance statistics in CSV format...")}
                className="w-full bg-slate-800 hover:bg-slate-700 p-1.5 rounded flex items-center justify-between text-slate-200 transition-all cursor-pointer"
              >
                <span>County Trends (Excel)</span>
                <Download className="w-3 h-3 text-savannah-gold" />
              </button>
            </div>
          </div>

        </aside>

      </div>

      {/* --- FORM MODAL: REPORT MISSING CHILD (Parent / Guardian module with AI validation feedback) --- */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full p-4 sm:p-6 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  <h2 className="text-base font-bold font-display text-slate-100 uppercase tracking-wide">
                    File Rapid Missing Child Report
                  </h2>
                </div>
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleReportSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
                
                {/* Visual Image Upload field (supports preset links or mockup URL) */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Child Portrait Image URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="url"
                      value={reportForm.imageUrl}
                      onChange={(e) => setReportForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                      placeholder="Paste beautiful face image or keep blank for automatic sample stock placeholder"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const randomStocks = [
                          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
                          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
                          "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=400&q=80"
                        ];
                        setReportForm(prev => ({ ...prev, imageUrl: randomStocks[Math.floor(Math.random() * randomStocks.length)] }));
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 py-1.5 px-3 rounded shrink-0 cursor-pointer"
                    >
                      Autofill Stock Face
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Clear front facial portraits drastically improve the speed of our predictive facial search integration on terminal cameras.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                    <input 
                      required
                      type="text"
                      value={reportForm.fullName}
                      onChange={(e) => setReportForm(prev => ({ ...prev, fullName: e.target.value }))}
                      placeholder="e.g. Kamau Mwangi"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Nickname */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nickname</label>
                    <input 
                      type="text"
                      value={reportForm.nickname}
                      onChange={(e) => setReportForm(prev => ({ ...prev, nickname: e.target.value }))}
                      placeholder="e.g. Keke / Baba"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Age */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Age (Years) *</label>
                    <input 
                      required
                      type="number"
                      min="1"
                      max="18"
                      value={reportForm.age}
                      onChange={(e) => setReportForm(prev => ({ ...prev, age: Number(e.target.value) }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Gender *</label>
                    <select
                      value={reportForm.gender}
                      onChange={(e) => setReportForm(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Height */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Height</label>
                    <input 
                      type="text"
                      value={reportForm.height}
                      onChange={(e) => setReportForm(prev => ({ ...prev, height: e.target.value }))}
                      placeholder="e.g. 110 cm"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Identity Particulars */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Physical Identity Particulars *</label>
                  <textarea 
                    required
                    value={reportForm.physicalDescription}
                    onChange={(e) => setReportForm(prev => ({ ...prev, physicalDescription: e.target.value }))}
                    placeholder="List clothing worn, color of shoes, hairstyle, distinctive scars, skin complexion..."
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 h-16 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Special needs */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Special Needs (e.g. Autism status)</label>
                    <input 
                      type="text"
                      value={reportForm.specialNeeds}
                      onChange={(e) => setReportForm(prev => ({ ...prev, specialNeeds: e.target.value }))}
                      placeholder="e.g. Nonverbal, anxiety prone near train horns"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Medical specifics */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Medical Conditions/Alarms</label>
                    <input 
                      type="text"
                      value={reportForm.medicalConditions}
                      onChange={(e) => setReportForm(prev => ({ ...prev, medicalConditions: e.target.value }))}
                      placeholder="e.g. Severe asthma - needs regular inhaler"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Last seen location */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Last Seen Town / Specific Spot *</label>
                    <input 
                      required
                      type="text"
                      value={reportForm.lastSeenLocation}
                      onChange={(e) => setReportForm(prev => ({ ...prev, lastSeenLocation: e.target.value }))}
                      placeholder="e.g. Likoni Ferry Mainland Ramp, Nairobi Central Plaza"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Weight */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Estimated Weight</label>
                    <input 
                      type="text"
                      value={reportForm.weight}
                      onChange={(e) => setReportForm(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="e.g. 24 kg"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date Missing *</label>
                    <input 
                      required
                      type="date"
                      value={reportForm.lastSeenDate}
                      onChange={(e) => setReportForm(prev => ({ ...prev, lastSeenDate: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Time */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Approximate Hour Sighted *</label>
                    <input 
                      required
                      type="time"
                      value={reportForm.lastSeenTime}
                      onChange={(e) => setReportForm(prev => ({ ...prev, lastSeenTime: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Circumstances */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Circumstances of disappearance *</label>
                  <textarea 
                    required
                    value={reportForm.circumstances}
                    onChange={(e) => setReportForm(prev => ({ ...prev, circumstances: e.target.value }))}
                    placeholder="Provide details on who was with them, potential vehicle plate numbers, transit directions taken..."
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 h-16 focus:outline-none"
                  />
                </div>

                {/* Parent Contact Details */}
                <div className="p-3 bg-slate-950/50 rounded-lg space-y-2 border border-slate-800">
                  <h4 className="text-[10px] font-bold uppercase text-savannah-gold tracking-wider">Verified Contact Guardian</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400">Guardian Name</label>
                      <input 
                        required
                        type="text"
                        value={reportForm.parentName}
                        onChange={(e) => setReportForm(prev => ({ ...prev, parentName: e.target.value }))}
                        placeholder={currentUser.name}
                        className="w-full bg-slate-950 border border-slate-850 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400">Emergency Phone</label>
                      <input 
                        required
                        type="text"
                        value={reportForm.parentPhone}
                        onChange={(e) => setReportForm(prev => ({ ...prev, parentPhone: e.target.value }))}
                        placeholder={currentUser.phone}
                        className="w-full bg-slate-950 border border-slate-850 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Interactive AI Pre-validation Scoring area */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span className="bg-savannah-gold text-slate-950 font-bold px-1.5 py-0.5 rounded text-[10px] font-mono">LIVE INTELLIGENCE</span>
                      <h4 className="text-xs font-bold text-slate-300 font-display">Fast-track AI Risk Level Detector</h4>
                    </div>
                    <button
                      type="button"
                      disabled={isAiValidating}
                      onClick={handleAiCheck}
                      className="bg-safety-blue hover:bg-slate-800 text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded text-slate-100 transition-all border border-slate-700 max-w-xs shrink-0 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isAiValidating ? "Analyzing with Gemini..." : "⚡ Run Pre-Validation"}
                    </button>
                  </div>

                  {aiValidationResult ? (
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                        <span className="text-slate-400">Assigned Risk Score:</span>
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                          aiValidationResult.riskLevel === "CRITICAL" ? "bg-red-600 text-white animate-pulse" : "bg-orange-500 text-white"
                        }`}>
                          {aiValidationResult.riskLevel}
                        </span>
                      </div>
                      <div className="text-[11px] leading-relaxed text-slate-300 bg-slate-900/60 p-2.5 rounded border border-slate-850">
                        <strong>AI Strategic Assessment:</strong> "{aiValidationResult.riskClassificationDetails}"
                      </div>
                      {aiValidationResult.suspiciousFlags?.length > 0 && (
                        <div className="p-2 bg-yellow-950/30 border border-yellow-700/60 rounded text-[10px] text-yellow-300">
                          <strong>Inconsistency Flags Identified:</strong> {aiValidationResult.suspiciousFlags.join(", ")}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 italic">
                      Click the validation button to evaluate image clarity index, route predict patterns, and assign prioritized search vectors automatically using gemini-3.5-flash.
                    </p>
                  )}
                </div>

                {/* Form submit footer */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                  <button 
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="p-2 border border-slate-800 text-slate-400 hover:text-white rounded text-xs px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="bg-sunset-orange hover:bg-orange-600 font-display font-bold text-white text-xs px-5 py-2.5 rounded shadow-lg uppercase tracking-wide cursor-pointer"
                  >
                    🚀 Broadcast Alert
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SUBMIT COMMUNITY SIGHTING MODAL --- */}
      <AnimatePresence>
        {showSightingModal && selectedCase && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 overflow-hidden"
            >
              <div className="flex justify-between items-center border-b border-slate-850 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-savannah-gold" />
                  <h2 className="text-sm font-bold font-display text-slate-100 uppercase tracking-wider">
                    Submit Sighting: {selectedCase.fullName}
                  </h2>
                </div>
                <button 
                  onClick={() => setShowSightingModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSightingSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 mb-1">Your Name (Reporter) *</label>
                  <input
                    required
                    type="text"
                    value={sightingForm.reporterName}
                    onChange={(e) => setSightingForm(prev => ({ ...prev, reporterName: e.target.value }))}
                    placeholder="e.g. Josphat (Matatu Conductor Route 8)"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 mb-1">Callback Phone Number *</label>
                  <input
                    required
                    type="text"
                    value={sightingForm.reporterPhone}
                    onChange={(e) => setSightingForm(prev => ({ ...prev, reporterPhone: e.target.value }))}
                    placeholder="e.g. +254 700 000 000"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 mb-1">Sighting Location / Cross Roads *</label>
                  <input
                    required
                    type="text"
                    value={sightingForm.locationName}
                    onChange={(e) => setSightingForm(prev => ({ ...prev, locationName: e.target.value }))}
                    placeholder="e.g. Near Shell Toll Station, Athi River"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 mb-1">Sighting Clues Description *</label>
                  <textarea
                    required
                    value={sightingForm.description}
                    onChange={(e) => setSightingForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Specify physical context: Was the child carrying anything? What was the adult accompanying him wearing? Where did they walk towards?"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 h-20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 mb-1">Evidence Photo URL (Optional)</label>
                  <input
                    type="url"
                    value={sightingForm.imageUrl}
                    onChange={(e) => setSightingForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                    placeholder="Paste public photo web link of child seen"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowSightingModal(false)}
                    className="py-1.5 px-3 border border-slate-800 text-slate-400 hover:text-white rounded text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#D4A017] hover:bg-amber-600 text-slate-950 font-display font-black text-xs px-4 py-2 rounded uppercase cursor-pointer"
                  >
                    Submit Case Sightings
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MULTIPLE USER AUTHENTICATION & REGISTRATION FLOW OVERLAY --- */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-850 rounded-xl max-w-md w-full p-5 overflow-hidden"
            >
              <div className="flex justify-between items-center border-b border-slate-850 pb-2 mb-4">
                <span className="text-xs font-bold uppercase text-savannah-gold tracking-widest font-display">
                  {authMode === "signin" ? "Sign In Portal" : authMode === "forgot" ? "Retrieve Password" : "Create Security Profile"}
                </span>
                <button 
                  onClick={() => setShowAuthModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Toggle tabs */}
              <div className="flex border-b border-slate-850 mb-4 text-xs font-bold uppercase tracking-wider font-display">
                <button 
                  onClick={() => setAuthMode("signin")}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${authMode === "signin" ? "border-savannah-gold text-white" : "border-transparent text-slate-500 hover:text-slate-300"}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => setAuthMode("signup-ind")}
                  className={`flex-1 py- py-2 text-center border-b-2 transition-all ${authMode === "signup-ind" ? "border-savannah-gold text-white" : "border-transparent text-slate-500 hover:text-slate-300"}`}
                >
                  Sign Up (Individual)
                </button>
                <button 
                  onClick={() => setAuthMode("signup-org")}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${authMode === "signup-org" ? "border-savannah-gold text-white" : "border-transparent text-slate-500 hover:text-slate-300"}`}
                >
                  Organization
                </button>
              </div>

              {authMode === "signin" && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Email / Verified Mobile Phone *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. owanjalamanu@gmail.com or +254 722 000 111" 
                      className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Password *</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none"
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-400">
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" className="accent-savannah-gold" defaultChecked />
                      <span>Remember Me</span>
                    </label>
                    <button 
                      type="button" 
                      onClick={() => setAuthMode("forgot")}
                      className="text-savannah-gold hover:underline"
                    >
                      Forgot Credentials?
                    </button>
                  </div>
                  <button 
                    onClick={() => {
                      alert("Successfully logged in.");
                      setShowAuthModal(false);
                    }}
                    className="w-full bg-safety-blue hover:bg-slate-800 text-white font-bold py-2 rounded text-xs uppercase"
                  >
                    Authenticate Account
                  </button>
                </div>
              )}

              {authMode === "signup-ind" && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Full Name *</label>
                    <input type="text" placeholder="e.g. Grace Mutua" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">National ID / Passport *</label>
                      <input type="text" placeholder="e.g. 33445566" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">County of Residence *</label>
                      <input type="text" placeholder="e.g. Nairobi" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Verified phone number *</label>
                    <input type="text" placeholder="e.g. +254 755 444 555" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Email address *</label>
                    <input type="email" placeholder="grace.mutua@gmail.com" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Password *</label>
                      <input type="password" placeholder="••••••••" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Confirm Password *</label>
                      <input type="password" placeholder="••••••••" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      alert("Successfully signed up. ID verification system is processing in the background.");
                      setShowAuthModal(false);
                    }}
                    className="w-full bg-savannah-gold hover:bg-amber-600 text-slate-950 font-black py-2 rounded text-xs uppercase"
                  >
                    Create Registered Citizen Profile
                  </button>
                </div>
              )}

              {authMode === "signup-org" && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Organization Registered Name *</label>
                    <input type="text" placeholder="e.g. Kenya Child Protection Agency" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Registration/License Number *</label>
                      <input type="text" placeholder="e.g. CO-33291" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Organization Type *</label>
                      <select className="w-full bg-slate-950 border border-slate-850 rounded px-2 py-1.5 text-xs text-slate-300">
                        <option>Non-Governmental Organization (NGO)</option>
                        <option>Police & Security Command Hub</option>
                        <option>Private Medical Hospital / Clinic Facility</option>
                        <option>Transport Fleet Owner (Sacco)</option>
                        <option>Certified Primary/Secondary School Hub</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Primary Contact Representative Full Name *</label>
                    <input type="text" placeholder="e.g. Sister Claire" className="w-full bg-slate-955 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Direct Work Email</label>
                      <input type="email" placeholder="claire@childprotection.or.ke" className="w-full bg-slate-955 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Work Telephone Line</label>
                      <input type="text" placeholder="+254 755 101 202" className="w-full bg-slate-955 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      alert("Organization uploaded. Security agencies will perform physical audit to verify registry permissions.");
                      setShowAuthModal(false);
                    }}
                    className="w-full bg-sunset-orange hover:bg-orange-600 text-white font-black py-2 rounded text-xs uppercase"
                  >
                    Register Certified Organization
                  </button>
                </div>
              )}

              {authMode === "forgot" && (
                <div className="space-y-3 text-xs">
                  <p className="text-[11px] text-slate-400">
                    To reset your credential safety keys, choose recovery media mode below:
                  </p>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Enter registered Email or SMS Phone Line</label>
                    <input type="text" placeholder="grace.mutua@gmail.com" className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => alert("Verification code SMS dispatched.")} className="bg-slate-800 hover:bg-slate-700 py-2 rounded font-semibold text-[10px] text-slate-300">
                      SMS PIN Code
                    </button>
                    <button type="button" onClick={() => alert("Verification Email Link dispatched.")} className="bg-slate-800 hover:bg-slate-700 py-2 rounded font-semibold text-[10px] text-slate-300">
                      Email Link
                    </button>
                    <button type="button" onClick={() => alert("Calling back the verified ID container holder...")} className="bg-slate-800 hover:bg-slate-700 py-2 rounded font-semibold text-[10px] text-slate-300">
                      Voice Code
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer bar */}
      <footer className="bg-slate-950 border-t border-slate-900 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
             <span className="flex items-center gap-1.5 text-acacia-green">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
               <span>SYSTEM RUNNING OPERATIONAL</span>
             </span>
             <span className="text-slate-800">|</span>
             <span>Last updated: June 2026 UTC-Hub</span>
             <span className="text-slate-800">|</span>
             <span>Local Port: 3000 Active</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
             <span className="text-savannah-gold font-bold">AFRICAN CHILD PROTECTION COALITION</span>
             <a href="#" onClick={(e) => { e.preventDefault(); alert("You are on the official rescue agency dashboard portal."); }} className="hover:text-slate-300 transition-all">Privacy Safeguard</a>
             <a href="#" onClick={(e) => { e.preventDefault(); alert("Developed with focus on rapid Amber Alerts recovery for families."); }} className="hover:text-slate-300 transition-all">Rapid AMBER terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
