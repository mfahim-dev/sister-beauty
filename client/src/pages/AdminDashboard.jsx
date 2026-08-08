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
  Sparkles,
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

const PasswordRequirements = ({ password }) => {
  const reqs = getPasswordRequirements(password);

  return (
    <div className="mt-3 space-y-1.5 rounded-xl border border-rosegold-100 bg-rosegold-50/50 p-3.5 text-xs">
      <p className="font-semibold text-warmgrey">Password Strength Rules:</p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {reqs.map((r, i) => (
          <div
            key={i}
            className={`flex items-center gap-1.5 ${r.valid ? "text-emerald-700 font-medium" : "text-warmgrey/70"}`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${r.valid ? "bg-emerald-100 text-emerald-700 font-bold" : "bg-rosegold-100 text-warmgrey"}`}
            >
              {r.valid ? "✓" : "•"}
            </span>
            <span>{r.label}</span>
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
  const [viewReceiptBooking, setViewReceiptBooking] = useState(null);

  const [newService, setNewService] = useState({
    nameEn: "",
    nameIt: "",
    descriptionEn: "",
    descriptionIt: "",
    price: "",
    durationMinutes: "",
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
      .get("/slots")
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
    { label: "Services", value: services.length, icon: Sparkles },
    { label: "Open Slots", value: slots.filter((s) => !s.isBooked).length, icon: CalendarDays },
  ];

  const pendingBookings = bookings.filter(
    (booking) => !["completed", "no-show"].includes(booking.status),
  );
  const completedBookings = bookings.filter((booking) =>
    ["completed", "no-show"].includes(booking.status),
  );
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
    { id: "services", label: "Services", icon: Sparkles },
    { id: "slots", label: "Slots", icon: CalendarDays },
    { id: "bookings", label: "Bookings", icon: ClipboardList },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    ...(isSuperAdmin
      ? [{ id: "admins", label: "Manage Admins", icon: ShieldCheck }]
      : []),
    { id: "settings", label: "Settings", icon: Settings },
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
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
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

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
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
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Appointment Management</p>
                <h2 className="mt-1 font-display text-xl text-ink">Bookings</h2>
              </div>
              <span className="rounded-full bg-wine/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-wine">
                {bookings.length} total
              </span>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-warmgrey">
                    Pending
                  </h3>
                  <span className="text-sm text-warmgrey">
                    {pendingBookings.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {pendingBookings.length === 0 && (
                    <p className="rounded-xl border border-dashed border-rosegold-200 p-4 text-sm text-warmgrey">
                      No pending bookings.
                    </p>
                  )}
                  {pendingBookings.map((booking) => {
                    const isExpanded = expandedBookingId === booking._id;
                    return (
                      <div
                        key={booking._id}
                        className="rounded-xl border border-rosegold-100 bg-white/80 p-4"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBookingId(
                              isExpanded ? null : booking._id,
                            )
                          }
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium text-ink">
                                {booking.customerName}
                              </p>
                              <p className="text-sm text-warmgrey">
                                {booking.service?.name?.en}
                              </p>
                            </div>
                            <span className="rounded-full bg-rosegold-50 px-3 py-1 text-[11px] uppercase tracking-wide text-warmgrey">
                              {getBookingLabel(booking.status)}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-warmgrey">
                            {booking.slot?.date?.split("T")[0]} •{" "}
                            {booking.slot?.startTime}
                          </p>
                        </button>

                        {isExpanded && (
                          <div className="mt-4 space-y-3 rounded-2xl border border-rosegold-200 bg-rosegold-50/80 p-4">
                            <div className="flex flex-col sm:flex-row gap-6 text-sm text-warmgrey">
                              <div className="flex-1 min-w-0 space-y-1">
                                <p className="font-semibold text-ink uppercase tracking-wider text-[11px]">Contact Details</p>
                                <p className="break-all text-xs text-warmgrey">{booking.customerEmail}</p>
                                <p className="text-xs text-warmgrey font-medium">{booking.customerPhone}</p>
                              </div>
                              <div className="flex-1 min-w-0 space-y-1">
                                <p className="font-semibold text-ink uppercase tracking-wider text-[11px]">
                                  Appointment Details
                                </p>
                                <p className="text-xs text-warmgrey font-medium">{booking.service?.name?.en || booking.service?.name?.it || "Beauty Treatment"}</p>
                                <p className="text-xs text-warmgrey">
                                  {booking.slot?.date?.split("T")[0]} at{" "}
                                  {booking.slot?.startTime}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => setViewReceiptBooking(booking)}
                                className="rounded-full border border-rosegold-200 bg-white px-3 py-1.5 text-sm font-medium text-ink transition hover:border-wine hover:text-wine flex items-center gap-1.5 shadow-xs"
                              >
                                <FileText size={14} /> View Receipt
                              </button>
                              {booking.customerPhone && (
                                <a
                                  href={`https://wa.me/${booking.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                    `Hi ${booking.customerName}, this is a friendly reminder for your ${booking.service?.name?.en || 'beauty'} appointment at Sister Beauty on ${booking.slot?.date?.split("T")[0]} at ${booking.slot?.startTime}.`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700 shadow-xs"
                                >
                                  WhatsApp Reminder
                                </a>
                              )}
                              <button
                                onClick={() =>
                                  handleUpdateBookingStatus(
                                    booking._id,
                                    "completed",
                                  )
                                }
                                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700 transition hover:bg-emerald-100"
                              >
                                <span className="flex items-center gap-1.5">
                                  <CheckCircle2 size={14} /> Mark completed
                                </span>
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateBookingStatus(
                                    booking._id,
                                    "no-show",
                                  )
                                }
                                className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-700 transition hover:bg-amber-100"
                              >
                                <span className="flex items-center gap-1.5">
                                  <AlertCircle size={14} /> Mark as missed
                                </span>
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateBookingStatus(
                                    booking._id,
                                    "cancelled",
                                  )
                                }
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm text-rose-700 transition hover:bg-rose-100"
                              >
                                <span className="flex items-center gap-1.5">
                                  <Trash2 size={14} /> Cancel Booking
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-warmgrey">
                    Completed
                  </h3>
                  <span className="text-sm text-warmgrey">
                    {completedBookings.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {completedBookings.length === 0 && (
                    <p className="rounded-xl border border-dashed border-rosegold-200 p-4 text-sm text-warmgrey">
                      No completed or missed bookings yet.
                    </p>
                  )}
                  {completedBookings.map((booking) => {
                    const isExpanded = expandedBookingId === booking._id;
                    return (
                      <div
                        key={booking._id}
                        className="rounded-xl border border-rosegold-100 bg-white/80 p-4"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBookingId(
                              isExpanded ? null : booking._id,
                            )
                          }
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium text-ink">
                                {booking.customerName}
                              </p>
                              <p className="text-sm text-warmgrey">
                                {booking.service?.name?.en}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-wide ${booking.status === "no-show" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}
                            >
                              {getBookingLabel(booking.status)}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-warmgrey">
                            {booking.slot?.date?.split("T")[0]} •{" "}
                            {booking.slot?.startTime}
                          </p>
                        </button>

                        {isExpanded && (
                          <div className="mt-4 space-y-3 rounded-2xl border border-rosegold-200 bg-rosegold-50/80 p-4">
                            <div className="grid gap-2 text-sm text-warmgrey sm:grid-cols-2">
                              <div>
                                <p className="font-medium text-ink">Contact</p>
                                <p>{booking.customerEmail}</p>
                                <p>{booking.customerPhone}</p>
                              </div>
                              <div>
                                <p className="font-medium text-ink">
                                  Appointment
                                </p>
                                <p>{booking.service?.name?.en}</p>
                                <p>
                                  {booking.slot?.date?.split("T")[0]} at{" "}
                                  {booking.slot?.startTime}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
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
                  icon: Sparkles,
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
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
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

              {/* Grouped Settings Sub-Navigation Tabs */}
              <div className="mt-6 flex flex-wrap gap-2 border-b border-rosegold-100 pb-4">
                {[
                  { id: "security", label: "Security & Password", icon: Shield },
                  { id: "audit", label: "Security Audit Logs", icon: ClipboardList },
                  { id: "studio", label: "Studio Info", icon: Store },
                  { id: "preferences", label: "Preferences", icon: Globe },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = settingsTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setSettingsTab(tab.id);
                        if (tab.id === "audit") fetchAuditLogs();
                      }}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-wine text-white shadow-sm"
                          : "bg-white/80 text-warmgrey hover:bg-rosegold-50 hover:text-ink border border-rosegold-100"
                      }`}
                    >
                      <Icon size={16} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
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
                    <div className="flex flex-col items-stretch gap-3 border-b border-rosegold-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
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

                    <p className="text-xs text-warmgrey leading-relaxed">
                      Pair your device with any standard <strong>Authenticator App</strong> (Google Authenticator, Authy, 1Password, Bitwarden, etc.). Your 2FA secret key is private and allows you to reset your password if you ever forget it.
                    </p>

                    {show2FAQR && twoFactorData && (
                      <div className="flex w-full min-w-0 animate-in flex-col items-stretch gap-5 overflow-hidden rounded-2xl border border-rosegold-200 bg-rosegold-50/50 p-4 fade-in duration-200 sm:flex-row sm:items-start sm:gap-6 sm:p-5">
                        <div className="mx-auto w-full max-w-44 shrink-0 rounded-xl border border-rosegold-200 bg-white p-2.5 shadow-xs sm:mx-0 sm:w-auto">
                          <img src={twoFactorData.qrCodeDataUrl} alt="2FA Authenticator QR Code" className="aspect-square h-auto w-full object-contain sm:h-36 sm:w-36" />
                        </div>
                        <div className="min-w-0 w-full space-y-2 text-center sm:text-left">
                          <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                            ✓ Ready to Scan
                          </span>
                          <h4 className="break-words text-sm font-bold leading-snug text-ink">Scan QR Code into your Authenticator App</h4>
                          <p className="mx-auto max-w-sm break-words text-xs leading-relaxed text-warmgrey sm:mx-0">
                            Scan this QR code with your Authenticator App. If you cannot scan it, type the manual setup key below into your app.
                          </p>
                          <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2 pt-1">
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
                            <div className="flex w-full flex-col gap-2 pt-2 sm:flex-row">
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
                <div className="mt-6 rounded-xl border border-rosegold-100 bg-white/90 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-rosegold-100 pb-3">
                    <div className="flex items-center gap-2">
                      <ClipboardList size={18} className="text-wine" />
                      <h3 className="font-display text-lg text-ink">Security Audit Logs</h3>
                    </div>
                    <button
                      type="button"
                      onClick={fetchAuditLogs}
                      className="rounded-full bg-rosegold-50 border border-rosegold-200 px-3.5 py-1.5 text-xs font-semibold text-wine hover:bg-wine hover:text-white transition"
                    >
                      {loadingAudit ? "Refreshing..." : "Refresh Audit Logs"}
                    </button>
                  </div>

                  <p className="text-xs text-warmgrey">
                    Chronological audit record of administrative activity, logins, 2FA verifications, password resets, and studio data changes.
                  </p>

                  {loadingAudit ? (
                    <div className="py-8 text-center text-xs text-warmgrey">Loading security audit logs...</div>
                  ) : auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-warmgrey">No audit logs recorded yet.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-rosegold-100 bg-rosegold-50/50 text-[11px] uppercase tracking-wider text-warmgrey font-semibold">
                            <th className="py-3 px-4">Timestamp</th>
                            <th className="py-3 px-4">Admin</th>
                            <th className="py-3 px-4">Action</th>
                            <th className="py-3 px-4">Details</th>
                            <th className="py-3 px-4">IP Address</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rosegold-100/60">
                          {auditLogs.map((log) => (
                            <tr key={log._id} className="hover:bg-rosegold-50/30 transition">
                              <td className="py-3 px-4 font-mono text-[11px] text-warmgrey whitespace-nowrap">
                                {new Date(log.createdAt).toLocaleString()}
                              </td>
                              <td className="py-3 px-4 font-bold text-ink whitespace-nowrap">
                                {log.adminUsername}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  log.action.includes("FAILED")
                                    ? "bg-rose-100 text-rose-800"
                                    : log.action.includes("SUCCESS") || log.action.includes("VERIFIED")
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-rosegold-100 text-wine"
                                }`}>
                                  {log.action}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-warmgrey max-w-xs truncate">
                                {log.details || "-"}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-warmgrey whitespace-nowrap">
                                {log.ipAddress}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Group 3: Studio Profile Info */}
              {settingsTab === "studio" && (
                <div className="mt-6 rounded-xl border border-rosegold-100 bg-white/90 p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-rosegold-100 pb-3 mb-2">
                    <Store size={18} className="text-wine" />
                    <h3 className="font-display text-lg text-ink">
                      Studio Profile Details
                    </h3>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Studio Name</label>
                      <input
                        type="text"
                        value={siteConfig.brandName}
                        disabled
                        className={inputClass + " bg-rosegold-50/50 text-warmgrey cursor-not-allowed"}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Booking Contact Email</label>
                      <input
                        type="text"
                        value={siteConfig.email}
                        disabled
                        className={inputClass + " bg-rosegold-50/50 text-warmgrey cursor-not-allowed"}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Group 3: System Preferences */}
              {settingsTab === "preferences" && (
                <div className="mt-6 rounded-xl border border-rosegold-100 bg-white/90 p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-rosegold-100 pb-3 mb-2">
                    <Globe size={18} className="text-wine" />
                    <h3 className="font-display text-lg text-ink">
                      System Preferences
                    </h3>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Supported Languages</label>
                      <p className="text-sm font-medium text-ink mt-2">
                        English (EN) & Italian (IT)
                      </p>
                    </div>
                    <div>
                      <label className={labelClass}>Studio Currency</label>
                      <p className="text-sm font-medium text-ink mt-2">
                        EUR (€)
                      </p>
                    </div>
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
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-wine/10 p-2.5 text-wine">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Access Control</p>
                    <h2 className="mt-1 font-display text-xl text-ink">
                      Root User Admin Management
                    </h2>
                    <p className="text-xs text-warmgrey mt-0.5">
                      Create and manage team admin accounts
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Root Super Admin Access
                </span>
              </div>

              <form onSubmit={handleCreateAdmin} className="mt-6 max-w-lg space-y-4">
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
                  className="rounded-full bg-wine px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-ink shadow-sm"
                >
                  Create Admin Account
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-7 shadow-sm backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">Access Control</p>
              <h2 className="mt-1 font-display text-xl text-ink">Active Admin Accounts</h2>
              <div className="mt-4 space-y-3">
                {adminList.map((adm) => (
                  <div
                    key={adm._id || adm.username}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rosegold-100 bg-white/80 p-4"
                  >
                    <div>
                      <p className="font-medium text-ink flex items-center gap-2">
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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetAdmin(adm);
                            setResetAdminPass("");
                            setResetAdminMsg("");
                          }}
                          className="rounded-full border border-rosegold-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-wine transition hover:bg-wine hover:text-white shadow-xs"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAdminTarget(adm)}
                          className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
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
                    className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-rosegold-200 bg-white p-5 shadow-2xl space-y-4 sm:max-h-[calc(100dvh-2rem)] sm:p-6"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="flex items-center justify-between border-b border-rosegold-100 pb-3">
                      <h3 className="min-w-0 pr-3 font-display text-lg font-medium leading-snug text-ink">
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
                <Sparkles size={13} /> Studio Management Portal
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
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col justify-between border-r border-rosegold-200 bg-white/95 p-6 shadow-xl backdrop-blur transition duration-300 md:sticky md:top-6 md:z-10 md:h-[calc(100vh-3rem)] md:w-56 lg:w-64 md:shrink-0 md:self-start md:translate-x-0 md:rounded-2xl md:border md:border-rosegold-200 md:bg-white/80 md:shadow-sm md:backdrop-blur ${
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
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                      isActive
                        ? "bg-wine text-white shadow-sm"
                        : "text-warmgrey hover:bg-rosegold-50 hover:text-ink"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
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
