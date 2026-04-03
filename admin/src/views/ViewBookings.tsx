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

// FIX 1: Always use parseISO + format for date-only strings to avoid
// UTC→local timezone shift (e.g. "2026-04-22" becoming Apr 21 in PH timezone).
const formatDateLabel = (dateString: string): string => {
  return format(parseISO(dateString), "MMM d, yyyy");
};

const formatDateLabelLong = (dateString: string): string => {
  return format(parseISO(dateString), "MMMM d, yyyy");
};

const formatEntryDateLabel = (entry: StoreUnavailableDate): string => {
  if (entry.start_date === entry.end_date) {
    return formatDateLabel(entry.start_date);
  }
  return `${formatDateLabel(entry.start_date)} – ${formatDateLabel(entry.end_date)}`;
};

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
  const [selectionMode, setSelectionMode] = useState<"range" | "dates">("range");
  const [unavailableDates, setUnavailableDates] = useState<StoreUnavailableDate[]>([]);
  const [unavailableLoading, setUnavailableLoading] = useState(false);
  const [unavailableError, setUnavailableError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"save" | "delete" | "update" | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");

  // Unavailable day info modal
  const [unavailableInfoModal, setUnavailableInfoModal] = useState<StoreUnavailableDate | null>(null);

  // FIX 3: Store the delete target ID separately so delete always uses the
  // correct entry regardless of modal state timing issues.
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // Edit mode inside info modal
  const [editingEntry, setEditingEntry] = useState<StoreUnavailableDate | null>(null);
  const [editReason, setEditReason] = useState("");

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
    const fetchUnavailableDates = async (): Promise<void> => {
      setUnavailableLoading(true);
      setUnavailableError(null);
      try {
        const data = await getUnavailableDates();
        setUnavailableDates(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch unavailable dates:", error);
        setUnavailableError("Failed to load unavailable dates.");
      } finally {
        setUnavailableLoading(false);
      }
    };

    fetchUnavailableDates();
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

  const goToPrevMonth = (): void => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = (): void => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDayClick = (day: Date): void => {
    const todayAtMidnight = new Date();
    todayAtMidnight.setHours(0, 0, 0, 0);
    if (isBefore(day, todayAtMidnight)) return;

    const matchedEntry = unavailableDates.find((entry) => {
      const rangeStart = parseISO(entry.start_date);
      const rangeEnd   = parseISO(entry.end_date);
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
    // FIX 3: Accept entry directly instead of reading from modal state.
    const dateLabel = formatEntryDateLabel(entry);
    setConfirmMessage(`Remove "${dateLabel}" from unavailable dates?`);
    setConfirmAction("delete");
    setDeleteTargetId(entry.id); // store ID explicitly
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
        const createdEntries: StoreUnavailableDate[] = [];
        for (const date of sortedDates) {
          const dateString = format(date, "yyyy-MM-dd");
          const created = await createUnavailableDate(dateString, dateString, reason.trim());
          createdEntries.push(created);
        }
        setUnavailableDates((prev) => [...prev, ...createdEntries]);
        clearSelection();
        return;
      }

      const finalEndDate = selectionEnd ?? selectionStart!;
      const created = await createUnavailableDate(
        format(selectionStart!, "yyyy-MM-dd"),
        format(finalEndDate, "yyyy-MM-dd"),
        reason.trim()
      );
      setUnavailableDates((prev) => [...prev, created]);
      clearSelection();
    } catch (error) {
      console.error("Failed to save unavailable date:", error);
      alert("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const doDeleteFromModal = async (): Promise<void> => {
    // FIX 3: Use deleteTargetId instead of reading unavailableInfoModal.id
    // to avoid stale closure / timing issues from the table's inline delete.
    const targetId = deleteTargetId;
    if (targetId === null) return;
    try {
      await deleteUnavailableDate(targetId);
      setUnavailableDates((prev) => prev.filter((e) => e.id !== targetId));
      // Close info modal only if it was showing the deleted entry
      setUnavailableInfoModal((prev) => (prev?.id === targetId ? null : prev));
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
      // FIX 2: Always send plain date strings (yyyy-MM-dd) to the backend.
      // editingEntry.start_date / end_date may already be ISO timestamps
      // if they came back from the server that way, so normalize with parseISO + format.
      const normalizedStart = format(parseISO(editingEntry.start_date), "yyyy-MM-dd");
      const normalizedEnd   = format(parseISO(editingEntry.end_date),   "yyyy-MM-dd");

      const updated = await updateUnavailableDate(
        editingEntry.id,
        normalizedStart,
        normalizedEnd,
        editReason.trim()
      );
      setUnavailableDates((prev) =>
        prev.map((e) => (e.id === updated.id ? updated : e))
      );
      setUnavailableInfoModal(updated);
      setEditingEntry(null);
    } catch (error) {
      console.error("Failed to update unavailable date:", error);
      alert("Failed to update. Please try again.");
    }
  };

  const isUnavailableDay = (day: Date): boolean => {
    return unavailableDates.some((entry) => {
      const rangeStart = parseISO(entry.start_date);
      const rangeEnd   = parseISO(entry.end_date);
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
                // FIX 1: Use parseISO + format instead of new Date(string) to avoid day shift.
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
                  {/* FIX 3: Pass entry directly to avoid stale state */}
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
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              width: "100%", border: "1.5px solid #e8edf2", borderRadius: "8px",
              padding: "8px 12px", fontSize: "14px", outline: "none",
              marginBottom: "1rem", boxSizing: "border-box",
            }}
          />

          <div style={{ overflowX: "auto" }}>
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
                {!bookingsLoading && filteredBookings.map((booking, rowIndex) => {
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
                        FR{String(rowIndex + 1).padStart(3, "0")}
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
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            width: "100%", maxWidth: "900px", maxHeight: "90vh",
            overflowY: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
          }}>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "20px 24px 0",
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
            <div style={{ padding: "16px 24px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.25rem" }}>

          {/* ── Calendar ── */}
          <div style={{
            background: "#ffffff", borderRadius: "12px",
            border: "1px solid #f0f4f8", padding: "0.75rem",
            maxHeight: "fit-content",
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

            {/* ── Upcoming Unavailable Dates Table ── */}
            {(() => {
              const todayMid = new Date();
              todayMid.setHours(0, 0, 0, 0);
              const upcoming = unavailableDates
                .filter((e) => {
                  const end = parseISO(e.end_date);
                  return !isBefore(end, todayMid);
                })
                .sort((a, b) => parseISO(a.start_date).getTime() - parseISO(b.start_date).getTime());

              if (upcoming.length === 0) return null;

              return (
                <div style={{ marginTop: "16px" }}>
                  <div style={{
                    fontSize: "11px", fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "8px",
                  }}>
                    Upcoming Unavailable Dates
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                      <thead>
                        <tr style={{ borderBottom: "1.5px solid #f1f5f9" }}>
                          {["#", "Start Date", "End Date", "Reason", "Created", "Action"].map((h) => (
                            <th key={h} style={{
                              padding: "6px 10px", fontSize: "10px", fontWeight: 700,
                              textTransform: "uppercase", letterSpacing: "0.05em",
                              color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap",
                            }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {upcoming.map((entry) => (
                          <tr
                            key={entry.id}
                            style={{ borderBottom: "1px solid #f8fafc", cursor: "pointer" }}
                            onClick={() => { setUnavailableInfoModal(entry); setEditingEntry(null); }}
                          >
                            <td style={{ padding: "7px 10px", color: "#94a3b8", fontWeight: 700, fontSize: "11px" }}>
                              #{entry.id}
                            </td>
                            {/* FIX 1: Use formatDateLabel (parseISO) instead of new Date(string) */}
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
                              <div style={{ display: "flex", gap: "4px" }}>
                                <button
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setUnavailableInfoModal(entry);
                                    setEditingEntry(entry);
                                    setEditReason(entry.reason ?? "");
                                  }}
                                  style={{
                                    background: "#eef1fb", color: "#2F398A",
                                    border: "1.5px solid #c7cef0", borderRadius: "6px",
                                    padding: "3px 8px", fontSize: "11px",
                                    fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    askConfirmDeleteFromModal(entry);
                                  }}
                                  style={{
                                    background: "#fee2e2", color: "#ef4444",
                                    border: "1.5px solid #fca5a5", borderRadius: "6px",
                                    padding: "3px 8px", fontSize: "11px",
                                    fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* ── Right Panel: Form only ── */}
          <div>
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
                    setSelectionMode(e.target.value as "range" | "dates");
                    setSelectionStart(null); setSelectionEnd(null); setSelectedDates([]);
                  }}
                  style={{
                    width: "100%", border: "1.5px solid #e2e8f0",
                    borderRadius: "8px", padding: "6px 8px",
                    fontSize: "12px", outline: "none",
                    boxSizing: "border-box", background: "#ffffff",
                  }}
                >
                  <option value="range">Range (Start / End)</option>
                  <option value="dates">Select Dates</option>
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
                  Reason (optional)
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