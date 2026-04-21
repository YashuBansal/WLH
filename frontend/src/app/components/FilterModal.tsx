import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";

import { ChevronUp, Star, X, Plus, Trash2, Search, CheckIcon } from "lucide-react";

import { useState, useRef, useEffect } from "react";

import { TagInput } from "./TagInput";

interface FilterModalProps {
  showFilters: boolean;

  setShowFilters: (show: boolean) => void;

  filterTab: "simple" | "advanced";

  setFilterTab: (tab: "simple" | "advanced") => void;

  theme: string;

  // Filter states - All arrays for multi-value tags

  filterEmail: string[];

  setFilterEmail: (value: string[]) => void;

  filterPhone: string[];

  setFilterPhone: (value: string[]) => void;

  filterFirstName: string[];

  setFilterFirstName: (value: string[]) => void;

  filterLastName: string[];

  setFilterLastName: (value: string[]) => void;

  filterAssignedTo: string[];

  setFilterAssignedTo: (value: string[]) => void;

  filterStatus: string[];

  setFilterStatus: (value: string[]) => void;

  filterGender: string[];

  setFilterGender: (value: string[]) => void;

  filterLocation: string[];

  setFilterLocation: (value: string[]) => void;

  filterSource: string[];

  setFilterSource: (value: string[]) => void;

  filterTags: string[];

  setFilterTags: (value: string[]) => void;

  filterEnrollments: string[];

  setFilterEnrollments: (value: string[]) => void;

  filterMinRegisteredWebinars: string;

  setFilterMinRegisteredWebinars: (value: string) => void;

  filterMaxRegisteredWebinars: string;

  setFilterMaxRegisteredWebinars: (value: string) => void;

  filterMinAttendedWebinars: string;

  setFilterMinAttendedWebinars: (value: string) => void;

  filterMaxAttendedWebinars: string;

  setFilterMaxAttendedWebinars: (value: string) => void;

  filterMinPastMeetingDuration: string;

  setFilterMinPastMeetingDuration: (value: string) => void;

  filterMaxPastMeetingDuration: string;

  setFilterMaxPastMeetingDuration: (value: string) => void;

  // Advanced Filter States

  filterLogic: "AND" | "OR";

  setFilterLogic: (logic: "AND" | "OR") => void;

  filterConditions: Array<{
    id: number;

    field: string;

    operator: string;

    value: string;

    include: boolean;

    dateFrom?: string;

    dateTo?: string;
  }>;

  handleAddCondition: () => void;

  handleRemoveCondition: (id: number) => void;

  handleUpdateCondition: (
    id: number,
    key: string,
    value: any,
  ) => void;

  getOperatorsForField: (
    field: string,
  ) => Array<{ value: string; label: string }>;

  // Handler functions

  handleResetFilters: () => void;

  handleApplyFilters: () => void;

  onSavePreset?: (name: string) => void;
}

export function FilterModal({
  showFilters,

  setShowFilters,

  filterTab,

  setFilterTab,

  theme,

  filterEmail,

  setFilterEmail,

  filterPhone,

  setFilterPhone,

  filterFirstName,

  setFilterFirstName,

  filterLastName,

  setFilterLastName,

  filterAssignedTo,

  setFilterAssignedTo,

  filterStatus,

  setFilterStatus,

  filterGender,

  setFilterGender,

  filterLocation,

  setFilterLocation,

  filterSource,

  setFilterSource,

  filterTags,

  setFilterTags,

  filterEnrollments,

  setFilterEnrollments,

  filterMinRegisteredWebinars,

  setFilterMinRegisteredWebinars,

  filterMaxRegisteredWebinars,

  setFilterMaxRegisteredWebinars,

  filterMinAttendedWebinars,

  setFilterMinAttendedWebinars,

  filterMaxAttendedWebinars,

  setFilterMaxAttendedWebinars,

  filterMinPastMeetingDuration,

  setFilterMinPastMeetingDuration,

  filterMaxPastMeetingDuration,

  setFilterMaxPastMeetingDuration,

  filterLogic,

  setFilterLogic,

  filterConditions,

  handleAddCondition,

  handleRemoveCondition,

  handleUpdateCondition,

  getOperatorsForField,

  handleResetFilters,

  handleApplyFilters,

  onSavePreset,
}: FilterModalProps) {
  // Preset Name Dialog States

  const [showPresetDialog, setShowPresetDialog] =
    useState(false);

  const [presetNameInput, setPresetNameInput] = useState("");

  // Dropdown states

  const [isStatusDropdownOpen, setIsStatusDropdownOpen] =
    useState(false);

  const [isGenderDropdownOpen, setIsGenderDropdownOpen] =
    useState(false);

  const [
    isAssignedToDropdownOpen,
    setIsAssignedToDropdownOpen,
  ] = useState(false);

  const [
    isEnrollmentsDropdownOpen,
    setIsEnrollmentsDropdownOpen,
  ] = useState(false);

  // Dropdown position states (true = dropdown, false = dropup)

  const [statusDropPosition, setStatusDropPosition] =
    useState(true);

  const [genderDropPosition, setGenderDropPosition] =
    useState(true);

  const [assignedToDropPosition, setAssignedToDropPosition] =
    useState(true);

  const [enrollmentsDropPosition, setEnrollmentsDropPosition] =
    useState(true);

  // Dropdown refs

  const statusDropdownRef = useRef<HTMLDivElement>(null);

  const genderDropdownRef = useRef<HTMLDivElement>(null);

  const assignedToDropdownRef = useRef<HTMLDivElement>(null);

  const enrollmentsDropdownRef = useRef<HTMLDivElement>(null);

  // Products list for enrollments dropdown

  const products = [
    "Digital Marketing Course",

    "Web Development Bootcamp",

    "Data Science Program",

    "UI/UX Design Course",

    "Business Analytics",

    "AI & Machine Learning",

    "Mobile App Development",

    "Cloud Computing Course",

    "Cybersecurity Essentials",

    "Product Management",
  ];

  // Status options

  const statusOptions = [
    "Interested",
    "Not Interested",
    "Follow-Up Required",
    "Converted",
    "Asked to Call Later",
    "Need More Information",
    "Parent/Spouse Spoke",
    "Language Barrier",
    "Already Purchased",
    "Wants Demo",
    "Number Busy",
    "Switched Off",
    "Not Reachable / No Network",
    "No Answer",
    "Call Disconnected Immediately",
    "Phone Number Invalid",
    "Wrong Number",
    "Fake Lead",
    "Do Not Call Again",
    "Abusive/Misbehaved",
    "Technical Issue During Call",
    "Irrelevant Lead"
  ];

  const [statusSearch, setStatusSearch] = useState("");
  const filteredStatusOptions = statusOptions.filter(opt => 
    opt.toLowerCase().includes(statusSearch.toLowerCase())
  );

  // Gender options

  const genderOptions = ["Male", "Female", "Other"];

  // Assigned To options

  const assignedToOptions = [
    "Rahul",
    "Priya",
    "Amit",
    "Sneha",
    "Vikram",
    "Anjali",
    "Unassigned",
  ];

  // Handle Save Preset

  const handleSavePresetClick = () => {
    setShowPresetDialog(true);
  };

  const handleConfirmSavePreset = () => {
    if (!presetNameInput.trim()) {
      return;
    }

    if (onSavePreset) {
      onSavePreset(presetNameInput.trim());
    }

    setPresetNameInput("");

    setShowPresetDialog(false);
  };

  const handleCancelPresetDialog = () => {
    setPresetNameInput("");

    setShowPresetDialog(false);
  };

  // Calculate dropdown position

  const calculateDropPosition = (
    ref: React.RefObject<HTMLDivElement | null>,
  ) => {
    if (!ref.current) return true;

    const rect = ref.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Prefer downward opening unless space below is very small (< 180px)
    // AND there's significantly more space above.
    if (spaceBelow < 180 && spaceAbove > spaceBelow) {
      return false; // Open UP
    }
    return true; // Open DOWN
  };

  // Update position when dropdowns open

  useEffect(() => {
    if (isStatusDropdownOpen) {
      setStatusDropPosition(
        calculateDropPosition(statusDropdownRef),
      );
    }
  }, [isStatusDropdownOpen]);

  useEffect(() => {
    if (isGenderDropdownOpen) {
      setGenderDropPosition(
        calculateDropPosition(genderDropdownRef),
      );
    }
  }, [isGenderDropdownOpen]);

  useEffect(() => {
    if (isAssignedToDropdownOpen) {
      setAssignedToDropPosition(
        calculateDropPosition(assignedToDropdownRef),
      );
    }
  }, [isAssignedToDropdownOpen]);

  useEffect(() => {
    if (isEnrollmentsDropdownOpen) {
      setEnrollmentsDropPosition(
        calculateDropPosition(enrollmentsDropdownRef),
      );
    }
  }, [isEnrollmentsDropdownOpen]);

  // Close dropdowns when clicking outside

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsStatusDropdownOpen(false);
      }

      if (
        genderDropdownRef.current &&
        !genderDropdownRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsGenderDropdownOpen(false);
      }

      if (
        assignedToDropdownRef.current &&
        !assignedToDropdownRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsAssignedToDropdownOpen(false);
      }

      if (
        enrollmentsDropdownRef.current &&
        !enrollmentsDropdownRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsEnrollmentsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
  }, []);

  // Toggle multi-select functions

  const toggleStatus = (status: string) => {
    if (filterStatus.includes(status)) {
      setFilterStatus(filterStatus.filter((s) => s !== status));
    } else {
      setFilterStatus([...filterStatus, status]);
    }
  };

  const toggleGender = (gender: string) => {
    if (filterGender.includes(gender)) {
      setFilterGender(filterGender.filter((g) => g !== gender));
    } else {
      setFilterGender([...filterGender, gender]);
    }
  };

  const toggleAssignedTo = (person: string) => {
    if (filterAssignedTo.includes(person)) {
      setFilterAssignedTo(
        filterAssignedTo.filter((p) => p !== person),
      );
    } else {
      setFilterAssignedTo([...filterAssignedTo, person]);
    }
  };

  const toggleEnrollment = (product: string) => {
    if (filterEnrollments.includes(product)) {
      setFilterEnrollments(
        filterEnrollments.filter((p) => p !== product),
      );
    } else {
      setFilterEnrollments([...filterEnrollments, product]);
    }
  };

  return (
    <Dialog open={showFilters} onOpenChange={setShowFilters}>
      <DialogContent
        className="sm:max-w-[1100px] max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor:
            theme === "dark" ? "#1f2937" : "white",

          border: `1px solid ${theme === "dark" ? "#374151" : "#e5e7eb"}`,
        }}
      >
        <DialogHeader className="pb-1.5">
          <div className="flex items-center justify-between gap-4 pr-12">
            <DialogTitle
              style={{
                fontFamily: "Inter, sans-serif",

                fontSize: "18px",

                fontWeight: 700,

                color: theme === "dark" ? "#f1f5f9" : "#1e293b",

                marginBottom: 0,
              }}
            >
              Filter Leads
            </DialogTitle>

            <DialogDescription
              style={{
                fontFamily: "Inter, sans-serif",

                fontSize: "12px",

                fontWeight: 500,

                color: "#64748b",

                marginTop: 0,
              }}
            >
              Apply filters to find specific leads
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Tabs */}

        <div
          className="flex gap-2 mt-1.5 border-b"
          style={{
            borderColor:
              theme === "dark" ? "#374151" : "#e5e7eb",
          }}
        >
          <button
            onClick={() => setFilterTab("simple")}
            className="px-4 py-1.5 transition-all duration-300"
            style={{
              fontFamily: "Inter, sans-serif",

              fontSize: "13px",

              fontWeight: 600,

              color:
                filterTab === "simple"
                  ? "#22B573"
                  : theme === "dark"
                    ? "#94a3b8"
                    : "#64748b",

              borderBottom:
                filterTab === "simple"
                  ? "2px solid #22B573"
                  : "2px solid transparent",

              marginBottom: "-1px",
            }}
          >
            Simple Filters
          </button>

          <button
            onClick={() => setFilterTab("advanced")}
            className="px-4 py-1.5 transition-all duration-300"
            style={{
              fontFamily: "Inter, sans-serif",

              fontSize: "13px",

              fontWeight: 600,

              color:
                filterTab === "advanced"
                  ? "#22B573"
                  : theme === "dark"
                    ? "#94a3b8"
                    : "#64748b",

              borderBottom:
                filterTab === "advanced"
                  ? "2px solid #22B573"
                  : "2px solid transparent",

              marginBottom: "-1px",
            }}
          >
            Advanced Filters
          </button>
        </div>

        {/* Simple Filters Tab */}

        {filterTab === "simple" && (
          <div className="grid grid-cols-2 gap-x-5 gap-y-2 mt-2">
            {/* Email */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Email
              </label>

              <TagInput
                tags={filterEmail}
                setTags={setFilterEmail}
                placeholder="Type email and press Enter..."
                theme={theme}
              />
            </div>

            {/* First Name */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                First Name
              </label>

              <TagInput
                tags={filterFirstName}
                setTags={setFilterFirstName}
                placeholder="Type first name and press Enter..."
                theme={theme}
              />
            </div>

            {/* Last Name */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Last Name
              </label>

              <TagInput
                tags={filterLastName}
                setTags={setFilterLastName}
                placeholder="Type last name and press Enter..."
                theme={theme}
              />
            </div>

            {/* Status */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Status
              </label>

              <div ref={statusDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setIsStatusDropdownOpen(
                      !isStatusDropdownOpen,
                    )
                  }
                  className="w-full px-2 py-1 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex flex-wrap gap-1.5 items-center min-h-[34px]"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,

                    textAlign: "left",
                  }}
                >
                  {/* Selected Status Badges */}

                  {filterStatus.length === 0 ? (
                    <span
                      style={{
                        color:
                          theme === "dark"
                            ? "#9ca3af"
                            : "#6b7280",
                        flex: 1,
                      }}
                    >
                      Select Status
                    </span>
                  ) : (
                    <>
                      {filterStatus.map((status, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 px-2 py-0.5 rounded transition-all duration-200"
                          style={{
                            backgroundColor: "#22B573",

                            color: "white",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "12px",

                            fontWeight: 500,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <span>{status}</span>

                          <div
                            onClick={(e) => {
                              e.stopPropagation();

                              toggleStatus(status);
                            }}
                            className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  <ChevronUp
                    className="w-4 h-4 transition-transform flex-shrink-0 ml-auto"
                    style={{
                      transform: isStatusDropdownOpen
                        ? "rotate(0deg)"
                        : "rotate(180deg)",

                      color:
                        theme === "dark"
                          ? "#9ca3af"
                          : "#6b7280",
                    }}
                  />
                </button>

                {isStatusDropdownOpen && (
                  <div
                    className="absolute left-0 right-0 rounded-xl border overflow-hidden shadow-2xl z-50 flex flex-col"
                    style={{
                      backgroundColor: theme === "dark" ? "#1f2937" : "white",
                      borderColor: theme === "dark" ? "#374151" : "#e5e7eb",
                      maxHeight: "320px",
                      ...(statusDropPosition
                        ? { top: "100%", marginTop: "8px" }
                        : {
                            bottom: "100%",
                            marginBottom: "8px",
                          }),
                    }}
                  >
                    {/* Search Bar */}
                    <div className="p-2 border-b" style={{ borderColor: theme === "dark" ? "#374151" : "#f1f5f9" }}>
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search statuses..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border outline-none focus:ring-1 focus:ring-blue-500"
                          style={{
                            backgroundColor: theme === "dark" ? "#111827" : "#f9fafb",
                            borderColor: theme === "dark" ? "#374151" : "#e5e7eb",
                            color: theme === "dark" ? "#f1f5f9" : "#1e293b",
                          }}
                          value={statusSearch}
                          onChange={(e) => setStatusSearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div
                      className="px-3 py-2 border-b flex justify-between items-center"
                      style={{
                        backgroundColor: theme === "dark" ? "#111827" : "#f9fafb",
                        borderColor: theme === "dark" ? "#374151" : "#f1f5f9",
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (filterStatus.length === statusOptions.length) {
                            setFilterStatus([]);
                          } else {
                            setFilterStatus([...statusOptions]);
                          }
                        }}
                        className="text-[11px] font-bold text-blue-500 hover:text-blue-600 transition-colors"
                      >
                        {filterStatus.length === statusOptions.length ? "Deselect All" : "Select All"}
                      </button>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                        {filterStatus.length} Selected
                      </span>
                    </div>

                    {/* Options List */}
                    <div className="overflow-y-auto custom-scrollbar flex-1">
                      {filteredStatusOptions.length === 0 ? (
                        <div className="p-4 text-center text-gray-400 text-xs">No matching statuses</div>
                      ) : (
                        filteredStatusOptions.map((status) => (
                          <label
                            key={status}
                            className="w-full px-3 py-2 flex items-center gap-3 cursor-pointer transition-all hover:bg-black/5 dark:hover:bg-white/5"
                            style={{ color: theme === "dark" ? "#cbd5e1" : "#334155" }}
                          >
                            <div className="relative flex items-center justify-center">
                              <input
                                type="checkbox"
                                checked={filterStatus.includes(status)}
                                onChange={() => toggleStatus(status)}
                                className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 checked:bg-blue-600 checked:border-blue-600 transition-all"
                              />
                              <CheckIcon className="absolute w-3 h-3 text-white scale-0 peer-checked:scale-100 transition-transform pointer-events-none" />
                            </div>
                            <span className="text-sm font-medium">{status}</span>
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gender */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Gender
              </label>

              <div ref={genderDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setIsGenderDropdownOpen(
                      !isGenderDropdownOpen,
                    )
                  }
                  className="w-full px-2 py-1 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex flex-wrap gap-1.5 items-center min-h-[34px]"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,

                    textAlign: "left",
                  }}
                >
                  {/* Selected Gender Badges */}

                  {filterGender.length === 0 ? (
                    <span
                      style={{
                        color:
                          theme === "dark"
                            ? "#9ca3af"
                            : "#6b7280",
                        flex: 1,
                      }}
                    >
                      Select Gender
                    </span>
                  ) : (
                    <>
                      {filterGender.map((gender, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 px-2 py-0.5 rounded transition-all duration-200"
                          style={{
                            backgroundColor: "#22B573",

                            color: "white",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "12px",

                            fontWeight: 500,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <span>{gender}</span>

                          <div
                            onClick={(e) => {
                              e.stopPropagation();

                              toggleGender(gender);
                            }}
                            className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  <ChevronUp
                    className="w-4 h-4 transition-transform flex-shrink-0 ml-auto"
                    style={{
                      transform: isGenderDropdownOpen
                        ? "rotate(0deg)"
                        : "rotate(180deg)",

                      color:
                        theme === "dark"
                          ? "#9ca3af"
                          : "#6b7280",
                    }}
                  />
                </button>

                {isGenderDropdownOpen && (
                  <div
                    className="absolute left-0 right-0 rounded-lg border overflow-hidden shadow-lg z-10"
                    style={{
                      backgroundColor:
                        theme === "dark" ? "#374151" : "white",

                      borderColor:
                        theme === "dark"
                          ? "#4b5563"
                          : "#e5e7eb",

                      maxHeight: "200px",

                      overflowY: "auto",

                      ...(genderDropPosition
                        ? { top: "100%", marginTop: "4px" }
                        : {
                            bottom: "100%",
                            marginBottom: "4px",
                          }),
                    }}
                  >
                    {/* Select All / Clear All */}

                    <div
                      className="px-3 py-2 border-b"
                      style={{
                        borderColor:
                          theme === "dark"
                            ? "#4b5563"
                            : "#e5e7eb",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            filterGender.length ===
                            genderOptions.length
                          ) {
                            setFilterGender([]);
                          } else {
                            setFilterGender([...genderOptions]);
                          }
                        }}
                        className="transition-colors"
                        style={{
                          color: "#22B573",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "12px",

                          fontWeight: 600,

                          background: "none",

                          border: "none",

                          cursor: "pointer",

                          padding: 0,

                          textAlign: "left",
                        }}
                      >
                        {filterGender.length ===
                        genderOptions.length
                          ? "Clear All"
                          : "Select All"}
                      </button>
                    </div>

                    {genderOptions.map((gender) => (
                      <label
                        key={gender}
                        className="w-full px-3 py-2 transition-colors flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: "transparent",

                          color:
                            theme === "dark"
                              ? "#f1f5f9"
                              : "#1e293b",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "13px",

                          fontWeight: 400,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            theme === "dark"
                              ? "#4b5563"
                              : "#f9fafb";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "transparent";
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={filterGender.includes(
                            gender,
                          )}
                          onChange={() => toggleGender(gender)}
                          className="w-4 h-4 rounded"
                          style={{
                            accentColor: "#22B573",

                            cursor: "pointer",
                          }}
                        />

                        {gender}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Source */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Source
              </label>

              <TagInput
                tags={filterSource}
                setTags={setFilterSource}
                placeholder="Type source and press Enter..."
                theme={theme}
              />
            </div>

            {/* Tags */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Tags
              </label>

              <TagInput
                tags={filterTags}
                setTags={setFilterTags}
                placeholder="Type tag and press Enter..."
                theme={theme}
              />
            </div>

            {/* Registered Webinars */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Registered Webinars
              </label>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filterMinRegisteredWebinars}
                  onChange={(e) =>
                    setFilterMinRegisteredWebinars(
                      e.target.value,
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />

                <input
                  type="number"
                  placeholder="Max"
                  value={filterMaxRegisteredWebinars}
                  onChange={(e) =>
                    setFilterMaxRegisteredWebinars(
                      e.target.value,
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />
              </div>
            </div>

            {/* Attended Webinars */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Attended Webinars
              </label>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filterMinAttendedWebinars}
                  onChange={(e) =>
                    setFilterMinAttendedWebinars(e.target.value)
                  }
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />

                <input
                  type="number"
                  placeholder="Max"
                  value={filterMaxAttendedWebinars}
                  onChange={(e) =>
                    setFilterMaxAttendedWebinars(e.target.value)
                  }
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />
              </div>
            </div>

            {/* Past Meeting Duration */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Past Meeting Duration (hh:mm)
              </label>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Min (e.g. 01:30)"
                  value={filterMinPastMeetingDuration}
                  onChange={(e) => {
                    const value = e.target.value;

                    // Only allow digits and colon, max format hh:mm

                    if (
                      /^[0-9:]*$/.test(value) &&
                      value.length <= 5
                    ) {
                      setFilterMinPastMeetingDuration(value);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />

                <input
                  type="text"
                  placeholder="Max (e.g. 03:00)"
                  value={filterMaxPastMeetingDuration}
                  onChange={(e) => {
                    const value = e.target.value;

                    // Only allow digits and colon, max format hh:mm

                    if (
                      /^[0-9:]*$/.test(value) &&
                      value.length <= 5
                    ) {
                      setFilterMaxPastMeetingDuration(value);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,
                  }}
                />
              </div>
            </div>

            {/* Phone */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Phone
              </label>

              <TagInput
                tags={filterPhone}
                setTags={setFilterPhone}
                placeholder="Type phone and press Enter..."
                theme={theme}
              />
            </div>

            {/* Location */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Location
              </label>

              <TagInput
                tags={filterLocation}
                setTags={setFilterLocation}
                placeholder="Type location and press Enter..."
                theme={theme}
              />
            </div>

            {/* Assigned To */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Assigned To
              </label>

              <div
                ref={assignedToDropdownRef}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() =>
                    setIsAssignedToDropdownOpen(
                      !isAssignedToDropdownOpen,
                    )
                  }
                  className="w-full px-2 py-1 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex flex-wrap gap-1.5 items-center min-h-[34px]"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,

                    textAlign: "left",
                  }}
                >
                  {/* Selected Assigned To Badges */}

                  {filterAssignedTo.length === 0 ? (
                    <span
                      style={{
                        color:
                          theme === "dark"
                            ? "#9ca3af"
                            : "#6b7280",
                        flex: 1,
                      }}
                    >
                      Select Person
                    </span>
                  ) : (
                    <>
                      {filterAssignedTo.map((person, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 px-2 py-0.5 rounded transition-all duration-200"
                          style={{
                            backgroundColor: "#22B573",

                            color: "white",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "12px",

                            fontWeight: 500,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <span>{person}</span>

                          <div
                            onClick={(e) => {
                              e.stopPropagation();

                              toggleAssignedTo(person);
                            }}
                            className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  <ChevronUp
                    className="w-4 h-4 transition-transform flex-shrink-0 ml-auto"
                    style={{
                      transform: isAssignedToDropdownOpen
                        ? "rotate(0deg)"
                        : "rotate(180deg)",

                      color:
                        theme === "dark"
                          ? "#9ca3af"
                          : "#6b7280",
                    }}
                  />
                </button>

                {isAssignedToDropdownOpen && (
                  <div
                    className="absolute left-0 right-0 rounded-lg border overflow-hidden shadow-lg z-10"
                    style={{
                      backgroundColor:
                        theme === "dark" ? "#374151" : "white",

                      borderColor:
                        theme === "dark"
                          ? "#4b5563"
                          : "#e5e7eb",

                      maxHeight: "200px",

                      overflowY: "auto",

                      ...(assignedToDropPosition
                        ? { top: "100%", marginTop: "4px" }
                        : {
                            bottom: "100%",
                            marginBottom: "4px",
                          }),
                    }}
                  >
                    {/* Select All / Clear All */}

                    <div
                      className="px-3 py-2 border-b"
                      style={{
                        borderColor:
                          theme === "dark"
                            ? "#4b5563"
                            : "#e5e7eb",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            filterAssignedTo.length ===
                            assignedToOptions.length
                          ) {
                            setFilterAssignedTo([]);
                          } else {
                            setFilterAssignedTo([
                              ...assignedToOptions,
                            ]);
                          }
                        }}
                        className="transition-colors"
                        style={{
                          color: "#22B573",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "12px",

                          fontWeight: 600,

                          background: "none",

                          border: "none",

                          cursor: "pointer",

                          padding: 0,

                          textAlign: "left",
                        }}
                      >
                        {filterAssignedTo.length ===
                        assignedToOptions.length
                          ? "Clear All"
                          : "Select All"}
                      </button>
                    </div>

                    {assignedToOptions.map((option) => (
                      <label
                        key={option}
                        className="w-full px-3 py-2 transition-colors flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: "transparent",

                          color:
                            theme === "dark"
                              ? "#f1f5f9"
                              : "#1e293b",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "13px",

                          fontWeight: 400,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            theme === "dark"
                              ? "#4b5563"
                              : "#f9fafb";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "transparent";
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={filterAssignedTo.includes(
                            option,
                          )}
                          onChange={() =>
                            toggleAssignedTo(option)
                          }
                          className="w-4 h-4 rounded"
                          style={{
                            accentColor: "#22B573",

                            cursor: "pointer",
                          }}
                        />

                        {option}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Enrollments */}

            <div>
              <label
                className="block mb-1"
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "13px",

                  fontWeight: 600,

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",
                }}
              >
                Enrollments
              </label>

              <div
                ref={enrollmentsDropdownRef}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() =>
                    setIsEnrollmentsDropdownOpen(
                      !isEnrollmentsDropdownOpen,
                    )
                  }
                  className="w-full px-2 py-1 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex flex-wrap gap-1.5 items-center min-h-[34px]"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "white",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    fontWeight: 500,

                    textAlign: "left",
                  }}
                >
                  {/* Selected Enrollment Badges */}

                  {filterEnrollments.length === 0 ? (
                    <span
                      style={{
                        color:
                          theme === "dark"
                            ? "#9ca3af"
                            : "#6b7280",
                        flex: 1,
                      }}
                    >
                      Select Products
                    </span>
                  ) : (
                    <>
                      {filterEnrollments.map(
                        (product, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1 px-2 py-0.5 rounded transition-all duration-200"
                            style={{
                              backgroundColor: "#22B573",

                              color: "white",

                              fontFamily: "Inter, sans-serif",

                              fontSize: "12px",

                              fontWeight: 500,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <span>{product}</span>

                            <div
                              onClick={(e) => {
                                e.stopPropagation();

                                toggleEnrollment(product);
                              }}
                              className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </div>
                          </div>
                        ),
                      )}
                    </>
                  )}

                  <ChevronUp
                    className="w-4 h-4 transition-transform flex-shrink-0 ml-auto"
                    style={{
                      transform: isEnrollmentsDropdownOpen
                        ? "rotate(0deg)"
                        : "rotate(180deg)",

                      color:
                        theme === "dark"
                          ? "#9ca3af"
                          : "#6b7280",
                    }}
                  />
                </button>

                {isEnrollmentsDropdownOpen && (
                  <div
                    className="absolute left-0 right-0 rounded-lg border overflow-hidden shadow-lg z-10"
                    style={{
                      backgroundColor:
                        theme === "dark" ? "#374151" : "white",

                      borderColor:
                        theme === "dark"
                          ? "#4b5563"
                          : "#e5e7eb",

                      maxHeight: "200px",

                      overflowY: "auto",

                      ...(enrollmentsDropPosition
                        ? { top: "100%", marginTop: "4px" }
                        : {
                            bottom: "100%",
                            marginBottom: "4px",
                          }),
                    }}
                  >
                    {/* Select All / Clear All */}

                    <div
                      className="px-3 py-2 border-b"
                      style={{
                        borderColor:
                          theme === "dark"
                            ? "#4b5563"
                            : "#e5e7eb",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            filterEnrollments.length ===
                            products.length
                          ) {
                            setFilterEnrollments([]);
                          } else {
                            setFilterEnrollments([...products]);
                          }
                        }}
                        className="transition-colors"
                        style={{
                          color: "#22B573",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "12px",

                          fontWeight: 600,

                          background: "none",

                          border: "none",

                          cursor: "pointer",

                          padding: 0,

                          textAlign: "left",
                        }}
                      >
                        {filterEnrollments.length ===
                        products.length
                          ? "Clear All"
                          : "Select All"}
                      </button>
                    </div>

                    {products.map((product) => (
                      <label
                        key={product}
                        className="w-full px-3 py-2 transition-colors flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: "transparent",

                          color:
                            theme === "dark"
                              ? "#f1f5f9"
                              : "#1e293b",

                          fontFamily: "Inter, sans-serif",

                          fontSize: "13px",

                          fontWeight: 400,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            theme === "dark"
                              ? "#4b5563"
                              : "#f9fafb";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "transparent";
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={filterEnrollments.includes(
                            product,
                          )}
                          onChange={() =>
                            toggleEnrollment(product)
                          }
                          className="w-4 h-4 rounded"
                          style={{
                            accentColor: "#22B573",

                            cursor: "pointer",
                          }}
                        />

                        {product}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons - Full width across 2 columns */}

            <div
              className="col-span-2 flex gap-3 mt-1.5 pt-2 border-t"
              style={{
                borderColor:
                  theme === "dark" ? "#374151" : "#e5e7eb",
              }}
            >
              <button
                onClick={handleResetFilters}
                className="px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor:
                    theme === "dark" ? "#374151" : "#f3f4f6",

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,

                  textAlign: "center",
                }}
              >
                Reset
              </button>

              {onSavePreset && (
                <button
                  onClick={handleSavePresetClick}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                  style={{
                    backgroundColor: "#8b5cf6",

                    color: "white",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "14px",

                    fontWeight: 600,

                    textAlign: "center",
                  }}
                >
                  <Star className="w-4 h-4" />
                  Save Preset
                </button>
              )}

              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor: "#ec4899",

                  color: "white",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,

                  textAlign: "center",
                }}
              >
                CANCEL
              </button>

              <button
                onClick={handleApplyFilters}
                className="flex-1 flex items-center justify-center px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor: "#22B573",

                  color: "white",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,

                  textAlign: "center",
                }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Advanced Filters Tab */}

        {filterTab === "advanced" && (
          <div className="mt-4">
            {/* Info Text */}

            <div
              className="mb-4 p-3 rounded-lg"
              style={{
                backgroundColor:
                  theme === "dark" ? "#374151" : "#f1f5f9",
              }}
            >
              <span
                style={{
                  fontFamily: "Inter, sans-serif",

                  fontSize: "12px",

                  fontWeight: 500,

                  color: "#64748b",
                }}
              >
                💡 Use AND/OR toggles in each condition to
                control filter logic
              </span>
            </div>

            {/* Filter Conditions */}

            <div className="space-y-3">
              {filterConditions.map((condition, index) => (
                <div
                  key={condition.id}
                  className="flex items-start gap-2 p-3 rounded-lg border"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "#f9fafb",

                    borderColor:
                      theme === "dark" ? "#4b5563" : "#e5e7eb",
                  }}
                >
                  {/* Condition Number */}

                  <div
                    className="flex items-center justify-center w-8 h-8 rounded-full mt-1"
                    style={{
                      backgroundColor: "#22B573",

                      color: "white",

                      fontFamily: "Inter, sans-serif",

                      fontSize: "13px",

                      fontWeight: 700,

                      flexShrink: 0,
                    }}
                  >
                    {index + 1}
                  </div>

                  <div className="flex-1 space-y-2">
                    {/* MAIN ROW: Include/Exclude + AND/OR + Field + Operator + Value */}

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Include/Exclude Toggle */}

                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            handleUpdateCondition(
                              condition.id,
                              "include",
                              true,
                            )
                          }
                          className="px-3 py-1 rounded-md transition-all duration-300"
                          style={{
                            backgroundColor: condition.include
                              ? "#22B573"
                              : theme === "dark"
                                ? "#4b5563"
                                : "#e5e7eb",

                            color: condition.include
                              ? "white"
                              : theme === "dark"
                                ? "#f1f5f9"
                                : "#1e293b",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "12px",

                            fontWeight: 600,
                          }}
                        >
                          Include
                        </button>

                        <button
                          onClick={() =>
                            handleUpdateCondition(
                              condition.id,
                              "include",
                              false,
                            )
                          }
                          className="px-3 py-1 rounded-md transition-all duration-300"
                          style={{
                            backgroundColor: !condition.include
                              ? "#ef4444"
                              : theme === "dark"
                                ? "#4b5563"
                                : "#e5e7eb",

                            color: !condition.include
                              ? "white"
                              : theme === "dark"
                                ? "#f1f5f9"
                                : "#1e293b",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "12px",

                            fontWeight: 600,
                          }}
                        >
                          Exclude
                        </button>
                      </div>

                      {/* AND/OR Logic (shown for all conditions except first) */}

                      {index > 0 && (
                        <div className="flex gap-1">
                          <button
                            onClick={() =>
                              setFilterLogic("AND")
                            }
                            className="px-3 py-1 rounded-md transition-all duration-300"
                            style={{
                              backgroundColor:
                                filterLogic === "AND"
                                  ? "#3b82f6"
                                  : theme === "dark"
                                    ? "#4b5563"
                                    : "#e5e7eb",

                              color:
                                filterLogic === "AND"
                                  ? "white"
                                  : theme === "dark"
                                    ? "#f1f5f9"
                                    : "#1e293b",

                              fontFamily: "Inter, sans-serif",

                              fontSize: "12px",

                              fontWeight: 600,
                            }}
                          >
                            AND
                          </button>

                          <button
                            onClick={() => setFilterLogic("OR")}
                            className="px-3 py-1 rounded-md transition-all duration-300"
                            style={{
                              backgroundColor:
                                filterLogic === "OR"
                                  ? "#3b82f6"
                                  : theme === "dark"
                                    ? "#4b5563"
                                    : "#e5e7eb",

                              color:
                                filterLogic === "OR"
                                  ? "white"
                                  : theme === "dark"
                                    ? "#f1f5f9"
                                    : "#1e293b",

                              fontFamily: "Inter, sans-serif",

                              fontSize: "12px",

                              fontWeight: 600,
                            }}
                          >
                            OR
                          </button>
                        </div>
                      )}

                      {/* Field, Operator, Value in same row */}

                      <div className="flex-1 flex gap-2">
                        {/* Field Selector */}

                        <select
                          value={condition.field}
                          onChange={(e) =>
                            handleUpdateCondition(
                              condition.id,
                              "field",
                              e.target.value,
                            )
                          }
                          className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                          style={{
                            backgroundColor:
                              theme === "dark"
                                ? "#1f2937"
                                : "white",

                            borderColor:
                              theme === "dark"
                                ? "#4b5563"
                                : "#e5e7eb",

                            color:
                              theme === "dark"
                                ? "#f1f5f9"
                                : "#1e293b",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "13px",

                            fontWeight: 500,
                          }}
                        >
                          <option value="email">Email</option>

                          <option value="firstName">
                            First Name
                          </option>

                          <option value="lastName">
                            Last Name
                          </option>

                          <option value="phone">Phone</option>

                          <option value="assignedTo">
                            Assigned To
                          </option>

                          <option value="status">Status</option>

                          <option value="gender">Gender</option>

                          <option value="location">
                            Location
                          </option>

                          <option value="source">Source</option>

                          <option value="tags">Tags</option>

                          <option value="enrollments">
                            Enrollments
                          </option>

                          <option value="registeredWebinars">
                            Registered Webinars
                          </option>

                          <option value="attendedWebinars">
                            Attended Webinars
                          </option>

                          <option value="date">Date</option>
                        </select>

                        {/* Operator Selector */}

                        <select
                          value={condition.operator}
                          onChange={(e) =>
                            handleUpdateCondition(
                              condition.id,
                              "operator",
                              e.target.value,
                            )
                          }
                          className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                          style={{
                            backgroundColor:
                              theme === "dark"
                                ? "#1f2937"
                                : "white",

                            borderColor:
                              theme === "dark"
                                ? "#4b5563"
                                : "#e5e7eb",

                            color:
                              theme === "dark"
                                ? "#f1f5f9"
                                : "#1e293b",

                            fontFamily: "Inter, sans-serif",

                            fontSize: "13px",

                            fontWeight: 500,
                          }}
                        >
                          {getOperatorsForField(
                            condition.field,
                          ).map((op) => (
                            <option
                              key={op.value}
                              value={op.value}
                            >
                              {op.label}
                            </option>
                          ))}
                        </select>

                        {/* Value Input */}

                        {condition.field !== "date" &&
                          condition.operator !== "between" && (
                            <>
                              {condition.field === "status" ? (
                                <select
                                  value={condition.value}
                                  onChange={(e) =>
                                    handleUpdateCondition(
                                      condition.id,
                                      "value",
                                      e.target.value,
                                    )
                                  }
                                  className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                                  style={{
                                    backgroundColor:
                                      theme === "dark"
                                        ? "#1f2937"
                                        : "white",

                                    borderColor:
                                      theme === "dark"
                                        ? "#4b5563"
                                        : "#e5e7eb",

                                    color:
                                      theme === "dark"
                                        ? "#f1f5f9"
                                        : "#1e293b",

                                    fontFamily:
                                      "Inter, sans-serif",

                                    fontSize: "13px",

                                    fontWeight: 500,
                                  }}
                                >
                                  <option value="">
                                    Select Status
                                  </option>

                                  <option value="Active">
                                    Active
                                  </option>

                                  <option value="Pending">
                                    Pending
                                  </option>

                                  <option value="Converted">
                                    Converted
                                  </option>

                                  <option value="Lost">
                                    Lost
                                  </option>
                                </select>
                              ) : condition.field ===
                                "gender" ? (
                                <select
                                  value={condition.value}
                                  onChange={(e) =>
                                    handleUpdateCondition(
                                      condition.id,
                                      "value",
                                      e.target.value,
                                    )
                                  }
                                  className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                                  style={{
                                    backgroundColor:
                                      theme === "dark"
                                        ? "#1f2937"
                                        : "white",

                                    borderColor:
                                      theme === "dark"
                                        ? "#4b5563"
                                        : "#e5e7eb",

                                    color:
                                      theme === "dark"
                                        ? "#f1f5f9"
                                        : "#1e293b",

                                    fontFamily:
                                      "Inter, sans-serif",

                                    fontSize: "13px",

                                    fontWeight: 500,
                                  }}
                                >
                                  <option value="">
                                    Select Gender
                                  </option>

                                  <option value="Male">
                                    Male
                                  </option>

                                  <option value="Female">
                                    Female
                                  </option>

                                  <option value="Other">
                                    Other
                                  </option>
                                </select>
                              ) : condition.field ===
                                "assignedTo" ? (
                                <select
                                  value={condition.value}
                                  onChange={(e) =>
                                    handleUpdateCondition(
                                      condition.id,
                                      "value",
                                      e.target.value,
                                    )
                                  }
                                  className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                                  style={{
                                    backgroundColor:
                                      theme === "dark"
                                        ? "#1f2937"
                                        : "white",

                                    borderColor:
                                      theme === "dark"
                                        ? "#4b5563"
                                        : "#e5e7eb",

                                    color:
                                      theme === "dark"
                                        ? "#f1f5f9"
                                        : "#1e293b",

                                    fontFamily:
                                      "Inter, sans-serif",

                                    fontSize: "13px",

                                    fontWeight: 500,
                                  }}
                                >
                                  <option value="">
                                    Select Assignee
                                  </option>

                                  <option value="Rahul">
                                    Rahul
                                  </option>

                                  <option value="Priya">
                                    Priya
                                  </option>

                                  <option value="Amit">
                                    Amit
                                  </option>

                                  <option value="Sneha">
                                    Sneha
                                  </option>

                                  <option value="Vikram">
                                    Vikram
                                  </option>

                                  <option value="Anjali">
                                    Anjali
                                  </option>

                                  <option value="Unassigned">
                                    Unassigned
                                  </option>
                                </select>
                              ) : condition.field ===
                                  "registeredWebinars" ||
                                condition.field ===
                                  "attendedWebinars" ? (
                                <input
                                  type="number"
                                  value={condition.value}
                                  onChange={(e) =>
                                    handleUpdateCondition(
                                      condition.id,
                                      "value",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Enter value..."
                                  className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                                  style={{
                                    backgroundColor:
                                      theme === "dark"
                                        ? "#1f2937"
                                        : "white",

                                    borderColor:
                                      theme === "dark"
                                        ? "#4b5563"
                                        : "#e5e7eb",

                                    color:
                                      theme === "dark"
                                        ? "#f1f5f9"
                                        : "#1e293b",

                                    fontFamily:
                                      "Inter, sans-serif",

                                    fontSize: "13px",

                                    fontWeight: 500,
                                  }}
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={condition.value}
                                  onChange={(e) =>
                                    handleUpdateCondition(
                                      condition.id,
                                      "value",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Enter value..."
                                  className="px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                                  style={{
                                    backgroundColor:
                                      theme === "dark"
                                        ? "#1f2937"
                                        : "white",

                                    borderColor:
                                      theme === "dark"
                                        ? "#4b5563"
                                        : "#e5e7eb",

                                    color:
                                      theme === "dark"
                                        ? "#f1f5f9"
                                        : "#1e293b",

                                    fontFamily:
                                      "Inter, sans-serif",

                                    fontSize: "13px",

                                    fontWeight: 500,
                                  }}
                                />
                              )}
                            </>
                          )}
                      </div>
                    </div>

                    {/* Date Inputs */}

                    {condition.field === "date" && (
                      <div className="mt-2">
                        {condition.operator === "between" ? (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label
                                style={{
                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "11px",

                                  fontWeight: 600,

                                  color: "#64748b",

                                  display: "block",

                                  marginBottom: "4px",
                                }}
                              >
                                Start Date
                              </label>

                              <input
                                type="date"
                                value={condition.dateFrom || ""}
                                onChange={(e) =>
                                  handleUpdateCondition(
                                    condition.id,
                                    "dateFrom",
                                    e.target.value,
                                  )
                                }
                                className="w-full px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                style={{
                                  backgroundColor:
                                    theme === "dark"
                                      ? "#1f2937"
                                      : "white",

                                  borderColor:
                                    theme === "dark"
                                      ? "#4b5563"
                                      : "#e5e7eb",

                                  color:
                                    theme === "dark"
                                      ? "#f1f5f9"
                                      : "#1e293b",

                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "13px",

                                  fontWeight: 500,
                                }}
                              />
                            </div>

                            <div>
                              <label
                                style={{
                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "11px",

                                  fontWeight: 600,

                                  color: "#64748b",

                                  display: "block",

                                  marginBottom: "4px",
                                }}
                              >
                                End Date
                              </label>

                              <input
                                type="date"
                                value={condition.dateTo || ""}
                                onChange={(e) =>
                                  handleUpdateCondition(
                                    condition.id,
                                    "dateTo",
                                    e.target.value,
                                  )
                                }
                                className="w-full px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                style={{
                                  backgroundColor:
                                    theme === "dark"
                                      ? "#1f2937"
                                      : "white",

                                  borderColor:
                                    theme === "dark"
                                      ? "#4b5563"
                                      : "#e5e7eb",

                                  color:
                                    theme === "dark"
                                      ? "#f1f5f9"
                                      : "#1e293b",

                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "13px",

                                  fontWeight: 500,
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label
                              style={{
                                fontFamily: "Inter, sans-serif",

                                fontSize: "11px",

                                fontWeight: 600,

                                color: "#64748b",

                                display: "block",

                                marginBottom: "4px",
                              }}
                            >
                              {condition.operator === "equals"
                                ? "Select Date"
                                : condition.operator ===
                                    "before"
                                  ? "Before Date"
                                  : condition.operator ===
                                      "after"
                                    ? "After Date"
                                    : "Select Date"}
                            </label>

                            <input
                              type="date"
                              value={condition.value || ""}
                              onChange={(e) =>
                                handleUpdateCondition(
                                  condition.id,
                                  "value",
                                  e.target.value,
                                )
                              }
                              className="w-full px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              style={{
                                backgroundColor:
                                  theme === "dark"
                                    ? "#1f2937"
                                    : "white",

                                borderColor:
                                  theme === "dark"
                                    ? "#4b5563"
                                    : "#e5e7eb",

                                color:
                                  theme === "dark"
                                    ? "#f1f5f9"
                                    : "#1e293b",

                                fontFamily: "Inter, sans-serif",

                                fontSize: "13px",

                                fontWeight: 500,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Between Inputs for Number Fields */}

                    {(condition.field ===
                      "registeredWebinars" ||
                      condition.field === "attendedWebinars") &&
                      condition.operator === "between" && (
                        <div className="mt-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label
                                style={{
                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "11px",

                                  fontWeight: 600,

                                  color: "#64748b",

                                  display: "block",

                                  marginBottom: "4px",
                                }}
                              >
                                Min Value
                              </label>

                              <input
                                type="number"
                                value={condition.dateFrom || ""}
                                onChange={(e) =>
                                  handleUpdateCondition(
                                    condition.id,
                                    "dateFrom",
                                    e.target.value,
                                  )
                                }
                                placeholder="Min"
                                className="w-full px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                style={{
                                  backgroundColor:
                                    theme === "dark"
                                      ? "#1f2937"
                                      : "white",

                                  borderColor:
                                    theme === "dark"
                                      ? "#4b5563"
                                      : "#e5e7eb",

                                  color:
                                    theme === "dark"
                                      ? "#f1f5f9"
                                      : "#1e293b",

                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "13px",

                                  fontWeight: 500,
                                }}
                              />
                            </div>

                            <div>
                              <label
                                style={{
                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "11px",

                                  fontWeight: 600,

                                  color: "#64748b",

                                  display: "block",

                                  marginBottom: "4px",
                                }}
                              >
                                Max Value
                              </label>

                              <input
                                type="number"
                                value={condition.dateTo || ""}
                                onChange={(e) =>
                                  handleUpdateCondition(
                                    condition.id,
                                    "dateTo",
                                    e.target.value,
                                  )
                                }
                                placeholder="Max"
                                className="w-full px-2 py-2 rounded-md border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                style={{
                                  backgroundColor:
                                    theme === "dark"
                                      ? "#1f2937"
                                      : "white",

                                  borderColor:
                                    theme === "dark"
                                      ? "#4b5563"
                                      : "#e5e7eb",

                                  color:
                                    theme === "dark"
                                      ? "#f1f5f9"
                                      : "#1e293b",

                                  fontFamily:
                                    "Inter, sans-serif",

                                  fontSize: "13px",

                                  fontWeight: 500,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Remove Button */}

                  {filterConditions.length > 1 && (
                    <button
                      onClick={() =>
                        handleRemoveCondition(condition.id)
                      }
                      className="p-2 rounded-md transition-all duration-300 hover:scale-110 self-center"
                      style={{
                        backgroundColor:
                          theme === "dark"
                            ? "#ef4444"
                            : "#fee2e2",

                        color:
                          theme === "dark"
                            ? "white"
                            : "#ef4444",
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Condition Button */}

            <button
              onClick={handleAddCondition}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 hover:shadow-md hover:scale-105 mt-3"
              style={{
                backgroundColor: "#3b82f6",

                color: "white",

                fontFamily: "Inter, sans-serif",

                fontSize: "14px",

                fontWeight: 600,
              }}
            >
              <Plus className="w-4 h-4" />
              Add Condition
            </button>

            {/* Action Buttons */}

            <div
              className="flex gap-3 mt-4 pt-3 border-t"
              style={{
                borderColor:
                  theme === "dark" ? "#374151" : "#e5e7eb",
              }}
            >
              <button
                onClick={handleResetFilters}
                className="px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor:
                    theme === "dark" ? "#374151" : "#f3f4f6",

                  color:
                    theme === "dark" ? "#f1f5f9" : "#1e293b",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,

                  textAlign: "center",
                }}
              >
                Reset
              </button>

              {onSavePreset && (
                <button
                  onClick={handleSavePresetClick}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                  style={{
                    backgroundColor: "#8b5cf6",

                    color: "white",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "14px",

                    fontWeight: 600,

                    textAlign: "center",
                  }}
                >
                  <Star className="w-4 h-4" />
                  Save Preset
                </button>
              )}

              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor: "#ec4899",

                  color: "white",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,

                  textAlign: "center",
                }}
              >
                CANCEL
              </button>

              <button
                onClick={handleApplyFilters}
                className="flex-1 flex items-center justify-center px-5 py-1.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor: "#22B573",

                  color: "white",

                  fontFamily: "Inter, sans-serif",

                  fontSize: "14px",

                  fontWeight: 600,
                }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Preset Name Dialog Overlay */}

        {showPresetDialog && (
          <div
            className="fixed inset-0 flex items-center justify-center z-[9999]"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.7)",

              backdropFilter: "blur(4px)",
            }}
            onClick={handleCancelPresetDialog}
          >
            <div
              className="w-full max-w-lg mx-4 p-8 rounded-2xl shadow-2xl"
              style={{
                backgroundColor:
                  theme === "dark" ? "#1f2937" : "white",

                border: `2px solid ${theme === "dark" ? "#4b5563" : "#e5e7eb"}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with Icon */}

              <div className="flex items-start gap-4 mb-6">
                <div
                  className="p-3 rounded-xl"
                  style={{
                    backgroundColor: "rgba(139, 92, 246, 0.1)",

                    border: "2px solid #8b5cf6",
                  }}
                >
                  <Star
                    className="w-6 h-6"
                    style={{ color: "#8b5cf6" }}
                  />
                </div>

                <div className="flex-1">
                  <h3
                    style={{
                      fontFamily: "Inter, sans-serif",

                      fontSize: "22px",

                      fontWeight: 700,

                      color:
                        theme === "dark"
                          ? "#f1f5f9"
                          : "#1e293b",

                      marginBottom: "6px",
                    }}
                  >
                    Save Filter Preset
                  </h3>

                  <p
                    style={{
                      fontFamily: "Inter, sans-serif",

                      fontSize: "14px",

                      color: "#64748b",

                      lineHeight: "1.5",
                    }}
                  >
                    Save your current filter configuration to
                    quickly apply it later
                  </p>
                </div>

                <button
                  onClick={handleCancelPresetDialog}
                  className="p-2 rounded-lg hover:bg-opacity-80 transition-all"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "#f3f4f6",
                  }}
                >
                  <X
                    className="w-5 h-5"
                    style={{
                      color:
                        theme === "dark"
                          ? "#9ca3af"
                          : "#64748b",
                    }}
                  />
                </button>
              </div>

              {/* Input Field */}

              <div className="mb-6">
                <label
                  style={{
                    fontFamily: "Inter, sans-serif",

                    fontSize: "14px",

                    fontWeight: 600,

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    display: "block",

                    marginBottom: "10px",
                  }}
                >
                  Preset Name{" "}
                  <span style={{ color: "#ef4444" }}>*</span>
                </label>

                <input
                  type="text"
                  value={presetNameInput}
                  onChange={(e) =>
                    setPresetNameInput(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      presetNameInput.trim()
                    ) {
                      handleConfirmSavePreset();
                    } else if (e.key === "Escape") {
                      handleCancelPresetDialog();
                    }
                  }}
                  placeholder="e.g., Active Leads Mumbai, High Priority VIPs..."
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 focus:outline-none"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "#f9fafb",

                    borderColor: presetNameInput.trim()
                      ? "#8b5cf6"
                      : theme === "dark"
                        ? "#4b5563"
                        : "#e5e7eb",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "15px",
                  }}
                />

                <p
                  style={{
                    fontFamily: "Inter, sans-serif",

                    fontSize: "12px",

                    color: "#64748b",

                    marginTop: "8px",
                  }}
                >
                  Choose a descriptive name to easily identify
                  this preset later
                </p>
              </div>

              {/* Info Box */}

              <div
                className="p-4 rounded-xl mb-6"
                style={{
                  backgroundColor:
                    theme === "dark"
                      ? "rgba(139, 92, 246, 0.1)"
                      : "rgba(139, 92, 246, 0.05)",

                  border: `1px solid ${theme === "dark" ? "rgba(139, 92, 246, 0.3)" : "rgba(139, 92, 246, 0.2)"}`,
                }}
              >
                <p
                  style={{
                    fontFamily: "Inter, sans-serif",

                    fontSize: "13px",

                    color:
                      theme === "dark" ? "#c4b5fd" : "#7c3aed",

                    lineHeight: "1.6",
                  }}
                >
                  <strong>What's being saved:</strong> Current
                  filter tab (
                  {filterTab === "simple"
                    ? "Simple"
                    : "Advanced"}
                  ), all active filters, and conditions
                </p>
              </div>

              {/* Action Buttons */}

              <div className="flex gap-3">
                <button
                  onClick={handleCancelPresetDialog}
                  className="flex-1 px-5 py-3 rounded-xl transition-all duration-300 hover:shadow-md"
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#374151" : "#f3f4f6",

                    color:
                      theme === "dark" ? "#f1f5f9" : "#1e293b",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "15px",

                    fontWeight: 600,

                    textAlign: "center",

                    border: `2px solid ${theme === "dark" ? "#4b5563" : "#e5e7eb"}`,
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleConfirmSavePreset}
                  disabled={!presetNameInput.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{
                    backgroundColor: presetNameInput.trim()
                      ? "#8b5cf6"
                      : "#9ca3af",

                    color: "white",

                    fontFamily: "Inter, sans-serif",

                    fontSize: "15px",

                    fontWeight: 600,

                    textAlign: "center",

                    border: "2px solid transparent",
                  }}
                >
                  <Star className="w-5 h-5" fill="white" />
                  Save Preset
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}