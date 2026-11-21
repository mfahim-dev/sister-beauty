import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import ConfirmModal from "../components/ConfirmModal";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Pencil,
  QrCode,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  ScanEye,
  Store,
  Trash2,
  UserCheck,
  X,
  Copy,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ReceiptModal from "../components/ReceiptModal";
import { siteConfig } from "../config/siteConfig";
import { getPasswordRequirements } from "../utils/password";

const inputClass =
  "w-full max-w-full min-w-0 rounded-xl border border-rosegold-200 bg-white/80 px-4 py-3 text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20 min-h-[48px] box-border appearance-none";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2";

const WEEK_DAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const PasswordRequirements = ({ password }) => {
  const reqs = getPasswordRequirements(password);

  return (
    <div className="mt-3 space-y-1.5 rounded-xl border border-rosegold-100 bg-rosegold-50/50 p-3.5 text-xs">
      <p className="font-semibold text-warmgrey">Password Strength Rules:</p>
      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))",
        }}
      >
        {reqs.map((r, i) => (
          <div
            key={i}
            className={`flex min-w-0 items-start gap-1.5 ${r.valid ? "text-emerald-700 font-medium" : "text-warmgrey/70"}`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${r.valid ? "bg-emerald-100 text-emerald-700 font-bold" : "bg-rosegold-100 text-warmgrey"}`}
            >
              {r.valid ? "✓" : "•"}
            </span>
            <span className="min-w-0 break-words leading-relaxed">{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const { user, isSuperAdmin, logout, inactivityMinutes, updateInactivityTimeout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [settingsTab, setSettingsTab] = useState("security");
  const [expandedBookingId, setExpandedBookingId] = useState(null);
  const [bookingCategory, setBookingCategory] = useState("upcoming");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Authenticated 2FA Setup State for Logged-In Admin
  const [show2FAQR, setShow2FAQR] = useState(false);
  const [loading2FA, setLoading2FA] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState(null);
  const [copied2FASecret, setCopied2FASecret] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorStatus, setTwoFactorStatus] = useState("");

  const fetch2FAInfo = async () => {
    setLoading2FA(true);
    try {
      const res = await api.get("/admin/2fa-info");
      setTwoFactorData(res.data);
      setShow2FAQR(true);
    } catch (err) {
      console.error("Error fetching 2FA info", err);
    } finally {
      setLoading2FA(false);
    }
  };

  const enableTwoFactor = async () => {
    setTwoFactorStatus("");
    try {
      const res = await api.post("/admin/2fa-enable", { authenticatorCode: twoFactorCode });
      setTwoFactorData((previous) => ({ ...previous, twoFactorEnabled: true }));
      setTwoFactorStatus(res.data.message);
      setTwoFactorCode("");
    } catch (err) {
      setTwoFactorStatus(err.response?.data?.message || "Unable to verify authenticator code.");
    }
  };

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditQuery, setAuditQuery] = useState("");
  const [auditCategory, setAuditCategory] = useState("all");

  const fetchAuditLogs = async () => {
    setLoadingAudit(true);
    try {
      const res = await api.get("/admin/audit-logs");
      setAuditLogs(res.data);
    } catch (err) {
      console.error("Error fetching audit logs", err);
    } finally {
      setLoadingAudit(false);
    }
  };

  const [newAdmin, setNewAdmin] = useState({ username: "", password: "" });
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminList, setAdminList] = useState([]);
  const [adminStatus, setAdminStatus] = useState("");
  const [adminError, setAdminError] = useState("");
  const [resetTargetAdmin, setResetTargetAdmin] = useState(null);
  const [resetAdminPass, setResetAdminPass] = useState("");
  const [resetAdminMsg, setResetAdminMsg] = useState("");

  useEffect(() => {
    if (!resetTargetAdmin) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [resetTargetAdmin]);

  const [slotDate, setSlotDate] = useState(null);
  const [newSlot, setNewSlot] = useState({ startTime: "", endTime: "" });
  const [slotStatus, setSlotStatus] = useState("");
  const [scheduleStatus, setScheduleStatus] = useState("");
  const [generatingSchedule, setGeneratingSchedule] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    dateFrom: null,
    dateTo: null,
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    startTime: "09:30",
    endTime: "19:30",
    slotDurationMinutes: 90,
    bufferMinutes: 15,
  });
  const [viewReceiptBooking, setViewReceiptBooking] = useState(null);

  const [newService, setNewService] = useState({
    nameEn: "",
    nameIt: "",
    descriptionEn: "",
    descriptionIt: "",
    price: "",
    durationMinutes: "",
    category: "lashes",
  });
  const [serviceStatus, setServiceStatus] = useState("");
  const [translating, setTranslating] = useState(false);

  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editingService, setEditingService] = useState({
    nameEn: "",
    nameIt: "",
    descriptionEn: "",
    descriptionIt: "",
    price: "",
    durationMinutes: "",
    category: "lashes",
  });
  const [confirmServiceAction, setConfirmServiceAction] = useState(null);

  const [editingSlotId, setEditingSlotId] = useState(null);
  const [editingSlotDate, setEditingSlotDate] = useState(null);
  const [editingSlot, setEditingSlot] = useState({
    startTime: "",
    endTime: "",
  });
  const [confirmSlotAction, setConfirmSlotAction] = useState(null);

  const loadBookings = () => {
    api
      .get("/bookings")
      .then((res) => setBookings(res.data))
      .catch(() => setBookings([]));
  };

  const loadServices = () => {
    api
      .get("/services")
      .then((res) => setServices(res.data))
      .catch(() => setServices([]));
  };

  const loadSlots = () => {
    api
      .get("/slots/admin")
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]));
  };

  const loadAnalytics = () => {
    api
      .get("/analytics")
      .then((res) => setAnalyticsData(res.data))
      .catch(() => setAnalyticsData(null));
  };

  const loadAdmins = () => {
    if (isSuperAdmin) {
      api
        .get("/admin/list")
        .then((res) => setAdminList(res.data))
        .catch(() => setAdminList([]));
    }
  };

  useEffect(() => {
    loadBookings();
    loadServices();
    loadSlots();
    loadAnalytics();
    if (isSuperAdmin) {
      loadAdmins();
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    const refreshBookings = () => {
      if (document.visibilityState === "visible") loadBookings();
    };
    const interval = window.setInterval(refreshBookings, 30000);
    document.addEventListener("visibilitychange", refreshBookings);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshBookings);
    };
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordStatus("");
    setPasswordError("");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    try {
      await api.put("/admin/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordStatus("Password changed successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to change password."
      );
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAdminStatus("");
    setAdminError("");
    try {
      const res = await api.post("/admin/register", newAdmin);
      setAdminStatus(res.data.message || "New admin created successfully.");
      setNewAdmin({ username: "", password: "" });
      loadAdmins();
    } catch (err) {
      setAdminError(err.response?.data?.message || "Failed to create admin.");
    }
  };

  const formatLocalDate = (d) => {
    if (!d) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotStatus("");
    if (!slotDate) {
      setSlotStatus("Please pick a date.");
      return;
    }
    try {
      await api.post("/slots", {
        ...newSlot,
        date: formatLocalDate(slotDate),
      });
      setSlotStatus("Slot added successfully.");
      setSlotDate(null);
      setNewSlot({ startTime: "", endTime: "" });
      loadSlots();
    } catch (err) {
      setSlotStatus(err.response?.data?.message || "Error adding slot.");
    }
  };

  const toggleScheduleDay = (day) => {
    setScheduleForm((previous) => ({
      ...previous,
      daysOfWeek: previous.daysOfWeek.includes(day)
        ? previous.daysOfWeek.filter((value) => value !== day)
        : [...previous.daysOfWeek, day],
    }));
  };

  const handleGenerateSchedule = async (event) => {
    event.preventDefault();
    setScheduleStatus("");
    setGeneratingSchedule(true);
    try {
      const response = await api.post("/slots/generate", {
        ...scheduleForm,
        dateFrom: formatLocalDate(scheduleForm.dateFrom),
        dateTo: formatLocalDate(scheduleForm.dateTo),
        slotDurationMinutes: Number(scheduleForm.slotDurationMinutes),
        bufferMinutes: Number(scheduleForm.bufferMinutes),
      });
      setScheduleStatus(
        `${response.data.message} ${response.data.skipped || 0} existing slots were kept.`,
      );
      loadSlots();
    } catch (error) {
      setScheduleStatus(error.response?.data?.message || "Unable to generate the schedule.");
    } finally {
      setGeneratingSchedule(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setServiceStatus("");
    try {
      await api.post("/services", {
        name: { en: newService.nameEn, it: newService.nameIt },
        description: {
          en: newService.descriptionEn,
          it: newService.descriptionIt,
        },
        type: "service",
        category: newService.category,
        price: Number(newService.price),
        durationMinutes: Number(newService.durationMinutes),
      });
      setServiceStatus("Service added — now live on the website.");
      setNewService({
        nameEn: "",
        nameIt: "",
        descriptionEn: "",
        descriptionIt: "",
        price: "",
        durationMinutes: "",
        category: "lashes",
      });
      loadServices();
    } catch (err) {
      setServiceStatus(err.response?.data?.message || "Error adding service.");
    }
  };

  const translateText = async (text) => {
    if (!text.trim()) return "";
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|it`,
      );
      const data = await res.json();
      return data.responseData?.translatedText || "";
    } catch {
      return "";
    }
  };

  const handleAutoTranslate = async () => {
    setTranslating(true);
    const translatedName = await translateText(newService.nameEn);
    const translatedDescription = await translateText(newService.descriptionEn);
    setNewService((prev) => ({
      ...prev,
      nameIt: translatedName || prev.nameIt,
      descriptionIt: translatedDescription || prev.descriptionIt,
    }));
    setTranslating(false);
  };

  const handleDeleteService = async (id) => {
    try {
      await api.delete(`/services/${id}`);
      setServiceStatus("Service removed.");
      loadServices();
    } catch (err) {
      setServiceStatus(
        err.response?.data?.message || "Unable to remove service.",
      );
    }
  };

  const handleEditService = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    try {
      await api.put(`/services/${editingServiceId}`, {
        name: { en: editingService.nameEn, it: editingService.nameIt },
        description: {
          en: editingService.descriptionEn,
          it: editingService.descriptionIt,
        },
        category: editingService.category,
        price: Number(editingService.price),
        durationMinutes: Number(editingService.durationMinutes),
      });
      setEditingServiceId(null);
      setEditingService({
        nameEn: "",
        nameIt: "",
        descriptionEn: "",
        descriptionIt: "",
        price: "",
        durationMinutes: "",
        category: "lashes",
      });
      loadServices();
    } catch (err) {
      setServiceStatus(
        err.response?.data?.message || "Unable to update service.",
      );
    }
  };

  const handleResetOtherAdmin = async (e) => {
    e.preventDefault();
    setResetAdminMsg("");
    try {
      const res = await api.put("/admin/reset-admin-password", {
        adminId: resetTargetAdmin._id,
        newPassword: resetAdminPass,
      });
      setResetAdminMsg(res.data.message || "Password reset successfully.");
      setResetAdminPass("");
      setTimeout(() => {
        setResetTargetAdmin(null);
        setResetAdminMsg("");
      }, 2000);
      loadAdmins();
    } catch (err) {
      setResetAdminMsg(err.response?.data?.message || "Failed to reset admin password.");
    }
  };

  const [confirmDeleteAdminTarget, setConfirmDeleteAdminTarget] = useState(null);

  const handleDeleteAdmin = async (adm) => {
    if (!adm) return;
    try {
      const res = await api.delete(`/admin/${adm._id}`);
      setAdminStatus(res.data.message || "Admin deleted successfully.");
      setConfirmDeleteAdminTarget(null);
      loadAdmins();
    } catch (err) {
      setAdminError(err.response?.data?.message || "Failed to delete admin.");
      setConfirmDeleteAdminTarget(null);
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      await api.delete(`/slots/${id}`);
      setSlotStatus("Slot removed.");
      loadSlots();
    } catch (err) {
      setSlotStatus(err.response?.data?.message || "Unable to remove slot.");
    }
  };

  const handleEditSlot = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    try {
      await api.put(`/slots/${editingSlotId}`, {
        ...editingSlot,
        date: editingSlotDate
          ? formatLocalDate(editingSlotDate)
          : editingSlot.date,
      });
      setEditingSlotId(null);
      setEditingSlotDate(null);
      setEditingSlot({ startTime: "", endTime: "" });
      loadSlots();
    } catch (err) {
      setSlotStatus(err.response?.data?.message || "Unable to update slot.");
    }
  };

  const startEditService = (service) => {
    setEditingServiceId(service._id);
    setEditingService({
      nameEn: service.name?.en || "",
      nameIt: service.name?.it || "",
      descriptionEn: service.description?.en || "",
      descriptionIt: service.description?.it || "",
      price: service.price || "",
      durationMinutes: service.durationMinutes || "",
      category: service.category || "other",
    });
  };

  const confirmServiceDelete = (service) => {
    setConfirmServiceAction({ type: "delete", service });
  };

  const confirmServiceSave = (e) => {
    e.preventDefault();
    setConfirmServiceAction({ type: "save" });
  };

  const cancelServiceConfirmation = () => {
    setConfirmServiceAction(null);
  };

  const handleServiceConfirmation = async () => {
    if (!confirmServiceAction) return;

    if (confirmServiceAction.type === "save") {
      await handleEditService();
    } else if (confirmServiceAction.service) {
      await handleDeleteService(confirmServiceAction.service._id);
    }

    setConfirmServiceAction(null);
  };

  const startEditSlot = (slot) => {
    setEditingSlotId(slot._id);
    setEditingSlotDate(slot.date ? new Date(slot.date) : null);
    setEditingSlot({
      startTime: slot.startTime || "",
      endTime: slot.endTime || "",
    });
  };

  const confirmSlotDelete = (slot) => {
    setConfirmSlotAction({ type: "delete", slot });
  };

  const confirmSlotSave = (e) => {
    e.preventDefault();
    setConfirmSlotAction({ type: "save" });
  };

  const cancelSlotConfirmation = () => {
    setConfirmSlotAction(null);
  };

  const handleSlotConfirmation = async () => {
    if (!confirmSlotAction) return;

    if (confirmSlotAction.type === "save") {
      await handleEditSlot();
    } else if (confirmSlotAction.slot) {
      await handleDeleteSlot(confirmSlotAction.slot._id);
    }

    setConfirmSlotAction(null);
  };

  const primaryStats = [
    { label: "Bookings", value: bookings.length, icon: ClipboardList },
    { label: "Services", value: services.length, icon: ScanEye },
    { label: "Open Slots", value: slots.filter((s) => !s.isBooked).length, icon: CalendarDays },
  ];

  const pendingBookings = bookings.filter((booking) =>
    ["pending", "confirmed"].includes(booking.status),
  );
  const completedBookings = bookings.filter((booking) =>
    ["completed", "no-show"].includes(booking.status),
  );
  const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled");
  const bookingCategories = [
    { id: "upcoming", label: "Upcoming", description: "Pending and confirmed", bookings: pendingBookings },
    { id: "history", label: "Completed", description: "Completed and missed", bookings: completedBookings },
    { id: "cancelled", label: "Cancelled", description: "Customer and admin cancellations", bookings: cancelledBookings },
  ];
  const selectedBookingCategory = bookingCategories.find((category) => category.id === bookingCategory) || bookingCategories[0];
  const agendaByDate = bookings
    .filter((booking) =>
      ["pending", "confirmed"].includes(booking.status)
      && booking.slot?.date
      && new Date(booking.slot.date).getTime() >= new Date().setHours(0, 0, 0, 0),
    )
    .sort((a, b) => {
      const dateDifference = new Date(a.slot.date) - new Date(b.slot.date);
      return dateDifference || String(a.slot.startTime).localeCompare(String(b.slot.startTime));
    })
    .slice(0, 24)
    .reduce((groups, booking) => {
      const key = booking.slot.date.split("T")[0];
      groups[key] = [...(groups[key] || []), booking];
      return groups;
    }, {});
  const monthlyTrend = (analyticsData?.byMonth || []).map((item) => ({
    month: item._id,
    bookings: item.count,
  }));
  const peakMonth = monthlyTrend.reduce(
    (best, m) => (m.bookings > (best?.bookings ?? 0) ? m : best),
    null,
  );
  const topServices = (analyticsData?.byService || []).slice(0, 5);
  const maxServiceCount = Math.max(...topServices.map((item) => item.count), 1);

  // Booking status donut data (derived client-side)
  const STATUS_COLOURS = {
    confirmed: "#8a3b4f",
    completed: "#059669",
    "no-show": "#d97706",
    cancelled: "#9e8b83",
    pending: "#d7b79f",
  };
  const statusCounts = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});
  const statusDonut = Object.entries(statusCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const getAuditCategory = (action = "") => {
    if (action.startsWith("LOGIN") || action.includes("PASSWORD") || action.includes("2FA")) return "security";
    if (action.startsWith("BOOKING")) return "bookings";
    if (action.startsWith("SERVICE") || action.startsWith("SLOT")) return "studio";
    if (action.startsWith("ADMIN")) return "admins";
    return "system";
  };
  const filteredAuditLogs = auditLogs.filter((log) => {
    const categoryMatches = auditCategory === "all" || getAuditCategory(log.action) === auditCategory;
    const haystack = `${log.adminUsername} ${log.action} ${log.details} ${log.ipAddress}`.toLowerCase();
    return categoryMatches && haystack.includes(auditQuery.trim().toLowerCase());
  });
  const failedAuditCount = auditLogs.filter((log) => log.action.includes("FAILED")).length;
  const securityAuditCount = auditLogs.filter((log) => getAuditCategory(log.action) === "security").length;

  // Busiest day-of-week (derived from slot.date)
  const DOW_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dowCounts = Array(7).fill(0);
  bookings.forEach((b) => {
    if (b.slot?.date) {
      const d = new Date(b.slot.date);
      dowCounts[d.getDay()] += 1;
    }
  });
  const busiestDays = DOW_LABELS.map((label, i) => ({
    day: label,
    bookings: dowCounts[i],
  }));

  // KPI cards
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const completionRate =
    bookings.length > 0
      ? Math.round((completedCount / bookings.length) * 100)
      : 0;
  const activeCount = bookings.filter((b) =>
    ["pending", "confirmed"].includes(b.status),
  ).length;
  const topServiceName =
    topServices.length > 0 ? topServices[0].name : "—";

  const getBookingLabel = (status) => {
    if (status === "no-show") return "Missed";
    if (status === "completed") return "Completed";
    return status;
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status });
      loadBookings();
      setExpandedBookingId(null);
    } catch (err) {
      setSlotStatus(err.response?.data?.message || "Unable to update booking.");
    }
  };

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "services", label: "Services", icon: ScanEye },
    { id: "slots", label: "Slots", icon: CalendarDays },
    { id: "bookings", label: "Bookings", icon: ClipboardList },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    ...(isSuperAdmin
      ? [{ id: "admins", label: "Manage Admins", icon: ShieldCheck }]
      : []),
    { id: "settings", label: "Settings", icon: Settings },
  ];
  const settingsSidebarItems = [
    { id: "security", label: "Security", icon: Shield },
    { id: "audit", label: "Audit Activity", icon: ClipboardList },
    { id: "studio", label: "Studio Profile", icon: Store },
    { id: "preferences", label: "Preferences", icon: Globe },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case "services":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Studio Catalog</p>
              <h2 className="mt-1 font-display text-xl text-ink">Add New Service</h2>
              <form
                onSubmit={handleAddService}
                className="mt-5 grid gap-5 sm:grid-cols-2"
              >
                <div>
                  <label className={labelClass}>Name (English)</label>
                  <input
                    type="text"
                    value={newService.nameEn}
                    onChange={(e) =>
                      setNewService({ ...newService, nameEn: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (English)</label>
                  <input
                    type="text"
                    value={newService.descriptionEn}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        descriptionEn: e.target.value,
                      })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={translating}
                    className="rounded-full border border-rosegold-200 px-4 py-1.5 text-sm text-wine transition hover:border-wine disabled:opacity-50"
                  >
                    {translating
                      ? "Translating..."
                      : "Auto-translate to Italian"}
                  </button>
                </div>

                <div>
                  <label className={labelClass}>Name (Italian)</label>
                  <input
                    type="text"
                    value={newService.nameIt}
                    onChange={(e) =>
                      setNewService({ ...newService, nameIt: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Description (Italian)</label>
                  <input
                    type="text"
                    value={newService.descriptionIt}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        descriptionIt: e.target.value,
                      })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Price (€)</label>
                  <input
                    type="number"
                    min="0"
                    value={newService.price}
                    onChange={(e) =>
                      setNewService({ ...newService, price: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Duration (minutes)</label>
                  <input
                    type="number"
                    min="0"
                    value={newService.durationMinutes}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        durationMinutes: e.target.value,
                      })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={newService.category}
                    onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                    className={`${inputClass} custom-select`}
                  >
                    <option value="lashes">Lashes</option>
                    <option value="brows">Brows</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-full bg-wine px-6 py-3 text-sm font-medium text-white transition hover:bg-ink"
                  >
                    Add Service
                  </motion.button>
                </div>
              </form>
              {serviceStatus && (
                <p className="mt-3 text-sm text-warmgrey">{serviceStatus}</p>
              )}
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Studio Catalog</p>
                  <h2 className="mt-1 font-display text-xl text-ink">
                    Manage Services
                  </h2>
                </div>
                <span className="rounded-full bg-wine/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-wine">
                  {services.length} active
                </span>
              </div>
              <ConfirmModal
                isOpen={!!confirmServiceAction}
                onClose={cancelServiceConfirmation}
                onConfirm={handleServiceConfirmation}
                title={
                  confirmServiceAction?.type === "save"
                    ? `Save Changes to "${editingService?.nameEn || "Treatment"}"?`
                    : `Delete Treatment "${confirmServiceAction?.service?.name?.en || confirmServiceAction?.service?.name?.it}"?`
                }
                description={
                  confirmServiceAction?.type === "save"
                    ? "Please confirm that you want to update this treatment's pricing, duration, and bilingual descriptions."
                    : `Are you sure you want to permanently delete "${confirmServiceAction?.service?.name?.en || confirmServiceAction?.service?.name?.it}" from your studio services?`
                }
                confirmText={confirmServiceAction?.type === "save" ? "Save Changes" : "Delete Treatment"}
                cancelText="Cancel"
                type={confirmServiceAction?.type === "save" ? "info" : "danger"}
              />

              <div className="mt-5 space-y-3">
                {services.map((service) => (
                  <div
                    key={service._id}
                    className="rounded-xl border border-rosegold-100 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-ink">
                          {service.name?.en}
                        </p>
                        <p className="text-sm text-warmgrey">
                          €{service.price} • {service.durationMinutes} min
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditService(service)}
                          className="rounded-full border border-rosegold-200 px-3 py-1.5 text-sm text-warmgrey transition hover:border-wine hover:text-wine"
                        >
                          <span className="flex items-center gap-2">
                            <Pencil size={14} /> Edit
                          </span>
                        </button>
                        <button
                          onClick={() => confirmServiceDelete(service)}
                          className="rounded-full border border-rose-200 px-3 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50"
                        >
                          <span className="flex items-center gap-2">
                            <Trash2 size={14} /> Delete
                          </span>
                        </button>
                      </div>
                    </div>
                    {editingServiceId === service._id && (
                      <form
                        onSubmit={confirmServiceSave}
                        className="mt-4 grid gap-4 sm:grid-cols-2"
                      >
                        <div>
                          <label className={labelClass}>Name (English)</label>
                          <input
                            type="text"
                            value={editingService.nameEn}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                nameEn: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Name (Italian)</label>
                          <input
                            type="text"
                            value={editingService.nameIt}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                nameIt: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Description (English)
                          </label>
                          <input
                            type="text"
                            value={editingService.descriptionEn}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                descriptionEn: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            Description (Italian)
                          </label>
                          <input
                            type="text"
                            value={editingService.descriptionIt}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                descriptionIt: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Price (€)</label>
                          <input
                            type="number"
                            min="0"
                            value={editingService.price}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                price: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Duration</label>
                          <input
                            type="number"
                            min="0"
                            value={editingService.durationMinutes}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                durationMinutes: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Category</label>
                          <select
                            value={editingService.category}
                            onChange={(e) => setEditingService({ ...editingService, category: e.target.value })}
                            className={`${inputClass} custom-select`}
                          >
                            <option value="lashes">Lashes</option>
                            <option value="brows">Brows</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2 flex gap-3">
                          <button
                            type="submit"
                            className="rounded-full bg-wine px-5 py-2 text-sm font-medium text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingServiceId(null)}
                            className="rounded-full border border-rosegold-200 px-5 py-2 text-sm text-warmgrey"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        );
      case "slots":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Availability</p>
              <h2 className="mt-1 font-display text-xl text-ink">
                Add Available Slot
              </h2>
              <form
                onSubmit={handleAddSlot}
                className="mt-5 grid gap-5 sm:grid-cols-3 sm:items-end w-full max-w-full min-w-0"
              >
                <div className="w-full min-w-0 max-w-full">
                  <label className={labelClass}>Date</label>
                  <DatePicker
                    selected={slotDate}
                    onChange={(d) => setSlotDate(d)}
                    minDate={new Date()}
                    placeholderText="Select a date"
                    className={inputClass}
                    wrapperClassName="w-full max-w-full min-w-0"
                  />
                </div>
                <div className="w-full min-w-0 max-w-full">
                  <label className={labelClass}>Start</label>
                  <input
                    type="time"
                    value={newSlot.startTime}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, startTime: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div className="w-full min-w-0 max-w-full">
                  <label className={labelClass}>End</label>
                  <input
                    type="time"
                    value={newSlot.endTime}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, endTime: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div className="sm:col-span-3 w-full min-w-0 max-w-full">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full sm:w-auto rounded-full bg-wine px-6 py-3 text-sm font-medium text-white transition hover:bg-ink"
                  >
                    Add Slot
                  </motion.button>
                </div>
              </form>
              {slotStatus && (
                <p className="mt-3 text-sm text-warmgrey">{slotStatus}</p>
              )}
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Advanced Availability</p>
              <h2 className="mt-1 font-display text-xl text-ink">Generate a Recurring Schedule</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-warmgrey">
                Create several weeks of availability at once. Existing and booked slots are preserved automatically.
              </p>

              <form onSubmit={handleGenerateSchedule} className="mt-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={labelClass}>From Date</label>
                    <DatePicker
                      selected={scheduleForm.dateFrom}
                      onChange={(date) => setScheduleForm({ ...scheduleForm, dateFrom: date })}
                      minDate={new Date()}
                      placeholderText="Select start date"
                      className={inputClass}
                      wrapperClassName="w-full max-w-full min-w-0"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>To Date</label>
                    <DatePicker
                      selected={scheduleForm.dateTo}
                      onChange={(date) => setScheduleForm({ ...scheduleForm, dateTo: date })}
                      minDate={scheduleForm.dateFrom || new Date()}
                      placeholderText="Select end date"
                      className={inputClass}
                      wrapperClassName="w-full max-w-full min-w-0"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Opening Time</label>
                    <input type="time" value={scheduleForm.startTime} onChange={(event) => setScheduleForm({ ...scheduleForm, startTime: event.target.value })} className={inputClass} required />
                  </div>
                  <div>
                    <label className={labelClass}>Closing Time</label>
                    <input type="time" value={scheduleForm.endTime} onChange={(event) => setScheduleForm({ ...scheduleForm, endTime: event.target.value })} className={inputClass} required />
                  </div>
                  <div>
                    <label className={labelClass}>Appointment Duration</label>
                    <select value={scheduleForm.slotDurationMinutes} onChange={(event) => setScheduleForm({ ...scheduleForm, slotDurationMinutes: event.target.value })} className={inputClass}>
                      {[30, 45, 60, 75, 90, 120, 150, 180].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Buffer Between Clients</label>
                    <select value={scheduleForm.bufferMinutes} onChange={(event) => setScheduleForm({ ...scheduleForm, bufferMinutes: event.target.value })} className={inputClass}>
                      {[0, 10, 15, 20, 30, 45, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Operating Days</label>
                  <div className="flex flex-wrap gap-2">
                    {WEEK_DAYS.map((day) => {
                      const selected = scheduleForm.daysOfWeek.includes(day.value);
                      return (
                        <button key={day.value} type="button" aria-pressed={selected} onClick={() => toggleScheduleDay(day.value)} className={`min-h-10 min-w-12 rounded-full border px-3 py-2 text-xs font-semibold transition ${selected ? "border-wine bg-wine text-white" : "border-rosegold-200 bg-white text-warmgrey hover:border-wine hover:text-wine"}`}>
                          {day.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {scheduleStatus && <p className="rounded-xl border border-rosegold-200 bg-rosegold-50 p-3 text-sm text-warmgrey">{scheduleStatus}</p>}
                <button type="submit" disabled={generatingSchedule || scheduleForm.daysOfWeek.length === 0} className="w-full rounded-full bg-wine px-6 py-3 text-sm font-medium text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                  {generatingSchedule ? "Generating Schedule…" : "Generate Available Slots"}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Availability</p>
                  <h2 className="mt-1 font-display text-xl text-ink">Manage Slots</h2>
                </div>
                <span className="rounded-full bg-wine/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-wine">
                  {slots.length} total
                </span>
              </div>
              <ConfirmModal
                isOpen={!!confirmSlotAction}
                onClose={cancelSlotConfirmation}
                onConfirm={handleSlotConfirmation}
                title={
                  confirmSlotAction?.type === "save"
                    ? "Save Slot Changes?"
                    : `Delete Time Slot (${confirmSlotAction?.slot?.startTime} - ${confirmSlotAction?.slot?.endTime})?`
                }
                description={
                  confirmSlotAction?.type === "save"
                    ? "Please confirm that you want to save updates to this appointment slot."
                    : `Are you sure you want to remove the time slot on ${confirmSlotAction?.slot?.date ? new Date(confirmSlotAction.slot.date).toLocaleDateString() : ""} (${confirmSlotAction?.slot?.startTime} - ${confirmSlotAction?.slot?.endTime})?`
                }
                confirmText={confirmSlotAction?.type === "save" ? "Save Slot" : "Delete Slot"}
                cancelText="Cancel"
                type={confirmSlotAction?.type === "save" ? "info" : "danger"}
              />

              <div className="mt-5 space-y-3">
                {slots.map((slot) => (
                  <div
                    key={slot._id}
                    className="rounded-xl border border-rosegold-100 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-ink">
                          {slot.date?.split("T")[0]} • {slot.startTime} -{" "}
                          {slot.endTime}
                        </p>
                        <p className="text-sm text-warmgrey">
                          {slot.isBooked ? "Booked" : "Available"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditSlot(slot)}
                          className="rounded-full border border-rosegold-200 px-3 py-1.5 text-sm text-warmgrey transition hover:border-wine hover:text-wine"
                        >
                          <span className="flex items-center gap-2">
                            <Pencil size={14} /> Edit
                          </span>
                        </button>
                        <button
                          onClick={() => confirmSlotDelete(slot)}
                          className="rounded-full border border-rose-200 px-3 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50"
                        >
                          <span className="flex items-center gap-2">
                            <Trash2 size={14} /> Delete
                          </span>
                        </button>
                      </div>
                    </div>
                    {editingSlotId === slot._id && (
                      <form
                        onSubmit={confirmSlotSave}
                        className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end w-full max-w-full min-w-0"
                      >
                        <div className="w-full min-w-0 max-w-full">
                          <label className={labelClass}>Date</label>
                          <DatePicker
                            selected={editingSlotDate}
                            onChange={(date) => setEditingSlotDate(date)}
                            minDate={new Date()}
                            className={inputClass}
                            wrapperClassName="w-full max-w-full min-w-0"
                          />
                        </div>
                        <div className="w-full min-w-0 max-w-full">
                          <label className={labelClass}>Start</label>
                          <input
                            type="time"
                            value={editingSlot.startTime}
                            onChange={(e) =>
                              setEditingSlot({
                                ...editingSlot,
                                startTime: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div className="w-full min-w-0 max-w-full">
                          <label className={labelClass}>End</label>
                          <input
                            type="time"
                            value={editingSlot.endTime}
                            onChange={(e) =>
                              setEditingSlot({
                                ...editingSlot,
                                endTime: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          />
                        </div>
                        <div className="sm:col-span-3 flex gap-3">
                          <button
                            type="submit"
                            className="rounded-full bg-wine px-5 py-2 text-sm font-medium text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSlotId(null)}
                            className="rounded-full border border-rosegold-200 px-5 py-2 text-sm text-warmgrey"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        );
      case "bookings":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Appointment Management</p>
                <h2 className="mt-1 font-display text-xl text-ink">Bookings</h2>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={loadBookings} className="min-h-9 rounded-full border border-rosegold-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-wine transition hover:bg-rosegold-50">
                  Refresh
                </button>
                <span className="rounded-full bg-wine/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-wine">
                  {bookings.length} total
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-rosegold-200 bg-rosegold-50/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-wine">Upcoming Agenda</p>
                  <h3 className="mt-1 font-display text-lg text-ink">Next Appointments by Date</h3>
                </div>
                <span className="text-xs text-warmgrey">Europe/Rome studio time</span>
              </div>

              {Object.keys(agendaByDate).length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-rosegold-200 bg-white/70 p-4 text-sm text-warmgrey">
                  No upcoming appointments are currently scheduled.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {Object.entries(agendaByDate).map(([date, dateBookings]) => (
                    <div key={date} className="min-w-0 rounded-xl border border-rosegold-100 bg-white/90 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-wine">
                        {new Intl.DateTimeFormat("en-GB", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          timeZone: "Europe/Rome",
                        }).format(new Date(`${date}T12:00:00Z`))}
                      </p>
                      <div className="mt-3 space-y-2">
                        {dateBookings.map((booking) => (
                          <button
                            key={booking._id}
                            type="button"
                            onClick={() => setExpandedBookingId(booking._id)}
                            className="flex w-full min-w-0 items-center justify-between gap-3 rounded-lg bg-rosegold-50/70 px-3 py-2 text-left transition hover:bg-rosegold-100"
                          >
                            <span className="min-w-0 truncate text-xs font-medium text-ink">{booking.customerName}</span>
                            <span className="shrink-0 text-xs font-semibold text-wine">{booking.slot.startTime}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6">
              <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label="Booking categories">
                {bookingCategories.map((category) => {
                  const selected = bookingCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setBookingCategory(category.id);
                        setExpandedBookingId(null);
                      }}
                      className={`flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition sm:block lg:flex ${selected ? "border-wine bg-wine text-white shadow-md" : "border-rosegold-200 bg-white/80 text-ink hover:border-wine/50 hover:bg-white"}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{category.label}</span>
                        <span className={`mt-0.5 block text-[11px] leading-snug ${selected ? "text-white/70" : "text-warmgrey"}`}>{category.description}</span>
                      </span>
                      <span className={`flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold sm:mt-2 lg:mt-0 ${selected ? "bg-white/15 text-white" : "bg-rosegold-50 text-wine"}`}>{category.bookings.length}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-rosegold-200 bg-white/55 p-3 sm:p-4">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2 px-1">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-wine">{selectedBookingCategory.label}</p>
                    <p className="mt-1 text-xs text-warmgrey">{selectedBookingCategory.description}</p>
                  </div>
                  <span className="text-xs font-medium text-warmgrey">{selectedBookingCategory.bookings.length} records</span>
                </div>

                {selectedBookingCategory.bookings.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-rosegold-200 bg-white/70 px-4 py-10 text-center text-sm text-warmgrey">No bookings in this category.</div>
                ) : (
                  <div className="grid gap-3 xl:grid-cols-2">
                    {selectedBookingCategory.bookings.map((booking) => {
                      const isExpanded = expandedBookingId === booking._id;
                      const statusTone = booking.status === "cancelled"
                        ? "bg-slate-100 text-slate-600"
                        : booking.status === "no-show"
                          ? "bg-amber-100 text-amber-800"
                          : booking.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : booking.status === "confirmed"
                              ? "bg-sky-100 text-sky-800"
                              : "bg-rosegold-100 text-wine";
                      return (
                        <article key={booking._id} className={`min-w-0 rounded-2xl border bg-white p-4 shadow-xs transition ${isExpanded ? "border-wine/40 ring-2 ring-wine/5 xl:col-span-2" : "border-rosegold-100"}`}>
                          <button type="button" onClick={() => setExpandedBookingId(isExpanded ? null : booking._id)} className="w-full min-w-0 text-left" aria-expanded={isExpanded}>
                            <div className="flex min-w-0 items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-ink">{booking.customerName}</p>
                                <p className="mt-0.5 truncate text-xs text-warmgrey">{booking.service?.name?.en || booking.service?.name?.it || "Beauty Treatment"}</p>
                              </div>
                              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${statusTone}`}>{getBookingLabel(booking.status)}</span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-rosegold-100 pt-3 text-xs">
                              <span className="min-w-0 truncate text-warmgrey">{booking.slot?.date?.split("T")[0] || "Date unavailable"}</span>
                              <span className="text-right font-semibold text-ink">{booking.slot?.startTime || "—"}</span>
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="mt-4 border-t border-rosegold-100 pt-4">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <div className="min-w-0 rounded-xl bg-rosegold-50/50 p-3.5">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-warmgrey">Customer</p>
                                  <p className="mt-2 break-all text-xs text-ink">{booking.customerEmail}</p>
                                  <p className="mt-1 text-xs text-ink">{booking.customerPhone}</p>
                                </div>
                                <div className="min-w-0 rounded-xl bg-rosegold-50/50 p-3.5">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-warmgrey">Appointment</p>
                                  <p className="mt-2 text-xs font-medium text-ink">{booking.service?.name?.en || booking.service?.name?.it || "Beauty Treatment"}</p>
                                  <p className="mt-1 text-xs text-warmgrey">{booking.slot?.date?.split("T")[0]} at {booking.slot?.startTime}</p>
                                </div>
                              </div>
                              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                <button onClick={() => setViewReceiptBooking(booking)} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-rosegold-200 bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:border-wine hover:text-wine"><FileText size={14} /> View receipt</button>
                                {bookingCategory === "upcoming" && booking.customerPhone && (
                                  <a href={`https://wa.me/${booking.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${booking.customerName}, this is a friendly reminder for your ${booking.service?.name?.en || "beauty"} appointment at Sister Beauty on ${booking.slot?.date?.split("T")[0]} at ${booking.slot?.startTime}.`)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-emerald-700">WhatsApp reminder</a>
                                )}
                                {bookingCategory === "upcoming" && (
                                  <>
                                    <button onClick={() => handleUpdateBookingStatus(booking._id, "completed")} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"><CheckCircle2 size={14} /> Mark completed</button>
                                    <button onClick={() => handleUpdateBookingStatus(booking._id, "no-show")} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"><AlertCircle size={14} /> Mark missed</button>
                                    <button onClick={() => handleUpdateBookingStatus(booking._id, "cancelled")} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"><Trash2 size={14} /> Cancel booking</button>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );
      case "analytics":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rosegold-200 bg-white/80 px-7 py-5 shadow-sm backdrop-blur">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">
                  Performance overview
                </p>
                <h2 className="mt-1 font-display text-xl text-ink">Analytics</h2>
              </div>
              <span className="rounded-full bg-wine/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-wine">
                {analyticsData?.totalBookings ?? bookings.length} total bookings
              </span>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Total Bookings",
                  value: bookings.length,
                  icon: ClipboardList,
                  accent: "#8a3b4f",
                  bg: "from-wine/5 to-rosegold-50",
                },
                {
                  label: "Completion Rate",
                  value: `${completionRate}%`,
                  icon: CheckCircle2,
                  accent: "#059669",
                  bg: "from-emerald-50 to-white",
                },
                {
                  label: "Active Bookings",
                  value: activeCount,
                  icon: CalendarDays,
                  accent: "#d97706",
                  bg: "from-amber-50 to-white",
                },
                {
                  label: "Top Service",
                  value: topServiceName,
                  icon: ScanEye,
                  accent: "#8a3b4f",
                  bg: "from-rosegold-50 to-white",
                  small: true,
                },
              ].map(({ label, value, icon: Icon, accent, bg, small }) => (
                <div
                  key={label}
                  className={`rounded-2xl border border-rosegold-200 bg-gradient-to-br ${bg} p-5 shadow-sm`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">{label}</p>
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-xl"
                      style={{ background: `${accent}18` }}
                    >
                      <Icon size={15} style={{ color: accent }} />
                    </span>
                  </div>
                  <p
                    className={`mt-3 font-display font-semibold text-ink ${small ? "truncate text-base" : "text-3xl"}`}
                    title={String(value)}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Row 2: Monthly Trend + Status Donut */}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr]">
              {/* Monthly Trend AreaChart */}
              <div className="rounded-2xl border border-rosegold-200 bg-gradient-to-br from-white via-rosegold-50/40 to-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Monthly Trend</p>
                <p className="mt-0.5 text-sm font-display text-ink">Booking momentum at a glance</p>
                <div className="mt-4 h-60">
                  {monthlyTrend.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-warmgrey">No data yet</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyTrend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8a3b4f" stopOpacity={0.32} />
                            <stop offset="100%" stopColor="#8a3b4f" stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#f0e4da" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#9e8b83", fontSize: 11 }} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#9e8b83", fontSize: 11 }} />
                        <Tooltip
                          cursor={{ stroke: "#d7b79f", strokeWidth: 1.5, strokeDasharray: "4 4" }}
                          contentStyle={{ borderRadius: 12, border: "1px solid #efe2d5", boxShadow: "0 8px 24px rgba(81,49,37,0.1)", fontSize: 13 }}
                          formatter={(v) => [`${v} bookings`, "Count"]}
                        />
                        {peakMonth && (
                          <ReferenceLine
                            x={peakMonth.month}
                            stroke="#8a3b4f"
                            strokeDasharray="4 4"
                            strokeOpacity={0.45}
                            label={{ value: "Peak", position: "top", fill: "#8a3b4f", fontSize: 10 }}
                          />
                        )}
                        <Area
                          type="monotone"
                          dataKey="bookings"
                          stroke="#8a3b4f"
                          strokeWidth={2.5}
                          fill="url(#trendGrad)"
                          dot={{ r: 4, fill: "#8a3b4f", strokeWidth: 0 }}
                          activeDot={{ r: 6, fill: "#8a3b4f", stroke: "#fff", strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Booking Status Donut */}
              <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Status Breakdown</p>
                <p className="mt-0.5 text-sm font-display text-ink">Distribution by booking status</p>
                <div className="mt-4 h-60 relative">
                  {statusDonut.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-warmgrey">No bookings yet</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusDonut}
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={88}
                          paddingAngle={3}
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={700}
                        >
                          {statusDonut.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLOURS[entry.name] || "#d7b79f"}
                              stroke="none"
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ borderRadius: 10, border: "1px solid #efe2d5", fontSize: 13, boxShadow: "0 8px 24px rgba(81,49,37,0.1)" }}
                          formatter={(v, name) => [v, name.charAt(0).toUpperCase() + name.slice(1)]}
                        />
                        <Legend
                          iconType="circle"
                          iconSize={8}
                          formatter={(value) => <span style={{ fontSize: 12, color: "#7a6055" }}>{value.charAt(0).toUpperCase() + value.slice(1)}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  {statusDonut.length > 0 && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" style={{ bottom: 32 }}>
                      <span className="font-display text-2xl font-bold text-ink">{bookings.length}</span>
                      <span className="text-xs text-warmgrey">total</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Row 3: Busiest Days + Top Services */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* Busiest Days Bar Chart */}
              <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Busiest Days</p>
                <p className="mt-0.5 text-sm font-display text-ink">Bookings per day of week</p>
                <div className="mt-4 h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={busiestDays} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={26}>
                      <defs>
                        <linearGradient id="dowGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8a3b4f" stopOpacity={0.85} />
                          <stop offset="100%" stopColor="#d7b79f" stopOpacity={0.55} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#f0e4da" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#9e8b83", fontSize: 12 }} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#9e8b83", fontSize: 11 }} />
                      <Tooltip
                        cursor={{ fill: "#f5ede7" }}
                        contentStyle={{ borderRadius: 10, border: "1px solid #efe2d5", fontSize: 13, boxShadow: "0 8px 24px rgba(81,49,37,0.1)" }}
                        formatter={(v) => [v, "Bookings"]}
                      />
                      <Bar dataKey="bookings" fill="url(#dowGrad)" radius={[6, 6, 0, 0]} animationDuration={700} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Services Horizontal Bar */}
              <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Top Services</p>
                <p className="mt-0.5 text-sm font-display text-ink">Best-performing offerings</p>
                <div className="mt-4 h-52">
                  {topServices.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-warmgrey">No service data yet</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={topServices}
                        margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
                        barSize={14}
                      >
                        <defs>
                          <linearGradient id="svcGrad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#8a3b4f" />
                            <stop offset="100%" stopColor="#d7a86e" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#f0e4da" strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#9e8b83", fontSize: 11 }} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#5c3d35", fontSize: 11 }}
                          width={90}
                        />
                        <Tooltip
                          cursor={{ fill: "#f5ede7" }}
                          contentStyle={{ borderRadius: 10, border: "1px solid #efe2d5", fontSize: 13, boxShadow: "0 8px 24px rgba(81,49,37,0.1)" }}
                          formatter={(v) => [v, "Bookings"]}
                        />
                        <Bar dataKey="count" fill="url(#svcGrad)" radius={[0, 6, 6, 0]} animationDuration={700} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      case "settings":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <div className="flex items-center gap-3 border-b border-rosegold-100 pb-5">
                <div className="rounded-full bg-wine/10 p-2.5 text-wine">
                  <Settings size={22} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Configuration</p>
                  <h2 className="mt-1 font-display text-xl text-ink">Studio Settings</h2>
                  <p className="text-xs text-warmgrey mt-0.5">
                    Configure security, studio profile, and system preferences
                  </p>
                </div>
              </div>

              {/* Group 1: Security & Password */}
              {settingsTab === "security" && (
                <div className="mt-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rosegold-100 bg-rosegold-50/50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-white p-2 text-wine shadow-xs">
                        <UserCheck size={18} />
                      </div>
                      <div>
                        <p className="text-xs text-warmgrey">Active Session User</p>
                        <p className="font-medium text-ink flex items-center gap-2">
                          {user?.username || "Admin"}
                          {isSuperAdmin && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Root Super Admin
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-rosegold-100 bg-white/90 p-6 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-rosegold-100 pb-3 mb-5">
                      <KeyRound size={18} className="text-wine" />
                      <h3 className="font-display text-lg text-ink">
                        Change Password
                      </h3>
                    </div>

                    <form onSubmit={handleChangePassword} className="max-w-lg space-y-4">
                      <div>
                        <label className={labelClass}>Current Password</label>
                        <div className="relative flex items-center">
                          <input
                            type={showCurrentPass ? "text" : "password"}
                            value={passwordForm.currentPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                currentPassword: e.target.value,
                              })
                            }
                            className={inputClass + " pr-11"}
                            placeholder="Enter current password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPass(!showCurrentPass)}
                            className="absolute right-3.5 text-warmgrey/70 hover:text-wine"
                          >
                            {showCurrentPass ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>New Password</label>
                        <div className="relative flex items-center">
                          <input
                            type={showNewPass ? "text" : "password"}
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                newPassword: e.target.value,
                              })
                            }
                            className={inputClass + " pr-11"}
                            placeholder="Enter strong new password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute right-3.5 text-warmgrey/70 hover:text-wine"
                          >
                            {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        <PasswordRequirements password={passwordForm.newPassword} />
                      </div>

                      <div>
                        <label className={labelClass}>Confirm New Password</label>
                        <div className="relative flex items-center">
                          <input
                            type={showConfirmPass ? "text" : "password"}
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                confirmPassword: e.target.value,
                              })
                            }
                            className={inputClass + " pr-11"}
                            placeholder="Re-enter new password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPass(!showConfirmPass)}
                            className="absolute right-3.5 text-warmgrey/70 hover:text-wine"
                          >
                            {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      {passwordError && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                          {passwordError}
                        </div>
                      )}
                      {passwordStatus && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                          {passwordStatus}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="rounded-full bg-wine px-6 py-3 text-sm font-medium text-white transition hover:bg-ink shadow-sm"
                      >
                        Update Password
                      </button>
                    </form>
                  </div>

                  {/* Two-Factor Authenticator (2FA) Setup Card for Logged-In Admin */}
                  <div className="overflow-hidden rounded-xl border border-rosegold-100 bg-white/90 p-4 shadow-xs space-y-4 sm:p-6">
                    <div className="mx-auto flex w-full max-w-5xl flex-col items-stretch gap-3 border-b border-rosegold-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-2">
                        <Smartphone size={18} className="text-wine" />
                        <h3 className="font-display text-lg leading-snug text-ink">Two-Factor Authenticator (2FA) Setup</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!show2FAQR) fetch2FAInfo();
                          else setShow2FAQR(false);
                        }}
                        className="w-full rounded-full border border-rosegold-200 bg-rosegold-50 px-3.5 py-2 text-xs font-semibold text-wine transition hover:bg-wine hover:text-white sm:w-auto sm:py-1.5"
                      >
                        {loading2FA ? "Loading..." : show2FAQR ? "Hide 2FA QR Code" : "Show My 2FA Setup QR"}
                      </button>
                    </div>

                    <p className="mx-auto w-full max-w-5xl text-xs leading-relaxed text-warmgrey">
                      Pair your device with any standard <strong>Authenticator App</strong> (Google Authenticator, Authy, 1Password, Bitwarden, etc.). Your 2FA secret key is private and allows you to reset your password if you ever forget it.
                    </p>

                    {show2FAQR && twoFactorData && (
                      <div className="mx-auto grid w-full max-w-4xl min-w-0 animate-in grid-cols-1 items-start gap-5 overflow-hidden rounded-2xl border border-rosegold-200 bg-rosegold-50/50 p-4 fade-in duration-200 sm:p-5 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-6">
                        <div className="mx-auto w-full max-w-44 rounded-xl border border-rosegold-200 bg-white p-2.5 shadow-xs md:max-w-none">
                          <img src={twoFactorData.qrCodeDataUrl} alt="2FA Authenticator QR Code" className="aspect-square h-auto w-full object-contain" />
                        </div>
                        <div className="w-full min-w-0 space-y-2 text-center md:text-left">
                          <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                            ✓ Ready to Scan
                          </span>
                          <h4 className="break-words text-sm font-bold leading-snug text-ink">Scan QR Code into your Authenticator App</h4>
                          <p className="mx-auto max-w-xl break-words text-xs leading-relaxed text-warmgrey md:mx-0">
                            Scan this QR code with your Authenticator App. If you cannot scan it, type the manual setup key below into your app.
                          </p>
                          <div className="grid w-full max-w-2xl min-w-0 grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2 pt-1">
                            <code className="min-w-0 break-all whitespace-normal rounded-lg border border-rosegold-200 bg-white px-2.5 py-2 text-left font-mono text-[11px] font-bold leading-relaxed tracking-normal text-wine select-all sm:text-xs sm:tracking-wider">
                              {twoFactorData.secret}
                            </code>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(twoFactorData.secret);
                                setCopied2FASecret(true);
                                setTimeout(() => setCopied2FASecret(false), 2000);
                              }}
                              className="flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-rosegold-200 bg-white p-2 text-warmgrey transition hover:bg-rosegold-50 hover:text-wine"
                              title="Copy Secret Key"
                            >
                              {copied2FASecret ? <CheckCircle2 size={14} className="text-emerald-600" /> : <Copy size={14} />}
                            </button>
                          </div>
                          {!twoFactorData.twoFactorEnabled && (
                            <div className="flex w-full max-w-2xl flex-col gap-2 pt-2 sm:flex-row">
                              <input
                                value={twoFactorCode}
                                onChange={(event) => setTwoFactorCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                                inputMode="numeric"
                                placeholder="6-digit code"
                                className="min-w-0 flex-1 rounded-xl border border-rosegold-200 bg-white px-3 py-2 text-sm"
                              />
                              <button
                                type="button"
                                onClick={enableTwoFactor}
                                className="rounded-full bg-wine px-4 py-2 text-xs font-semibold text-white"
                              >
                                Confirm setup
                              </button>
                            </div>
                          )}
                          {twoFactorData.twoFactorEnabled && (
                            <p className="text-xs font-semibold text-emerald-700">Authenticator recovery is enabled.</p>
                          )}
                          {twoFactorStatus && <p className="text-xs text-warmgrey">{twoFactorStatus}</p>}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Inactivity Auto-Logout Timeout Card */}
                  <div className="rounded-xl border border-rosegold-100 bg-white/90 p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-rosegold-100 pb-3">
                      <Clock size={18} className="text-wine" />
                      <h3 className="font-display text-lg text-ink">Inactivity Auto-Logout Timer</h3>
                    </div>
                    <p className="text-xs text-warmgrey">
                      For security, your admin session will automatically expire and log out if no mouse or keyboard activity is detected. Select your preferred timeout duration:
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      {[
                        { label: "5 Minutes", value: 5 },
                        { label: "15 Minutes (Recommended)", value: 15 },
                        { label: "30 Minutes", value: 30 },
                        { label: "60 Minutes", value: 60 },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => updateInactivityTimeout(option.value)}
                          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                            inactivityMinutes === option.value
                              ? "bg-wine text-white shadow-xs"
                              : "bg-rosegold-50 text-ink border border-rosegold-200 hover:border-wine"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Group 2: Security Audit Logs */}
              {settingsTab === "audit" && (
                <div className="mx-auto mt-6 w-full max-w-[1280px] space-y-5">
                  <div className="rounded-2xl border border-rosegold-100 bg-white/90 p-4 shadow-xs sm:p-6">
                    <div className="flex flex-col gap-4 border-b border-rosegold-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wine/10 text-wine">
                          <ClipboardList size={19} />
                        </span>
                        <div>
                          <h3 className="font-display text-lg text-ink">Audit Activity</h3>
                          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-warmgrey">
                            Review authentication, administrator, booking and studio changes. Records are retained for 90 days.
                          </p>
                        </div>
                      </div>
                      <button type="button" onClick={fetchAuditLogs} disabled={loadingAudit} className="min-h-10 rounded-xl border border-rosegold-200 bg-rosegold-50 px-4 py-2 text-xs font-semibold text-wine transition hover:bg-wine hover:text-white disabled:opacity-60">
                        {loadingAudit ? "Refreshing…" : "Refresh activity"}
                      </button>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {[
                        { label: "Recorded events", value: auditLogs.length, tone: "text-wine" },
                        { label: "Security events", value: securityAuditCount, tone: "text-amber-700" },
                        { label: "Failed attempts", value: failedAuditCount, tone: "text-rose-700" },
                      ].map((metric) => (
                        <div key={metric.label} className="rounded-xl border border-rosegold-100 bg-rosegold-50/50 p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-warmgrey">{metric.label}</p>
                          <p className={`mt-1 font-display text-2xl font-semibold ${metric.tone}`}>{metric.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
                      <div>
                        <label className={labelClass}>Search activity</label>
                        <input value={auditQuery} onChange={(event) => setAuditQuery(event.target.value)} className={inputClass} placeholder="Search administrator, action, details or IP" />
                      </div>
                      <div>
                        <label className={labelClass}>Category</label>
                        <select value={auditCategory} onChange={(event) => setAuditCategory(event.target.value)} className={inputClass}>
                          <option value="all">All activity</option>
                          <option value="security">Authentication & security</option>
                          <option value="bookings">Bookings</option>
                          <option value="studio">Services & availability</option>
                          <option value="admins">Administrator accounts</option>
                          <option value="system">System</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {loadingAudit ? (
                    <div className="rounded-2xl border border-rosegold-100 bg-white py-12 text-center text-sm text-warmgrey">Loading audit activity…</div>
                  ) : filteredAuditLogs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-rosegold-200 bg-white/70 py-12 text-center text-sm text-warmgrey">No audit events match these filters.</div>
                  ) : (
                    <div className="min-w-0 overflow-hidden rounded-2xl border border-rosegold-100 bg-white/90 shadow-xs">
                      <p className="border-b border-rosegold-100 bg-rosegold-50/60 px-4 py-2 text-[10px] text-warmgrey sm:hidden">Swipe horizontally to view every column</p>
                      <div className="max-w-full overflow-x-auto overscroll-x-contain">
                        <table className="w-full min-w-[880px] table-fixed text-left text-xs">
                          <colgroup>
                            <col className="w-[16%]" />
                            <col className="w-[13%]" />
                            <col className="w-[19%]" />
                            <col className="w-[32%]" />
                            <col className="w-[20%]" />
                          </colgroup>
                          <thead className="bg-rosegold-50/70 text-[10px] font-semibold uppercase tracking-wider text-warmgrey">
                            <tr>
                              <th className="px-4 py-3">Time</th>
                              <th className="px-4 py-3">Administrator</th>
                              <th className="px-4 py-3">Action</th>
                              <th className="px-4 py-3">Details</th>
                              <th className="px-4 py-3">IP address</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-rosegold-100">
                            {filteredAuditLogs.map((log) => (
                              <tr key={log._id} className="h-12 whitespace-nowrap transition hover:bg-rosegold-50/40">
                                <td className="px-4 py-3 font-mono text-[10px] text-warmgrey">{new Date(log.createdAt).toLocaleString()}</td>
                                <td className="truncate px-4 py-3 font-semibold text-ink" title={log.adminUsername}>{log.adminUsername}</td>
                                <td className="px-4 py-3">
                                  <span className={`inline-block max-w-full truncate rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${log.action.includes("FAILED") ? "bg-rose-100 text-rose-800" : log.action.includes("SUCCESS") || log.action.includes("VERIFIED") ? "bg-emerald-100 text-emerald-800" : "bg-rosegold-100 text-wine"}`} title={log.action.replaceAll("_", " ")}>{log.action.replaceAll("_", " ")}</span>
                                </td>
                                <td className="truncate px-4 py-3 text-warmgrey" title={log.details || "No additional details"}>{log.details || "No additional details"}</td>
                                <td className="truncate px-4 py-3 font-mono text-[10px] text-warmgrey" title={log.ipAddress || "Unavailable"}>{log.ipAddress || "Unavailable"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Group 3: Studio Profile Info */}
              {settingsTab === "studio" && (
                <div className="mt-6 rounded-2xl border border-rosegold-100 bg-white/90 p-4 shadow-xs sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rosegold-100 pb-4">
                    <div className="flex items-start gap-3">
                      <span className="rounded-xl bg-wine/10 p-2.5 text-wine"><Store size={19} /></span>
                      <div>
                        <h3 className="font-display text-lg text-ink">Studio Profile</h3>
                        <p className="mt-1 text-xs leading-relaxed text-warmgrey">Public identity and booking contact information used across the website.</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-rosegold-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-wine">Site configuration</span>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[
                      ["Studio name", siteConfig.brandName],
                      ["Booking email", siteConfig.email],
                      ["Telephone", siteConfig.phone],
                      ["Studio address", siteConfig.address],
                    ].map(([label, value]) => (
                      <div key={label} className="min-w-0 rounded-xl border border-rosegold-100 bg-rosegold-50/30 p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-warmgrey">{label}</p>
                        <p className="mt-1.5 break-words text-sm font-medium leading-relaxed text-ink">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Group 3: System Preferences */}
              {settingsTab === "preferences" && (
                <div className="mt-6 rounded-2xl border border-rosegold-100 bg-white/90 p-4 shadow-xs sm:p-6">
                  <div className="flex items-start gap-3 border-b border-rosegold-100 pb-4">
                    <span className="rounded-xl bg-wine/10 p-2.5 text-wine"><Globe size={19} /></span>
                    <div>
                      <h3 className="font-display text-lg text-ink">Regional & Booking Preferences</h3>
                      <p className="mt-1 text-xs leading-relaxed text-warmgrey">A clear view of the defaults that control customer-facing dates, prices and communication.</p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      ["Languages", "English & Italian", "EN / IT"],
                      ["Currency", "Euro", "EUR (€)"],
                      ["Studio time zone", "Europe/Rome", "CET / CEST"],
                      ["Customer reminders", "Automated email", "Enabled"],
                    ].map(([label, value, detail]) => (
                      <div key={label} className="rounded-xl border border-rosegold-100 bg-rosegold-50/30 p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-warmgrey">{label}</p>
                        <p className="mt-2 text-sm font-semibold text-ink">{value}</p>
                        <p className="mt-1 text-[11px] text-warmgrey">{detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        );

      case "admins":
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                  <div className="shrink-0 rounded-full bg-wine/10 p-2.5 text-wine">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Access Control</p>
                    <h2 className="mt-1 break-words font-display text-xl text-ink">
                      Root User Admin Management
                    </h2>
                    <p className="text-xs text-warmgrey mt-0.5">
                      Create and manage team admin accounts
                    </p>
                  </div>
                </div>
                <span className="self-start rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Root Super Admin Access
                </span>
              </div>

              <form onSubmit={handleCreateAdmin} className="mt-6 w-full max-w-xl space-y-4">
                <div>
                  <label className={labelClass}>New Admin Username</label>
                  <input
                    type="text"
                    value={newAdmin.username}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, username: e.target.value })
                    }
                    className={inputClass}
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>New Admin Password</label>
                  <div className="relative flex items-center">
                    <input
                      type={showAdminPass ? "text" : "password"}
                      value={newAdmin.password}
                      onChange={(e) =>
                        setNewAdmin({ ...newAdmin, password: e.target.value })
                      }
                      className={inputClass + " pr-11"}
                      placeholder="Set strong password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass(!showAdminPass)}
                      className="absolute right-3.5 text-warmgrey/70 hover:text-wine"
                    >
                      {showAdminPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <PasswordRequirements password={newAdmin.password} />
                </div>

                {adminError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    {adminError}
                  </div>
                )}
                {adminStatus && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                    {adminStatus}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-wine px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-ink sm:w-auto"
                >
                  Create Admin Account
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Access Control</p>
              <h2 className="mt-1 font-display text-xl text-ink">Active Admin Accounts</h2>
              <div className="mt-4 space-y-3">
                {adminList.map((adm) => (
                  <div
                    key={adm._id || adm.username}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-rosegold-100 bg-white/80 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="flex min-w-0 flex-wrap items-center gap-2 break-words font-medium text-ink">
                        {adm.username}
                        {adm.isSuperAdmin && (
                          <span className="rounded-full bg-wine/10 px-2.5 py-0.5 text-[11px] font-semibold text-wine">
                            Root Super Admin
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-warmgrey">
                        Created {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : "Initial Setup"}
                      </p>
                    </div>

                    {!adm.isSuperAdmin && (
                      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetAdmin(adm);
                            setResetAdminPass("");
                            setResetAdminMsg("");
                          }}
                          className="min-w-0 flex-1 rounded-full border border-rosegold-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-wine shadow-xs transition hover:bg-wine hover:text-white sm:flex-none"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAdminTarget(adm)}
                          className="min-w-0 flex-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 sm:flex-none"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reset Admin Password Modal */}
              {resetTargetAdmin && createPortal(
                <div
                  className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/60 p-3 backdrop-blur-xs sm:p-4"
                  onClick={() => setResetTargetAdmin(null)}
                >
                  <div
                    className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-rosegold-200 bg-white p-4 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-6"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex items-center justify-between border-b border-rosegold-100 pb-3">
                      <h3 className="min-w-0 break-words pr-3 font-display text-lg font-medium leading-snug text-ink sm:text-xl">
                        Reset Password for "{resetTargetAdmin.username}"
                      </h3>
                      <button
                        onClick={() => setResetTargetAdmin(null)}
                        className="rounded-full p-1 text-warmgrey hover:text-wine"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <form onSubmit={handleResetOtherAdmin} className="space-y-4">
                      <div>
                        <label className={labelClass}>New Password</label>
                        <input
                          type="password"
                          value={resetAdminPass}
                          onChange={(e) => setResetAdminPass(e.target.value)}
                          className={inputClass}
                          placeholder="Enter strong new password"
                          required
                        />
                        <PasswordRequirements password={resetAdminPass} />
                      </div>

                      {resetAdminMsg && (
                        <div className="rounded-xl border border-rosegold-200 bg-rosegold-50 p-3 text-xs text-ink font-medium">
                          {resetAdminMsg}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:flex sm:justify-end sm:gap-2 sm:pt-2">
                        <button
                          type="button"
                          onClick={() => setResetTargetAdmin(null)}
                          className="order-2 min-h-[46px] w-full rounded-full border border-rosegold-200 px-4 py-2 text-xs font-semibold text-warmgrey hover:bg-rosegold-50 sm:order-1 sm:min-h-0 sm:w-auto"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="order-1 min-h-[46px] w-full rounded-full bg-wine px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-ink sm:order-2 sm:min-h-0 sm:w-auto"
                        >
                          Save Password
                        </button>
                      </div>
                    </form>
                  </div>
                </div>,
                document.body,
              )}

              {/* Confirm Delete Admin Modal */}
              <ConfirmModal
                isOpen={!!confirmDeleteAdminTarget}
                onClose={() => setConfirmDeleteAdminTarget(null)}
                onConfirm={() => handleDeleteAdmin(confirmDeleteAdminTarget)}
                title={`Delete Admin "${confirmDeleteAdminTarget?.username}"?`}
                description={`Are you sure you want to permanently delete the admin account for "${confirmDeleteAdminTarget?.username}"? This user will immediately lose all administrative studio access.`}
                confirmText="Delete Admin Account"
                cancelText="Keep Account"
                type="danger"
              />
            </div>
          </motion.div>
        );
      default:
        return (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-8 shadow-sm backdrop-blur space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rosegold-100/70 px-3.5 py-1 text-xs font-bold text-wine uppercase tracking-wider">
                Studio Management Portal
              </span>
              <h1 className="font-display text-3xl font-medium text-ink mt-2">
                Welcome back, <span className="text-wine font-semibold">{user?.username || "Admin"}</span>
              </h1>
              <p className="text-sm text-warmgrey max-w-2xl">
                Your studio control center. Manage services, slots, bookings, and analytics in one place.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {primaryStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-rosegold-200 bg-white/80 p-5 shadow-sm backdrop-blur"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">{stat.label}</p>
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-wine/8">
                        <Icon size={15} className="text-wine" />
                      </span>
                    </div>
                    <p className="mt-3 font-display text-3xl font-medium text-ink">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Latest Activity</p>
                  <h2 className="mt-1 font-display text-xl text-ink">
                    Recent Bookings
                  </h2>
                </div>
                <button
                  onClick={() => setActiveSection("bookings")}
                  className="rounded-full border border-rosegold-200 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-wine transition hover:border-wine hover:bg-wine hover:text-white"
                >
                  View all
                </button>
              </div>
              <div className="mt-5 space-y-3">
                {bookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking._id}
                    className="rounded-xl border border-rosegold-100 bg-rosegold-50/40 p-4"
                  >
                    <p className="text-sm font-medium text-ink">
                      {booking.customerName}
                    </p>
                    <p className="text-xs text-warmgrey mt-0.5">
                      {booking.service?.name?.en} · {booking.status}
                    </p>
                  </div>
                ))}
                {bookings.length === 0 && (
                  <p className="text-sm text-warmgrey">No bookings yet.</p>
                )}
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <section className="min-h-screen bg-rosegold-50/60 px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 md:flex-row md:items-start">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col justify-between overflow-y-auto border-r border-rosegold-200 bg-white/95 p-6 shadow-xl backdrop-blur transition duration-300 md:sticky md:top-6 md:z-10 md:h-[calc(100vh-3rem)] md:w-56 lg:w-64 md:shrink-0 md:self-start md:translate-x-0 md:rounded-2xl md:border md:border-rosegold-200 md:bg-white/80 md:shadow-sm md:backdrop-blur ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <div>
            <div className="flex items-center justify-between md:justify-start">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-warmgrey">
                  Sister Beauty
                </p>
                <h2 className="mt-1 font-display text-xl text-ink">
                  Admin Panel
                </h2>
              </div>
              <button
                className="rounded-full p-2 text-warmgrey md:hidden"
                onClick={() => setSidebarOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-8 space-y-2">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <div key={item.id}>
                    <button
                      onClick={() => {
                        setActiveSection(item.id);
                        if (item.id !== "settings") setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                        isActive
                          ? item.id === "settings" ? "bg-rosegold-100 text-wine" : "bg-wine text-white shadow-sm"
                          : "text-warmgrey hover:bg-rosegold-50 hover:text-ink"
                      }`}
                    >
                      <Icon size={16} />
                      <span className="flex-1">{item.label}</span>
                      {item.id === "settings" && <ChevronRight size={14} className={`transition ${isActive ? "rotate-90" : ""}`} />}
                    </button>

                    {item.id === "settings" && isActive && (
                      <div className="ml-5 mt-1.5 space-y-1 border-l border-rosegold-200 pl-2.5" aria-label="Settings sections">
                        {settingsSidebarItems.map((subItem) => {
                          const SubIcon = subItem.icon;
                          const subActive = settingsTab === subItem.id;
                          return (
                            <button
                              key={subItem.id}
                              type="button"
                              onClick={() => {
                                setSettingsTab(subItem.id);
                                setSidebarOpen(false);
                                if (subItem.id === "audit") fetchAuditLogs();
                              }}
                              className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${subActive ? "bg-wine text-white shadow-xs" : "text-warmgrey hover:bg-rosegold-50 hover:text-ink"}`}
                            >
                              <SubIcon size={13} className="shrink-0" />
                              <span className="truncate">{subItem.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-rosegold-100 pt-4">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-warmgrey transition hover:bg-rosegold-50 hover:text-wine"
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>
            <p className="mt-2 px-3 text-[11px] text-warmgrey/70">
              © Sister Beauty Studio
            </p>
          </div>
        </aside>

        <div className="flex-1 w-full min-w-0 max-w-full">
          {/* Mobile Sidebar Toggle Button */}
          <div className="mb-4 flex items-center justify-between md:hidden">
            <button
              className="flex items-center gap-2 rounded-full border border-rosegold-200 bg-white/90 px-4 py-2 text-xs font-semibold text-ink shadow-xs"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={16} />
              <span>Admin Menu</span>
            </button>
          </div>

          <div className="mt-4 md:mt-0">{renderSection()}</div>
        </div>
      </div>

      {viewReceiptBooking && (
        <ReceiptModal
          booking={viewReceiptBooking}
          onClose={() => setViewReceiptBooking(null)}
        />
      )}
    </section>
  );
}
