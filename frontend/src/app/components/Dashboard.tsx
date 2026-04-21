import {
  ChevronDown, Search, Loader2, Clock, PhoneForwarded, ThumbsUp,
  BellRing, CheckCircle2, PhoneOff, AlertCircle,
  ClipboardList, PhoneCall, Hourglass, ThumbsDown, Calendar
} from "lucide-react";
import { Card } from "./ui/card";
import { useState, useEffect } from "react";

import { DashboardApiData, fetchDashboardDataApi } from '../services/dashboardService';

interface DashboardProps {
  isSidebarCollapsed: boolean;
  onNavigateToLogs?: () => void;
  onNavigateToCalendar?: () => void;
}

// Helper to return both the Icon and the Animation Class for the container
const getIconConfig = (label: string, color: string) => {
  const props = { size: 16, color: color, strokeWidth: 2.5 };
  const lower = label.toLowerCase();

  if (lower.includes("worked")) return { icon: <Clock {...props} />, anim: "animate-float" };
  if (lower.includes("follow-up")) return { icon: <PhoneForwarded {...props} />, anim: "animate-bounce-subtle" };
  if (lower.includes("not interested")) return { icon: <ThumbsDown {...props} />, anim: "" };
  if (lower.includes("interested")) return { icon: <ThumbsUp {...props} />, anim: "animate-pulse-subtle" };
  if (lower.includes("alarm")) return { icon: <BellRing {...props} />, anim: "animate-wiggle" };
  if (lower.includes("purchased") || lower.includes("converted")) return { icon: <CheckCircle2 {...props} />, anim: "animate-float" };
  if (lower.includes("wrong")) return { icon: <PhoneOff {...props} />, anim: "" };
  if (lower.includes("invalid")) return { icon: <AlertCircle {...props} />, anim: "" };
  if (lower.includes("assignments")) return { icon: <ClipboardList {...props} />, anim: "" };
  if (lower.includes("valid calls")) return { icon: <PhoneCall {...props} />, anim: "animate-wiggle" };
  if (lower.includes("pending") || lower.includes("later")) return { icon: <Hourglass {...props} />, anim: "animate-pulse-subtle" };

  return { icon: <Search {...props} />, anim: "" };
};

export function Dashboard({ isSidebarCollapsed, onNavigateToLogs, onNavigateToCalendar }: DashboardProps) {
  // 2. STATE MANAGEMENT
  const [selectedWebinar, setSelectedWebinar] = useState("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Date format for input type="date" must be YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [dashboardData, setDashboardData] = useState<DashboardApiData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 3. FETCH DATA FUNCTION
  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchDashboardDataApi();
      setDashboardData(data);

      if (data.webinars.length > 0 && selectedWebinar === "Select Webinar") {
        setSelectedWebinar(data.webinars[0]);
      }
    } catch (err) {
      setError("Failed to load dashboard data. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-full p-2 sm:p-2 lg:p-4 xl:p-6 2xl:p-8 transition-colors duration-500">

      {/* Horizontal Top Bar */}
      <div className="mb-6 p-4 sm:p-5 rounded-2xl" style={{ backgroundColor: "#ffffff", boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.06)" }}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">

          {/* Left Side: Webinar Selection */}
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-[250px]">
              <button
                onClick={() => { if (dashboardData?.webinars && dashboardData.webinars.length > 0) setIsDropdownOpen(!isDropdownOpen); }}
                className={`flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 w-full ${dashboardData?.webinars?.length ? "hover:shadow-md cursor-pointer" : "cursor-not-allowed opacity-70"}`}
                style={{ backgroundColor: "#F9FAFB", border: "1px solid #e5e7eb", fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 500, color: "#071028", textAlign: "left" }}
              >
                <span className="truncate">
                  {isLoading ? "Loading..." : dashboardData?.webinars?.length && dashboardData.webinars.length > 0 ? selectedWebinar : "No Data"}
                </span>
                <ChevronDown className="w-4 h-4 transition-transform duration-200 shrink-0" style={{ color: "#64748b", transform: isDropdownOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
              </button>

              {isDropdownOpen && dashboardData?.webinars && dashboardData.webinars.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-full rounded-xl overflow-hidden z-20" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}>
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {dashboardData.webinars.map((webinar, idx) => (
                      <button
                        key={idx}
                        onClick={() => { setSelectedWebinar(webinar); setIsDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors"
                        style={{ fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 500, color: "#071028", borderBottom: idx !== dashboardData.webinars.length - 1 ? "1px solid #f3f4f6" : "none" }}
                      >
                        {webinar}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Date Range and Search */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 ml-auto w-full lg:w-auto">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 bg-gray-50/50 p-1.5 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 px-3">
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#64748b", textTransform: "uppercase" }}>From</span>
                <div className="relative">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="pl-3 pr-2 py-1.5 rounded-lg outline-none cursor-pointer hover:bg-white transition-colors"
                    style={{ backgroundColor: "transparent", border: "1px solid #e5e7eb", fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 500, color: "#071028" }}
                  />
                </div>
              </div>
              <div className="hidden sm:block w-px h-4 bg-gray-200" />
              <div className="flex items-center gap-2 px-3">
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#64748b", textTransform: "uppercase" }}>To</span>
                <div className="relative">
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="pl-3 pr-2 py-1.5 rounded-lg outline-none cursor-pointer hover:bg-white transition-colors"
                    style={{ backgroundColor: "transparent", border: "1px solid #e5e7eb", fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 500, color: "#071028" }}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={fetchDashboardData}
              className="px-6 py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 w-full sm:w-auto justify-center"
              style={{ backgroundColor: "#22B573", fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 600, color: "#ffffff", border: "none" }}
            >
              <Search className="w-4 h-4" /> Find
            </button>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-green-500 mb-4" />
          <p className="text-gray-500 font-medium">Loading Dashboard Data...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-center border border-red-200 mb-6">{error}</div>
      )}

      {!isLoading && dashboardData && (
        <>
          <Card className="mb-6 p-5 sm:p-6 lg:p-7 border" style={{ backgroundColor: "#ffffff", borderColor: "#e5e7eb", borderRadius: "16px", boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)" }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5" style={{ borderBottom: "1px solid #e5e7eb" }}>
              <h2 className="mb-6" style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 700, color: "#071028" }}>My Activity</h2>
              <button
                onClick={onNavigateToLogs}
                className="px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-md hover:scale-105"
                style={{ backgroundColor: "#071028", fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 600, color: "#ffffff", border: "none" }}
              >
                View Activity Logs
              </button>            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">

              {/* Total Worked */}
              <div className="p-4 rounded-2xl transition-all duration-200 hover:shadow-md" style={{ backgroundColor: "rgba(34, 181, 115, 0.08)", border: "1px solid #22B573" }}>
                <div className="flex justify-between items-start mb-2">
                  <div style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 600, color: "#22B573", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Total Worked
                  </div>
                  {/* Container Animation Applied Here */}
                  <div className={`p-1.5 rounded-lg ${getIconConfig("worked", "#22B573").anim}`} style={{ backgroundColor: "rgba(34, 181, 115, 0.15)" }}>
                    {getIconConfig("worked", "#22B573").icon}
                  </div>
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(20px, 3vw, 24px)", fontWeight: 800, color: "#22B573" }}>
                  {dashboardData.totalWorked}
                </div>
              </div>

              {dashboardData.myActivityBreakdown.map((item, index) => {
                const iconConf = getIconConfig(item.label, item.color);
                return (
                  <div
                    key={index}
                    onClick={() => {
                      if (item.label.toLowerCase().includes('alarm') && onNavigateToCalendar) {
                        onNavigateToCalendar();
                      }
                    }}
                    className={`p-4 rounded-2xl transition-all duration-200 hover:shadow-md ${item.label.toLowerCase().includes('alarm') ? 'cursor-pointer hover:scale-[1.02]' : ''}`}
                    style={{ backgroundColor: "#F9FAFB", border: `1px solid ${item.color}30` }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 500, color: "#64748b" }}>
                        {item.label}
                      </div>
                      {/* Container Animation Applied Here */}
                      <div className={`p-1.5 rounded-lg ${iconConf.anim}`} style={{ backgroundColor: `${item.color}15` }}>
                        {iconConf.icon}
                      </div>
                    </div>
                    <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(20px, 3vw, 24px)", fontWeight: 700, color: item.color }}>
                      {item.count}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="space-y-5">
            {dashboardData.employees.map((employee, empIndex) => (
              <Card key={empIndex} className="p-5 sm:p-6 lg:p-7 border" style={{ backgroundColor: "#ffffff", borderColor: "#e5e7eb", borderRadius: "16px", boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)" }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5" style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: employee.status === "Offline" ? "#ef4444" : "#22B573", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />
                      <div className="absolute w-3 h-3 rounded-full" style={{ backgroundColor: employee.status === "Offline" ? "#ef4444" : "#22B573", opacity: 0.5, animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite" }} />
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(14px, 2vw, 16px)", fontWeight: 600, color: "#071028", marginBottom: "2px" }}>{employee.email}</h3>
                      <div className="flex items-center gap-2">
                        <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", fontWeight: 500, color: employee.status === "Offline" ? "#ef4444" : "#22B573" }}>{employee.status}</span>
                        <span style={{ fontFamily: "Inter, sans-serif", fontSize: "12px", color: "#64748b" }}>• {employee.timestamp}</span>
                      </div>
                    </div>
                  </div>
                  <button className="px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-md" style={{ backgroundColor: "#071028", fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 600, color: "#ffffff", border: "none" }}>Logs</button>
                </div>

                <div className="mb-6">
                  <h4 className="mb-4" style={{ fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 600, color: "#071028", textTransform: "uppercase", letterSpacing: "0.5px" }}>Overall Summary</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">

                    {/* Overall Summary Cards */}
                    <div className="p-4 rounded-2xl" style={{ backgroundColor: "rgba(147, 197, 253, 0.15)", border: "1px solid rgba(59, 130, 246, 0.3)" }}>
                      <div className="flex justify-between items-start mb-2">
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontWeight: 500, color: "#64748b" }}>Assignments</div>
                        <div className={`p-1.5 rounded-lg ${getIconConfig("Assignments", "#3b82f6").anim}`} style={{ backgroundColor: "rgba(59, 130, 246, 0.15)" }}>
                          {getIconConfig("Assignments", "#3b82f6").icon}
                        </div>
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 700, color: "#3b82f6" }}>{employee.overallSummary.assignments}</div>
                    </div>

                    <div className="p-4 rounded-2xl" style={{ backgroundColor: "rgba(134, 239, 172, 0.15)", border: "1px solid rgba(34, 197, 94, 0.3)" }}>
                      <div className="flex justify-between items-start mb-2">
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontWeight: 500, color: "#64748b" }}>Worked</div>
                        <div className={`p-1.5 rounded-lg ${getIconConfig("Worked", "#22B573").anim}`} style={{ backgroundColor: "rgba(34, 197, 94, 0.15)" }}>
                          {getIconConfig("Worked", "#22B573").icon}
                        </div>
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 700, color: "#22B573" }}>{employee.overallSummary.worked}</div>
                    </div>

                    <div className="p-4 rounded-2xl" style={{ backgroundColor: "rgba(196, 181, 253, 0.15)", border: "1px solid rgba(139, 92, 246, 0.3)" }}>
                      <div className="flex justify-between items-start mb-2">
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontWeight: 500, color: "#64748b" }}>Valid Calls</div>
                        <div className={`p-1.5 rounded-lg ${getIconConfig("Valid Calls", "#8b5cf6").anim}`} style={{ backgroundColor: "rgba(139, 92, 246, 0.15)" }}>
                          {getIconConfig("Valid Calls", "#8b5cf6").icon}
                        </div>
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 700, color: "#8b5cf6" }}>{employee.overallSummary.validCalls}</div>
                    </div>

                    <div className="p-4 rounded-2xl" style={{ backgroundColor: "rgba(254, 202, 202, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
                      <div className="flex justify-between items-start mb-2">
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontWeight: 500, color: "#64748b" }}>Pending</div>
                        <div className={`p-1.5 rounded-lg ${getIconConfig("Pending", "#ef4444").anim}`} style={{ backgroundColor: "rgba(239, 68, 68, 0.15)" }}>
                          {getIconConfig("Pending", "#ef4444").icon}
                        </div>
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 700, color: "#ef4444" }}>{employee.overallSummary.pending}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-4" style={{ fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 600, color: "#071028", textTransform: "uppercase", letterSpacing: "0.5px" }}>Status Breakdown</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {employee.statusBreakdown.map((status, statusIndex) => {
                      const iconConf = getIconConfig(status.label, status.color);
                      return (
                        <div key={statusIndex} className="p-3.5 rounded-xl transition-all duration-200 hover:shadow-sm" style={{ backgroundColor: "#F9FAFB", border: `1px solid ${status.color}30` }}>
                          <div className="flex justify-between items-start mb-2">
                            <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", fontWeight: 500, color: "#64748b" }}>{status.label}</div>
                            {/* Container Animation Applied Here */}
                            <div className={`p-1.5 rounded-lg ${iconConf.anim}`} style={{ backgroundColor: `${status.color}15` }}>
                              {iconConf.icon}
                            </div>
                          </div>
                          <div style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(16px, 2.5vw, 20px)", fontWeight: 700, color: status.color }}>{status.count}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* CONTINUOUS ICON CONTAINER ANIMATIONS */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes ping {
            75%, 100% { transform: scale(2); opacity: 0; }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-3px); }
          }
          @keyframes wiggle {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(-8deg); }
            75% { transform: rotate(8deg); }
          }
          @keyframes bounce-subtle {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-2px); }
          }

          /* Animation Classes (applied to the div wrapper) */
          .animate-float { animation: float 3s ease-in-out infinite; }
          .animate-wiggle { animation: wiggle 2s ease-in-out infinite; }
          .animate-bounce-subtle { animation: bounce-subtle 2s ease-in-out infinite; }
          .animate-pulse-subtle { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #e2e8f0;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #cbd5e1;
          }
        `}
      </style>
    </div>
  );
}