import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);

  const [newSlot, setNewSlot] = useState({ date: "", startTime: "", endTime: "" });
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

  const loadBookings = () => {
    api.get("/bookings").then((res) => setBookings(res.data)).catch(() => setBookings([]));
  };

  const loadServices = () => {
    api.get("/services").then((res) => setServices(res.data)).catch(() => setServices([]));
  };

  useEffect(() => {
    loadBookings();
    loadServices();
  }, []);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotStatus("");
    try {
      await api.post("/slots", newSlot);
      setSlotStatus("Slot added.");
      setNewSlot({ date: "", startTime: "", endTime: "" });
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
        description: { en: newService.descriptionEn, it: newService.descriptionIt },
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
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|it`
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

  return (
    <section className="mx-auto max-w-4xl px-6 py-20">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-stone-900">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link to="/admin/analytics" className="text-sm text-stone-600 underline">
            View Analytics
          </Link>
          <button onClick={logout} className="text-sm text-stone-600 underline">
            Log out
          </button>
        </div>
      </div>

      {/* Add service form */}
      <div className="mt-10">
        <h2 className="text-lg font-medium text-stone-900">Add New Service</h2>
        <form onSubmit={handleAddService} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm text-stone-700">Name (English)</label>
            <input
              type="text"
              value={newService.nameEn}
              onChange={(e) => setNewService({ ...newService, nameEn: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">Description (English)</label>
            <input
              type="text"
              value={newService.descriptionEn}
              onChange={(e) => setNewService({ ...newService, descriptionEn: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleAutoTranslate}
              disabled={translating}
              className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:border-stone-900 disabled:opacity-50"
            >
              {translating ? "Translating..." : "Auto-translate to Italian"}
            </button>
          </div>

          <div>
            <label className="block text-sm text-stone-700">Name (Italian)</label>
            <input
              type="text"
              value={newService.nameIt}
              onChange={(e) => setNewService({ ...newService, nameIt: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">Description (Italian)</label>
            <input
              type="text"
              value={newService.descriptionIt}
              onChange={(e) => setNewService({ ...newService, descriptionIt: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">Price ($)</label>
            <input
              type="number"
              min="0"
              value={newService.price}
              onChange={(e) => setNewService({ ...newService, price: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">Duration (minutes)</label>
            <input
              type="number"
              min="0"
              value={newService.durationMinutes}
              onChange={(e) => setNewService({ ...newService, durationMinutes: e.target.value })}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-md bg-stone-900 px-4 py-2 text-white text-sm">
              Add Service
            </button>
          </div>
        </form>
        {serviceStatus && <p className="mt-2 text-sm text-stone-600">{serviceStatus}</p>}

        {/* Current services list */}
        <div className="mt-6 space-y-2">
          {services.map((s) => (
            <div key={s._id} className="rounded-md border border-stone-200 p-3 text-sm">
              <span className="font-medium text-stone-900">{s.name.en}</span>{" "}
              <span className="text-stone-500">— ${s.price}, {s.durationMinutes} min</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add slot form */}
      <div className="mt-14">
        <h2 className="text-lg font-medium text-stone-900">Add Available Slot</h2>
        <form onSubmit={handleAddSlot} className="mt-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-sm text-stone-700">Date</label>
            <input
              type="date"
              value={newSlot.date}
              onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
              className="mt-1 rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">Start</label>
            <input
              type="time"
              value={newSlot.startTime}
              onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              className="mt-1 rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-stone-700">End</label>
            <input
              type="time"
              value={newSlot.endTime}
              onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              className="mt-1 rounded-md border border-stone-300 px-3 py-2"
              required
            />
          </div>
          <button type="submit" className="rounded-md bg-stone-900 px-4 py-2 text-white text-sm">
            Add Slot
          </button>
        </form>
        {slotStatus && <p className="mt-2 text-sm text-stone-600">{slotStatus}</p>}
      </div>

      {/* Bookings list */}
      <div className="mt-14">
        <h2 className="text-lg font-medium text-stone-900">Bookings</h2>
        <div className="mt-4 space-y-3">
          {bookings.length === 0 && <p className="text-stone-500 text-sm">No bookings yet.</p>}
          {bookings.map((b) => (
            <div key={b._id} className="rounded-md border border-stone-200 p-4">
              <p className="font-medium text-stone-900">{b.customerName}</p>
              <p className="text-sm text-stone-600">{b.customerEmail} — {b.customerPhone}</p>
              <p className="text-sm text-stone-600 mt-1">
                {b.service?.name?.en} on {b.slot?.date?.split("T")[0]} at {b.slot?.startTime}
              </p>
              <p className="text-xs text-stone-500 mt-1">Status: {b.status}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}