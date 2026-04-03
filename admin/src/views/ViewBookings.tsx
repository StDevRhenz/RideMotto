import { useEffect, useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isBefore,
  isAfter,
  isWithinInterval,
  parseISO,
  isToday,
} from "date-fns";
import { getAllAppointments } from "@/services/appointmentService";
import {
  getUnavailableDates,
  createUnavailableDate,
  updateUnavailableDate,
  deleteUnavailableDate,
} from "@/services/appointmentService";
import type { Appointment, BookingTableRow } from "@/types/appointment.type";
import type { StoreUnavailableDate } from "@/types/appointment.type";

const formatDateLabel = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMM d, yyyy") : "Invalid date";
};

const formatDateLabelLong = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMMM d, yyyy") : "Invalid date";
};

const safeParseISO = (dateString?: string | null): Date | null => {
  if (typeof dateString !== "string" || !dateString.trim()) {
    return null;
  }

  const parsedDate = parseISO(dateString);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const formatEntryDateLabel = (entry: StoreUnavailableDate): string => {
  if (entry.start_date === entry.end_date) {
    return formatDateLabel(entry.start_date);
  }
  return `${formatDateLabel(entry.start_date)} – ${formatDateLabel(entry.end_date)}`;
};

const BOOKING_PER_PAGE = 6;
const UD_PER_PAGE = 5;

const ViewBooking: React.FC = () => {

  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [bookings, setBookings] = useState<BookingTableRow[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectionStart, setSelectionStart] = useState<Date | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [reason, setReason] = useState("");
  const [selectionMode, setSelectionMode] = useState<"range" | "dates">("dates");
  const [unavailableDates, setUnavailableDates] = useState<StoreUnavailableDate[]>([]);
  const [unavailableLoading, setUnavailableLoading] = useState(false);
  const [unavailableError, setUnavailableError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Pagination for bookings table
  const [bookingPage, setBookingPage] = useState(0);

  // Pagination for upcoming unavailable dates table
  const [udPage, setUdPage] = useState(0);

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"save" | "delete" | "update" | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");

  // Unavailable day info modal
  const [unavailableInfoModal, setUnavailableInfoModal] = useState<StoreUnavailableDate | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // Edit mode inside info modal
  const [editingEntry, setEditingEntry] = useState<StoreUnavailableDate | null>(null);
  const [editReason, setEditReason] = useState("");

  const loadUnavailableDates = async (): Promise<void> => {
    setUnavailableLoading(true);
    setUnavailableError(null);
    try {
      const data = await getUnavailableDates();
      const normalizedDates = Array.isArray(data)
        ? data.filter((entry): entry is StoreUnavailableDate => {
            return (
              typeof entry?.id === "number" &&
              typeof entry?.created_at === "string" &&
              safeParseISO(entry.start_date) !== null &&
              safeParseISO(entry.end_date) !== null
            );
          })
        : [];

      if (Array.isArray(data) && normalizedDates.length !== data.length) {
        console.warn("Some unavailable date entries were ignored because they had invalid dates.");
      }

      setUnavailableDates(normalizedDates);
    } catch (error) {
      console.error("Failed to fetch unavailable dates:", error);
      setUnavailableError("Failed to load unavailable dates.");
    } finally {
      setUnavailableLoading(false);
    }
  };

  useEffect(() => {
    const fetchBookings = async (): Promise<void> => {
      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const response = await getAllAppointments();
        const appointments: Appointment[] = Array.isArray(response?.appointment)
          ? response.appointment
          : [];

        const mappedBookings: BookingTableRow[] = appointments.map((appointment) => {
          const serviceNames = (appointment.services ?? [])
            .map((service) => service.service_name)
            .filter(Boolean)
            .join(", ");

          let computedTotal = 0;
          if (typeof appointment.total_price === "number") {
            computedTotal = appointment.total_price;
          } else if (typeof appointment.service_price === "number") {
            computedTotal = appointment.service_price;
          } else {
            computedTotal = (appointment.services ?? []).reduce(
              (sum, service) => sum + Number(service.price || 0),
              0
            );
          }

          const customerFirstName = appointment.customer_firstname ?? "";
          const customerLastName  = appointment.customer_lastname  ?? "";
          const customerFullName  = `${customerFirstName} ${customerLastName}`.trim() || "Unknown Customer";

          const mechanicFirstName = appointment.mechanic_firstname ?? "";
          const mechanicLastName  = appointment.mechanic_lastname  ?? "";
          const mechanicFullName  = `${mechanicFirstName} ${mechanicLastName}`.trim() || "Unassigned";

          return {
            id:       appointment.appointment_id,
            customer: customerFullName,
            service:  serviceNames || "No service",
            mechanic: mechanicFullName,
            date:     appointment.schedule_date || appointment.created_at || new Date().toISOString(),
            amount:   computedTotal,
            status:   appointment.status || "Pending",
          };
        });

        setBookings(mappedBookings);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
        setBookingsError("Failed to load bookings.");
      } finally {
        setBookingsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  useEffect(() => {
    void loadUnavailableDates();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const query = searchText.trim().toLowerCase();
    if (!query) return true;
    return (
      booking.customer.toLowerCase().includes(query) ||
      booking.mechanic.toLowerCase().includes(query) ||
      booking.service.toLowerCase().includes(query)
    );
  });

  const bookingTotalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKING_PER_PAGE));
  const bookingSafePage = Math.min(bookingPage, bookingTotalPages - 1);
  const pagedBookings = filteredBookings.slice(
    bookingSafePage * BOOKING_PER_PAGE,
    bookingSafePage * BOOKING_PER_PAGE + BOOKING_PER_PAGE
  );

  const goToPrevMonth = (): void => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = (): void => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDayClick = (day: Date): void => {
    const todayAtMidnight = new Date();
    todayAtMidnight.setHours(0, 0, 0, 0);
    if (isBefore(day, todayAtMidnight)) return;

    const matchedEntry = unavailableDates.find((entry) => {
      const rangeStart = safeParseISO(entry.start_date);
      const rangeEnd   = safeParseISO(entry.end_date);
      if (!rangeStart || !rangeEnd) return false;
      return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
    });
    if (matchedEntry) {
      setUnavailableInfoModal(matchedEntry);
      setEditingEntry(null);
      return;
    }

    if (selectionMode === "dates") {
      const alreadySelected = selectedDates.some((d) => isSameDay(d, day));
      if (alreadySelected) {
        setSelectedDates(selectedDates.filter((d) => !isSameDay(d, day)));
      } else {
        setSelectedDates([...selectedDates, day]);
      }
      return;
    }

    if (!selectionStart || (selectionStart && selectionEnd)) {
      setSelectionStart(day);
      setSelectionEnd(null);
      return;
    }

    if (isBefore(day, selectionStart)) {
      setSelectionEnd(selectionStart);
      setSelectionStart(day);
    } else {
      setSelectionEnd(day);
    }
  };

  const clearSelection = (): void => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setSelectedDates([]);
    setReason("");
  };

  const askConfirmSave = (): void => {
    if (selectionMode === "dates" && selectedDates.length === 0) {
      alert("Please click on some dates on the calendar first.");
      return;
    }
    if (selectionMode === "range" && !selectionStart) {
      alert("Please select at least a start date on the calendar.");
      return;
    }

    let message = "";
    if (selectionMode === "dates") {
      message = `Mark ${selectedDates.length} date(s) as unavailable?`;
      if (reason.trim()) message += `\n\nReason: "${reason.trim()}"`;
    } else {
      const finalEnd   = selectionEnd ?? selectionStart!;
      const startLabel = format(selectionStart!, "MMM d, yyyy");
      const endLabel   = format(finalEnd, "MMM d, yyyy");
      message = isSameDay(selectionStart!, finalEnd)
        ? `Mark ${startLabel} as unavailable?`
        : `Mark ${startLabel} – ${endLabel} as unavailable?`;
      if (reason.trim()) message += `\n\nReason: "${reason.trim()}"`;
    }
    setConfirmMessage(message);
    setConfirmAction("save");
    setShowConfirmModal(true);
  };

  const askConfirmDeleteFromModal = (entry: StoreUnavailableDate): void => {
    const dateLabel = formatEntryDateLabel(entry);
    setConfirmMessage(`Remove "${dateLabel}" from unavailable dates?`);
    setConfirmAction("delete");
    setDeleteTargetId(entry.id);
    setShowConfirmModal(true);
  };

  const askConfirmUpdate = (): void => {
    if (!editingEntry) return;
    setConfirmMessage(`Update reason for this entry?`);
    setConfirmAction("update");
    setShowConfirmModal(true);
  };

  const handleConfirmYes = async (): Promise<void> => {
    setShowConfirmModal(false);
    if (confirmAction === "save") {
      await doSaveUnavailable();
    } else if (confirmAction === "delete") {
      await doDeleteFromModal();
    } else if (confirmAction === "update") {
      await doUpdateFromModal();
    }
    setConfirmAction(null);
  };

  const handleConfirmNo = (): void => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setDeleteTargetId(null);
  };

  const doSaveUnavailable = async (): Promise<void> => {
    setSaving(true);
    try {
      if (selectionMode === "dates") {
        const sortedDates = selectedDates.slice().sort((a, b) => a.getTime() - b.getTime());
        for (const date of sortedDates) {
          const dateString = format(date, "yyyy-MM-dd");
          await createUnavailableDate(dateString, dateString, reason.trim());
        }
        await loadUnavailableDates();
        clearSelection();
        return;
      }

      const finalEndDate = selectionEnd ?? selectionStart!;
      await createUnavailableDate(
        format(selectionStart!, "yyyy-MM-dd"),
        format(finalEndDate, "yyyy-MM-dd"),
        reason.trim()
      );
      await loadUnavailableDates();
      clearSelection();
    } catch (error) {
      console.error("Failed to save unavailable date:", error);
      alert("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const doDeleteFromModal = async (): Promise<void> => {
    const targetId = deleteTargetId;
    if (targetId === null) return;
    try {
      await deleteUnavailableDate(targetId);
      await loadUnavailableDates();
      setUnavailableInfoModal(null);
      setEditingEntry(null);
      setDeleteTargetId(null);
    } catch (error) {
      console.error("Failed to delete unavailable date:", error);
      alert("Failed to remove. Please try again.");
    }
  };

  const doUpdateFromModal = async (): Promise<void> => {
    if (!editingEntry) return;
    try {
      const normalizedStart = safeParseISO(editingEntry.start_date);
      const normalizedEnd   = safeParseISO(editingEntry.end_date);
      if (!normalizedStart || !normalizedEnd) {
        alert("This unavailable date has invalid start or end date.");
        return;
      }

      await updateUnavailableDate(
        editingEntry.id,
        format(normalizedStart, "yyyy-MM-dd"),
        format(normalizedEnd, "yyyy-MM-dd"),
        editReason.trim()
      );
      await loadUnavailableDates();
      setUnavailableInfoModal(null);
      setEditingEntry(null);
    } catch (error) {
      console.error("Failed to update unavailable date:", error);
      alert("Failed to update. Please try again.");
    }
  };

  const isUnavailableDay = (day: Date): boolean => {
    return unavailableDates.some((entry) => {
      const rangeStart = safeParseISO(entry.start_date);
      const rangeEnd   = safeParseISO(entry.end_date);
      if (!rangeStart || !rangeEnd) return false;
      return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
    });
  };

  const isInSelectionRange = (day: Date): boolean => {
    if (!selectionStart || !selectionEnd) return false;
    const rangeStart = isBefore(selectionStart, selectionEnd) ? selectionStart : selectionEnd;
    const rangeEnd   = isAfter(selectionEnd, selectionStart)  ? selectionEnd   : selectionStart;
    return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
  };

  const monthStart     = startOfMonth(currentMonth);
  const monthEnd       = endOfMonth(currentMonth);
  const daysInMonth    = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmpties = monthStart.getDay();
  const currentMonthUnavailableCount = unavailableDates.filter((entry) => {
    const rangeStart = safeParseISO(entry.start_date);
    const rangeEnd = safeParseISO(entry.end_date);
    if (!rangeStart || !rangeEnd) return false;
    return !(isBefore(rangeEnd, monthStart) || isAfter(rangeStart, monthEnd));
  }).length;
  const upcomingUnavailableCount = unavailableDates.filter((entry) => {
    const todayMid = new Date();
    todayMid.setHours(0, 0, 0, 0);
    const rangeEnd = safeParseISO(entry.end_date);
    if (!rangeEnd) return false;
    return !isBefore(rangeEnd, todayMid);
  }).length;

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", color: "#0f172a" }}>

      {/* ── Confirm Modal ── */}
      {showConfirmModal && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9999,
        }}>
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            padding: "28px 32px", maxWidth: "400px", width: "90%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "50%",
              background: confirmAction === "delete" ? "#fee2e2" : "#eef1fb",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px", marginBottom: "16px",
            }}>
              {confirmAction === "delete" ? "🗑️" : confirmAction === "update" ? "✏️" : "📅"}
            </div>
            <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "8px", color: "#0f172a" }}>
              Are you sure?
            </div>
            <div style={{
              fontSize: "13px", color: "#475569", lineHeight: 1.6,
              marginBottom: "24px", whiteSpace: "pre-line",
            }}>
              {confirmMessage}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={handleConfirmYes} style={{
                flex: 1,
                background: confirmAction === "delete" ? "#ef4444" : "#2F398A",
                color: "#ffffff", border: "none", borderRadius: "8px",
                padding: "10px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
              }}>
                {confirmAction === "delete" ? "Yes, Remove" : confirmAction === "update" ? "Yes, Update" : "Yes, Save"}
              </button>
              <button onClick={handleConfirmNo} style={{
                flex: 1, background: "#f1f5f9", color: "#374151",
                border: "none", borderRadius: "8px", padding: "10px 0",
                fontWeight: 700, fontSize: "13px", cursor: "pointer",
              }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Unavailable Day Info Modal ── */}
      {unavailableInfoModal && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9998,
        }}>
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            padding: "28px 32px", maxWidth: "420px", width: "90%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <div style={{
                width: "40px", height: "40px", borderRadius: "50%",
                background: "#fee2e2", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "20px", flexShrink: 0,
              }}>
                🚫
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>
                  Unavailable Date
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8" }}>Entry #{unavailableInfoModal.id}</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
              {[
                { label: "Start Date", value: formatDateLabelLong(unavailableInfoModal.start_date) },
                { label: "End Date",   value: formatDateLabelLong(unavailableInfoModal.end_date) },
                { label: "Created At", value: new Date(unavailableInfoModal.created_at).toLocaleString("en-PH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#94a3b8", marginBottom: "2px" }}>
                    {label}
                  </div>
                  <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: 500 }}>{value}</div>
                </div>
              ))}

              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.06em", color: "#94a3b8", marginBottom: "4px" }}>
                  Reason
                </div>
                {editingEntry ? (
                  <input
                    type="text"
                    value={editReason}
                    onChange={(e) => setEditReason(e.target.value)}
                    placeholder="Enter reason…"
                    style={{
                      width: "100%", border: "1.5px solid #c7cef0",
                      borderRadius: "8px", padding: "7px 10px",
                      fontSize: "13px", outline: "none",
                      boxSizing: "border-box", background: "#f8faff",
                    }}
                  />
                ) : (
                  <div style={{
                    fontSize: "13px", color: unavailableInfoModal.reason ? "#1e293b" : "#94a3b8",
                    fontStyle: unavailableInfoModal.reason ? "normal" : "italic",
                  }}>
                    {unavailableInfoModal.reason || "No reason provided"}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {editingEntry ? (
                <>
                  <button onClick={askConfirmUpdate} style={{
                    flex: 1, background: "#2F398A", color: "#ffffff",
                    border: "none", borderRadius: "8px",
                    padding: "9px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Save Changes
                  </button>
                  <button onClick={() => setEditingEntry(null)} style={{
                    flex: 1, background: "#f1f5f9", color: "#374151",
                    border: "none", borderRadius: "8px",
                    padding: "9px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Cancel Edit
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => {
                    setEditingEntry(unavailableInfoModal);
                    setEditReason(unavailableInfoModal.reason ?? "");
                  }} style={{
                    flex: 1, background: "#eef1fb", color: "#2F398A",
                    border: "1.5px solid #c7cef0", borderRadius: "8px",
                    padding: "9px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Edit Reason
                  </button>
                  <button onClick={() => askConfirmDeleteFromModal(unavailableInfoModal)} style={{
                    flex: 1, background: "#fee2e2", color: "#ef4444",
                    border: "1.5px solid #fca5a5", borderRadius: "8px",
                    padding: "9px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Remove
                  </button>
                </>
              )}
              <button onClick={() => { setUnavailableInfoModal(null); setEditingEntry(null); }} style={{
                width: "100%", background: "none", color: "#94a3b8",
                border: "none", padding: "6px 0", fontSize: "12px", cursor: "pointer",
              }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ BOOKINGS ══ */}
      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <span style={{ fontWeight: 700, fontSize: "15px" }}>All Bookings</span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setShowCalendarModal(true)}
                style={{
                  background: "#eef1fb", color: "#2F398A",
                  border: "1.5px solid #c7cef0", borderRadius: "8px",
                  padding: "7px 16px", fontSize: "13px", fontWeight: 700, cursor: "pointer",
                }}
              >
                Store Calendar
              </button>
              <button style={{
                background: "#2F398A", color: "#ffffff", border: "none",
                borderRadius: "8px", padding: "7px 16px",
                fontSize: "13px", fontWeight: 700, cursor: "pointer",
              }}>
                + New Booking
              </button>
            </div>
          </div>

          <input
            type="text"
            placeholder="Search customer, mechanic, or service…"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setBookingPage(0);
            }}
            style={{
              width: "100%", border: "1.5px solid #e8edf2", borderRadius: "8px",
              padding: "8px 12px", fontSize: "14px", outline: "none",
              marginBottom: "1rem", boxSizing: "border-box",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", height: "480px" }}>
            <div style={{ overflowX: "auto", flex: 1, minHeight: 0 }}>
            {bookingsError && (
              <div style={{ marginBottom: "0.75rem", color: "#b91c1c", fontSize: "13px" }}>
                {bookingsError}
              </div>
            )}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                  {["ID", "Customer", "Service", "Mechanic", "Date", "Amount", "Status", "Action"].map((h) => (
                    <th key={h} style={{
                      padding: "10px 12px", fontSize: "11px", fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.05em",
                      color: "#94a3b8", textAlign: "left",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookingsLoading && (
                  <tr><td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>Loading bookings...</td></tr>
                )}
                {!bookingsLoading && filteredBookings.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>No results found.</td></tr>
                )}
                {!bookingsLoading && pagedBookings.map((booking, rowIndex) => {
                  const statusMap: Record<string, { bg: string; color: string }> = {
                    Pending:   { bg: "#fef9c3", color: "#854d0e" },
                    Confirmed: { bg: "#e0e7ff", color: "#3730a3" },
                    Ongoing:   { bg: "#dbeafe", color: "#1e40af" },
                    Completed: { bg: "#dcfce7", color: "#166534" },
                    Cancelled: { bg: "#fee2e2", color: "#991b1b" },
                    Missed:    { bg: "#f3f4f6", color: "#6b7280" },
                  };
                  const { bg: statusBg, color: statusColor } = statusMap[booking.status] ?? { bg: "#f3f4f6", color: "#374151" };
                  const avatarColors = ["#6366f1","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#3b82f6"];
                  const avatarBg = avatarColors[booking.customer.charCodeAt(0) % avatarColors.length];
                  const initials = booking.customer.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
                  return (
                    <tr key={booking.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                      <td style={{ padding: "12px", color: "#94a3b8", fontSize: "12px", fontWeight: 700 }}>
                        FR{String(bookingSafePage * BOOKING_PER_PAGE + rowIndex + 1).padStart(3, "0")}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{
                            width: "28px", height: "28px", borderRadius: "50%",
                            background: avatarBg, color: "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "10px", fontWeight: 700, flexShrink: 0,
                          }}>
                            {initials}
                          </div>
                          <span style={{ fontWeight: 500 }}>{booking.customer}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px", color: "#6b7280", maxWidth: "130px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {booking.service}
                      </td>
                      <td style={{ padding: "12px", color: "#6b7280" }}>{booking.mechanic}</td>
                      <td style={{ padding: "12px", color: "#6b7280", whiteSpace: "nowrap" }}>
                        {new Date(booking.date).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                      </td>
                      <td style={{ padding: "12px", fontWeight: 700 }}>
                        ₱{Number(booking.amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span style={{
                          display: "inline-block", padding: "3px 10px", borderRadius: "99px",
                          fontSize: "11px", fontWeight: 700, background: statusBg, color: statusColor,
                        }}>
                          {booking.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <button style={{
                          background: "#f1f5f9", color: "#374151",
                          border: "1.5px solid #e2e8f0", borderRadius: "6px",
                          padding: "4px 10px", fontSize: "11px", fontWeight: 700,
                          cursor: "pointer", whiteSpace: "nowrap",
                        }}>
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingTop: "12px", marginTop: "12px", borderTop: "1px solid #f1f5f9", flexShrink: 0 }}>
              <button
                onClick={() => setBookingPage((p) => Math.max(0, p - 1))}
                disabled={bookingSafePage === 0}
                style={{
                  background: bookingSafePage === 0 ? "#f8fafc" : "#eef1fb",
                  color: bookingSafePage === 0 ? "#cbd5e1" : "#2F398A",
                  border: "1.5px solid #e2e8f0", borderRadius: "6px",
                  padding: "5px 12px", fontSize: "11px", fontWeight: 700,
                  cursor: bookingSafePage === 0 ? "not-allowed" : "pointer",
                }}
              >
                ← Prev
              </button>

              <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                {Array.from({ length: bookingTotalPages }).map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setBookingPage(i)}
                    style={{
                      width: i === bookingSafePage ? "18px" : "6px",
                      height: "6px",
                      borderRadius: "99px",
                      background: i === bookingSafePage ? "#2F398A" : "#cbd5e1",
                      cursor: bookingTotalPages > 1 ? "pointer" : "default",
                      transition: "width 0.2s, background 0.2s",
                    }}
                  />
                ))}
              </div>

              <button
                onClick={() => setBookingPage((p) => Math.min(bookingTotalPages - 1, p + 1))}
                disabled={bookingSafePage >= bookingTotalPages - 1}
                style={{
                  background: bookingSafePage >= bookingTotalPages - 1 ? "#f8fafc" : "#eef1fb",
                  color: bookingSafePage >= bookingTotalPages - 1 ? "#cbd5e1" : "#2F398A",
                  border: "1.5px solid #e2e8f0", borderRadius: "6px",
                  padding: "5px 12px", fontSize: "11px", fontWeight: 700,
                  cursor: bookingSafePage >= bookingTotalPages - 1 ? "not-allowed" : "pointer",
                }}
              >
                Next →
              </button>
            </div>
          </div>
        </div>

      {/* ══ STORE CALENDAR MODAL ══ */}
      {showCalendarModal && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9997, padding: "16px", boxSizing: "border-box",
        }}>
          {/* Modal container — fixed size, flex column so header is sticky and body scrolls */}
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            width: "100%", maxWidth: "900px",
            height: "99vh",
            display: "flex", flexDirection: "column",
            boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
            overflow: "hidden",
          }}>
            {/* ── Sticky Modal Header ── */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "18px 24px",
              borderBottom: "1px solid #f1f5f9",
              flexShrink: 0,
            }}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Store Calendar</span>
              <button
                onClick={() => setShowCalendarModal(false)}
                style={{
                  background: "#f1f5f9", border: "none", borderRadius: "8px",
                  padding: "6px 14px", fontSize: "13px", fontWeight: 700,
                  color: "#374151", cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>

            {/* ── Modal Body ── */}
            <div style={{
              flex: 1,
              overflow: "hidden",
              padding: "16px 24px 20px",
            } as React.CSSProperties}>
              <div className="calendar-modal-body" style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.25rem" }}>

                {/* ── Left: Calendar + Upcoming Table ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                  {/* Calendar card */}
                  <div style={{
                    background: "#ffffff", borderRadius: "12px",
                    border: "1px solid #f0f4f8", padding: "0.75rem",
                  }}>
                    {/* Month nav */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <button onClick={goToPrevMonth} style={{
                        background: "none", border: "1.5px solid #e2e8f0",
                        borderRadius: "8px", padding: "4px 12px",
                        fontSize: "13px", cursor: "pointer", color: "#374151",
                      }}>Prev</button>
                      <span style={{ fontWeight: 700, fontSize: "13px" }}>
                        {format(currentMonth, "MMMM yyyy")}
                      </span>
                      <button onClick={goToNextMonth} style={{
                        background: "none", border: "1.5px solid #e2e8f0",
                        borderRadius: "8px", padding: "4px 12px",
                        fontSize: "13px", cursor: "pointer", color: "#374151",
                      }}>Next</button>
                    </div>

                    {/* Day headers */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px" }}>
                      {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
                        <div key={d} style={{
                          textAlign: "center", fontSize: "10px",
                          fontWeight: 700, color: "#94a3b8", padding: "2px 0",
                        }}>{d}</div>
                      ))}
                    </div>

                    {unavailableLoading && (
                      <div style={{ textAlign: "center", padding: "1rem", fontSize: "12px", color: "#94a3b8" }}>
                        Loading calendar...
                      </div>
                    )}
                    {unavailableError && (
                      <div style={{ textAlign: "center", padding: "0.5rem", fontSize: "12px", color: "#b91c1c" }}>
                        {unavailableError}
                      </div>
                    )}

                    {!unavailableLoading && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                        {Array.from({ length: leadingEmpties }).map((_, i) => <div key={"e" + i} />)}
                        {daysInMonth.map((day) => {
                          const todayMid = new Date(); todayMid.setHours(0,0,0,0);
                          const isPastDay              = isBefore(day, todayMid);
                          const isTodayDay             = isToday(day);
                          const isMarkedUnavailable    = isUnavailableDay(day);
                          const isRangeStart           = selectionStart ? isSameDay(day, selectionStart) : false;
                          const isRangeEnd             = selectionEnd   ? isSameDay(day, selectionEnd)   : false;
                          const isInsideRange          = isInSelectionRange(day);
                          const isIndividuallySelected = selectedDates.some((d) => isSameDay(d, day));

                          let bg     = "transparent";
                          let fg     = "#1e293b";
                          let border = "1.5px solid transparent";
                          let cursor = "pointer";

                          if (isPastDay) {
                            fg = "#cbd5e1"; cursor = "default";
                          } else if (isMarkedUnavailable) {
                            bg = "#fee2e2"; fg = "#991b1b";
                            border = "1.5px solid #fca5a5"; cursor = "pointer";
                          } else if (selectionMode === "dates" && isIndividuallySelected) {
                            bg = "#2F398A"; fg = "#fff"; border = "1.5px solid #2F398A";
                          } else if (isRangeStart || isRangeEnd) {
                            bg = "#2F398A"; fg = "#fff"; border = "1.5px solid #2F398A";
                          } else if (isInsideRange) {
                            bg = "#dde1f5"; fg = "#2F398A";
                          } else if (isTodayDay) {
                            border = "1.5px solid #2F398A"; fg = "#2F398A";
                          }

                          return (
                            <div
                              key={day.toISOString()}
                              onClick={() => { if (!isPastDay) handleDayClick(day); }}
                              title={isMarkedUnavailable ? "Click to view details" : undefined}
                              style={{
                                height: "32px",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: (isTodayDay || isRangeStart || isRangeEnd || isIndividuallySelected) ? 700 : 500,
                                cursor,
                                background: bg,
                                color: fg,
                                border,
                                transition: "background 0.1s",
                              }}
                            >
                              {format(day, "d")}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Legend */}
                    <div style={{ display: "flex", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
                      {[
                        { bg: "#2F398A", border: undefined, label: "Selected" },
                        { bg: "#fee2e2", border: "1px solid #fca5a5", label: "Unavailable (click for info)" },
                        { bg: "transparent", border: "1.5px solid #2F398A", label: "Today" },
                      ].map(({ bg, border, label }) => (
                        <div key={label} style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "10px", color: "#64748b" }}>
                          <div style={{ width: "11px", height: "11px", borderRadius: "3px", background: bg, border }} />
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ── Upcoming Unavailable Dates Table ── */}
                  {(() => {
                    const todayMid = new Date();
                    todayMid.setHours(0, 0, 0, 0);
                    const upcoming = unavailableDates
                      .filter((e) => {
                        const end = safeParseISO(e.end_date);
                        if (!end) return false;
                        return !isBefore(end, todayMid);
                      })
                      .sort((a, b) => {
                        const aStart = safeParseISO(a.start_date);
                        const bStart = safeParseISO(b.start_date);
                        if (!aStart || !bStart) return 0;
                        return aStart.getTime() - bStart.getTime();
                      });

                    if (upcoming.length === 0) return null;

                    const totalPages = Math.ceil(upcoming.length / UD_PER_PAGE);
                    const safePage   = Math.min(udPage, totalPages - 1);
                    const paged      = upcoming.slice(safePage * UD_PER_PAGE, safePage * UD_PER_PAGE + UD_PER_PAGE);

                    return (
                      <div style={{
                        background: "#ffffff", borderRadius: "12px",
                        border: "1px solid #f0f4f8", padding: "0.75rem",
                      }}>
                        {/* Section Header */}
                        <div style={{
                          display: "flex", alignItems: "center",
                          justifyContent: "space-between", marginBottom: "10px",
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                              Upcoming Unavailable Dates
                            </span>
                            {/* <span style={{
                              background: "#fee2e2", color: "#991b1b",
                              fontSize: "10px", fontWeight: 700,
                              padding: "2px 8px", borderRadius: "99px",
                            }}>
                              {upcoming.length} {upcoming.length === 1 ? "entry" : "entries"}
                            </span> */}
                          </div>
                          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                            Page {safePage + 1} of {totalPages}
                          </span>
                        </div>

                        <div style={{ height: "235px", overflowY: "auto", overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                            <thead>
                              <tr style={{ borderBottom: "1.5px solid #f1f5f9" }}>
                                {["Start Date", "End Date", "Reason", "Created", "Action"].map((h) => (
                                  <th key={h} style={{
                                    padding: "6px 10px", fontSize: "10px", fontWeight: 700,
                                    textTransform: "uppercase", letterSpacing: "0.05em",
                                    color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap",
                                  }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {paged.map((entry) => (
                                <tr
                                  key={entry.id}
                                  style={{ borderBottom: "1px solid #f8fafc", cursor: "pointer" }}
                                  onClick={() => { setUnavailableInfoModal(entry); setEditingEntry(null); }}
                                >
                                  <td style={{ padding: "7px 10px", whiteSpace: "nowrap", color: "#1e293b", fontWeight: 600 }}>
                                    {formatDateLabel(entry.start_date)}
                                  </td>
                                  <td style={{ padding: "7px 10px", whiteSpace: "nowrap", color: "#1e293b", fontWeight: 600 }}>
                                    {formatDateLabel(entry.end_date)}
                                  </td>
                                  <td style={{ padding: "7px 10px", color: entry.reason ? "#475569" : "#cbd5e1", fontStyle: entry.reason ? "normal" : "italic", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {entry.reason || "—"}
                                  </td>
                                  <td style={{ padding: "7px 10px", color: "#94a3b8", whiteSpace: "nowrap" }}>
                                    {new Date(entry.created_at).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                                  </td>
                                  <td style={{ padding: "7px 10px" }}>
                                    <button
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        askConfirmDeleteFromModal(entry);
                                      }}
                                      style={{
                                        background: "#2F398A", color: "#eef1fb",
                                        border: "1.5px solid #2F398A", borderRadius: "6px",
                                        padding: "3px 8px", fontSize: "11px",
                                        fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Pagination Controls */}
                        <div style={{
                          display: "flex", alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: "10px", paddingTop: "10px",
                          borderTop: "1px solid #f1f5f9",
                        }}>
                          <button
                            onClick={() => setUdPage((p) => Math.max(0, p - 1))}
                            disabled={safePage === 0}
                            style={{
                              background: safePage === 0 ? "#f8fafc" : "#eef1fb",
                              color: safePage === 0 ? "#cbd5e1" : "#2F398A",
                              border: "1.5px solid #e2e8f0", borderRadius: "6px",
                              padding: "4px 12px", fontSize: "11px", fontWeight: 700,
                              cursor: safePage === 0 ? "not-allowed" : "pointer",
                            }}
                          >
                            ← Prev
                          </button>

                          {/* Page dots */}
                          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                            {Array.from({ length: totalPages }).map((_, i) => (
                              <div
                                key={i}
                                onClick={() => setUdPage(i)}
                                style={{
                                  width: i === safePage ? "18px" : "6px",
                                  height: "6px",
                                  borderRadius: "99px",
                                  background: i === safePage ? "#2F398A" : "#cbd5e1",
                                  cursor: totalPages > 1 ? "pointer" : "default",
                                  transition: "width 0.2s, background 0.2s",
                                }}
                              />
                            ))}
                          </div>

                          <button
                            onClick={() => setUdPage((p) => Math.min(totalPages - 1, p + 1))}
                            disabled={safePage >= totalPages - 1}
                            style={{
                              background: safePage >= totalPages - 1 ? "#f8fafc" : "#eef1fb",
                              color: safePage >= totalPages - 1 ? "#cbd5e1" : "#2F398A",
                              border: "1.5px solid #e2e8f0", borderRadius: "6px",
                              padding: "4px 12px", fontSize: "11px", fontWeight: 700,
                              cursor: safePage >= totalPages - 1 ? "not-allowed" : "pointer",
                            }}
                          >
                            Next →
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* ── Right Panel: Form only ── */}
                <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
                  <div style={{
                    background: "#eef1fb", border: "1.5px solid #c7cef0",
                    borderRadius: "8px", padding: "8px 12px",
                    fontSize: "11px", color: "#2F398A",
                    marginBottom: "0.75rem", lineHeight: 1.5,
                  }}>
                    {selectionMode === "range"
                      ? "Click a date to set start. Click again to set end. Unavailable dates open an info modal."
                      : "Select Dates mode: click days to toggle, then Save. Unavailable dates open an info modal."
                    }
                  </div>

                  <div style={{
                    background: "#f8fafc", border: "1.5px solid #e2e8f0",
                    borderRadius: "10px", padding: "0.75rem",
                  }}>
                    <div style={{ fontWeight: 700, fontSize: "12px", marginBottom: "8px" }}>
                      Mark Unavailable
                    </div>

                    <div style={{ marginBottom: "8px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                        letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
                        Selection Mode
                      </div>
                      <select
                        value={selectionMode}
                        onChange={(e) => {
                          setSelectionMode(e.target.value as "dates" | "range");
                          setSelectionStart(null); setSelectionEnd(null); setSelectedDates([]);
                        }}
                        style={{
                          width: "100%", border: "1.5px solid #e2e8f0",
                          borderRadius: "8px", padding: "6px 8px",
                          fontSize: "12px", outline: "none",
                          boxSizing: "border-box", background: "#ffffff",
                        }}
                      >
                        <option value="dates">Select Dates</option>
                        <option value="range">Range (Start / End)</option>
                      </select>
                    </div>

                    <div style={{
                      display: "grid", gridTemplateColumns: "1fr 1fr",
                      gap: "8px", marginBottom: "8px",
                      opacity: selectionMode === "dates" ? 0.5 : 1,
                    }}>
                      {(["Start Date", "End Date"] as const).map((label) => {
                        const val = label === "Start Date" ? selectionStart : selectionEnd;
                        const setter = label === "Start Date" ? setSelectionStart : setSelectionEnd;
                        return (
                          <div key={label}>
                            <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                              letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
                              {label}
                            </div>
                            <input
                              type="date"
                              value={val ? format(val, "yyyy-MM-dd") : ""}
                              onChange={(e) => { if (e.target.value) setter(parseISO(e.target.value)); }}
                              disabled={selectionMode === "dates"}
                              style={{
                                width: "100%", border: "1.5px solid #e2e8f0",
                                borderRadius: "8px", padding: "6px 8px",
                                fontSize: "12px", outline: "none", boxSizing: "border-box",
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {selectionMode === "dates" && (
                      <div style={{ marginBottom: "8px", fontSize: "11px", color: "#475569" }}>
                        Selected dates: <strong>{selectedDates.length}</strong>
                      </div>
                    )}

                    <div style={{ marginBottom: "8px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                        letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
                        Reason
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Holiday, Maintenance day"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        style={{
                          width: "100%", border: "1.5px solid #e2e8f0",
                          borderRadius: "8px", padding: "6px 8px",
                          fontSize: "12px", outline: "none", boxSizing: "border-box",
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={askConfirmSave} disabled={saving} style={{
                        background: saving ? "#93a3d4" : "#2F398A",
                        color: "#ffffff", border: "none", borderRadius: "8px",
                        padding: "8px 20px", fontSize: "13px", fontWeight: 700,
                        cursor: saving ? "not-allowed" : "pointer",
                      }}>
                        {saving ? "Saving…" : "Save"}
                      </button>
                      <button onClick={clearSelection} style={{
                        background: "#ffffff", color: "#374151",
                        border: "1.5px solid #e2e8f0", borderRadius: "8px",
                        padding: "8px 16px", fontSize: "13px", cursor: "pointer",
                      }}>
                        Clear
                      </button>
                    </div>
                  </div>

                  <div style={{
                    background: "linear-gradient(180deg, #f8fafc 0%, #eef1fb 100%)",
                    border: "1.5px solid #dbe3ff",
                    borderRadius: "12px",
                    padding: "12px",
                    marginTop: "10px",
                    boxShadow: "0 10px 24px rgba(47, 57, 138, 0.06)",
                  }}>
                    <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a", marginBottom: "6px" }}>
                      Calendar Snapshot
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
                      {[
                        { label: "This Month", value: currentMonthUnavailableCount, note: "blocked dates" },
                        { label: "Draft", value: selectedDates.length || (selectionStart && selectionEnd ? 2 : selectionStart ? 1 : 0), note: "picked days" },
                        { label: "Upcoming", value: upcomingUnavailableCount, note: "entries" },
                        { label: "Mode", value: selectionMode === "dates" ? "Dots" : "Range", note: "current setup" },
                      ].map((item) => (
                        <div key={item.label} style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "8px 10px" }}>
                          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", fontWeight: 700, marginBottom: "3px" }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: "15px", fontWeight: 800, color: "#2F398A", lineHeight: 1.1 }}>
                            {item.value}
                          </div>
                          <div style={{ fontSize: "10px", color: "#64748b", marginTop: "2px" }}>
                            {item.note}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: "11px", color: "#475569", lineHeight: 1.5 }}>
                      Use the calendar to mark dates, then save. Unavailable entries can still be opened from the calendar or the list below.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBooking;