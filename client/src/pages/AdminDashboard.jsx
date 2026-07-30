import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full max-w-full min-w-0 rounded-xl border border-rosegold-200 bg-white/80 px-4 py-3 text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20 min-h-[48px] box-border appearance-none";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [expandedBookingId, setExpandedBookingId] = useState(null);

  const [slotDate, setSlotDate] = useState(null);
  const [newSlot, setNewSlot] = useState({ startTime: "", endTime: "" });
  const [slotStatus, setSlotStatus] = useState("");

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

  useEffect(() => {
    loadBookings();
    loadServices();
    loadSlots();
    loadAnalytics();
  }, []);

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
        date: slotDate.toISOString().split("T")[0],
      });
      setSlotStatus("Slot added.");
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
          ? editingSlotDate.toISOString().split("T")[0]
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
    { label: "Open Slots", value: slots.length, icon: CalendarDays },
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
  const topServices = (analyticsData?.byService || []).slice(0, 4);
  const maxServiceCount = Math.max(...topServices.map((item) => item.count), 1);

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
            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <h2 className="font-display text-xl text-ink">Add New Service</h2>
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
                  <label className={labelClass}>Price ($)</label>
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

            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-ink">
                  Manage Services
                </h2>
                <span className="text-sm text-warmgrey">
                  {services.length} active
                </span>
              </div>
              {confirmServiceAction && (
                <div className="mt-4 rounded-xl border border-rosegold-200 bg-rosegold-50 p-4">
                  <p className="text-sm text-ink">
                    {confirmServiceAction.type === "save"
                      ? `Save changes to this service?`
                      : `Delete “${confirmServiceAction.service.name?.en}”?`}
                  </p>
                  <div className="mt-3 flex gap-3">
                    <button
                      onClick={handleServiceConfirmation}
                      className="rounded-full bg-wine px-4 py-2 text-sm font-medium text-white"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={cancelServiceConfirmation}
                      className="rounded-full border border-rosegold-200 px-4 py-2 text-sm text-warmgrey"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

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
                          ${service.price} • {service.durationMinutes} min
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
                          <label className={labelClass}>Price</label>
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
            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <h2 className="font-display text-xl text-ink">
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

            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-ink">Manage Slots</h2>
                <span className="text-sm text-warmgrey">
                  {slots.length} available
                </span>
              </div>
              {confirmSlotAction && (
                <div className="mt-4 rounded-xl border border-rosegold-200 bg-rosegold-50 p-4">
                  <p className="text-sm text-ink">
                    {confirmSlotAction.type === "save"
                      ? "Save changes to this slot?"
                      : `Delete this slot on ${confirmSlotAction.slot.date?.split("T")[0]}?`}
                  </p>
                  <div className="mt-3 flex gap-3">
                    <button
                      onClick={handleSlotConfirmation}
                      className="rounded-full bg-wine px-4 py-2 text-sm font-medium text-white"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={cancelSlotConfirmation}
                      className="rounded-full border border-rosegold-200 px-4 py-2 text-sm text-warmgrey"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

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
            className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-ink">Bookings</h2>
              <span className="text-sm text-warmgrey">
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
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() =>
                                  handleUpdateBookingStatus(
                                    booking._id,
                                    "completed",
                                  )
                                }
                                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700"
                              >
                                <span className="flex items-center gap-2">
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
                                className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-700"
                              >
                                <span className="flex items-center gap-2">
                                  <AlertCircle size={14} /> Mark as missed
                                  appointment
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
            className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-warmgrey">
                  Performance overview
                </p>
                <h2 className="font-display text-xl text-ink">Analytics</h2>
              </div>
              <div className="rounded-full bg-wine/10 px-3 py-1.5 text-sm font-medium text-wine">
                {analyticsData?.totalBookings ?? bookings.length} bookings total
              </div>
            </div>

            <div className="mt-6 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-2xl border border-rosegold-200 bg-gradient-to-br from-white via-rosegold-50 to-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Booking trend
                    </p>
                    <p className="text-sm text-warmgrey">
                      Monthly momentum at a glance
                    </p>
                  </div>
                </div>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={monthlyTrend}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="analyticsGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#8a3b4f"
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="100%"
                            stopColor="#8a3b4f"
                            stopOpacity={0.04}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="#efe2d5"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#8b6f61", fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#8b6f61", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ stroke: "#d7b79f", strokeDasharray: "4 4" }}
                        contentStyle={{
                          borderRadius: 12,
                          borderColor: "#efe2d5",
                          boxShadow: "0 10px 30px rgba(81,49,37,0.08)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="bookings"
                        stroke="#8a3b4f"
                        strokeWidth={2.8}
                        fill="url(#analyticsGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm">
                  <p className="text-sm font-semibold text-ink">Top services</p>
                  <p className="mt-1 text-sm text-warmgrey">
                    Best-performing offerings
                  </p>
                  <div className="mt-4 space-y-3">
                    {topServices.length === 0 && (
                      <p className="text-sm text-warmgrey">
                        No service data yet.
                      </p>
                    )}
                    {topServices.map((service) => (
                      <div key={service.name}>
                        <div className="flex items-center justify-between text-sm text-ink">
                          <span>{service.name}</span>
                          <span className="font-medium text-wine">
                            {service.count}
                          </span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-rosegold-50">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-wine to-amber-500"
                            style={{
                              width: `${Math.max(18, (service.count / maxServiceCount) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/70 p-4 shadow-sm">
                  <p className="text-sm font-semibold text-ink">Studio pulse</p>
                  <p className="mt-2 text-sm text-warmgrey">
                    Keep an eye on demand and adjust your availability for the
                    busiest periods.
                  </p>
                </div>
              </div>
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
            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.3em] text-warmgrey">
                Welcome back
              </p>
              <h2 className="mt-2 font-display text-2xl text-ink">
                Your studio control center
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-warmgrey">
                Manage services, add new availability, review appointments, and
                keep everything aligned with your public website.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {primaryStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-rosegold-200 bg-white/70 p-5 shadow-sm backdrop-blur"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-warmgrey">{stat.label}</p>
                      <Icon size={16} className="text-wine" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-ink">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-ink">
                  Recent Bookings
                </h2>
                <button
                  onClick={() => setActiveSection("bookings")}
                  className="text-sm font-medium text-wine underline underline-offset-4"
                >
                  View all
                </button>
              </div>
              <div className="mt-5 space-y-3">
                {bookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking._id}
                    className="rounded-xl border border-rosegold-100 p-4"
                  >
                    <p className="font-medium text-ink">
                      {booking.customerName}
                    </p>
                    <p className="text-sm text-warmgrey">
                      {booking.service?.name?.en}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <section className="min-h-screen bg-rosegold-50/60 px-4 py-6 sm:px-6 md:px-6 lg:px-8 xl:px-10">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 md:flex-row md:items-start">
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
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-warmgrey transition hover:bg-rosegold-50 hover:text-wine md:hidden"
            >
              Log out
            </button>
            <p className="hidden text-xs text-warmgrey md:block">
              © Sister Beauty Studio
            </p>
          </div>
        </aside>

        <div className="flex-1 w-full min-w-0 max-w-full">
          <div className="flex items-center justify-between rounded-2xl border border-rosegold-200 bg-white/80 px-5 py-4 shadow-sm backdrop-blur md:px-6">
            <div className="flex items-center gap-3">
              <button
                className="rounded-full border border-rosegold-200 p-2 text-warmgrey md:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-warmgrey">
                  Studio control
                </p>
                <h1 className="font-display text-2xl text-ink">
                  Admin Dashboard
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={logout}
                className="rounded-full border border-rosegold-200 px-4 py-2 text-sm text-warmgrey transition hover:border-wine hover:text-wine"
              >
                Log out
              </button>
            </div>
          </div>

          <div className="mt-6">{renderSection()}</div>
        </div>
      </div>
    </section>
  );
}
