import { useEffect, useRef, useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isBefore,
  isAfter,
  parseISO,
  isToday,
  isSameDay,
} from "date-fns";
import { getAllAppointments, updateAppointment } from "@/services/appointmentService";
import { deleteUnavailableDate } from "@/services/appointmentService";
import type { Appointment, BookingTableRow } from "@/types/appointment.type";
import type { StoreUnavailableDate } from "@/types/appointment.type";
import { useCalendar } from "@/hooks/useCalendar";
import toast from "react-hot-toast";
import { getAllUserAcc } from "@/services/userService";
import type { User } from "@/types/user.types";

const formatDateLabel = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMM d, yyyy") : "Invalid date";
};

const formatDateLabelLong = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMMM d, yyyy") : "Invalid date";
};

const safeParseISO = (dateString?: string | null): Date | null => {
  if (typeof dateString !== "string" || !dateString.trim()) return null;
  const parsedDate = parseISO(dateString);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const formatDateForInput = (dateString?: string | null): string => {
  const parsedDate = safeParseISO(dateString);
  if (parsedDate) return format(parsedDate, "yyyy-MM-dd");
  return typeof dateString === "string" ? dateString.slice(0, 10) : "";
};

const formatEntryDateLabel = (entry: StoreUnavailableDate): string => {
  if (entry.start_date === entry.end_date) return formatDateLabel(entry.start_date);
  return `${formatDateLabel(entry.start_date)} – ${formatDateLabel(entry.end_date)}`;
};

const isDateUnavailable = (dateString: string, unavailableDates: StoreUnavailableDate[]): boolean => {
  const selectedDate = safeParseISO(dateString);
  if (!selectedDate) return false;

  return unavailableDates.some((entry) => {
    const rangeStart = safeParseISO(entry.start_date);
    const rangeEnd = safeParseISO(entry.end_date);
    if (!rangeStart || !rangeEnd) return false;

    return (
      isSameDay(selectedDate, rangeStart) ||
      isSameDay(selectedDate, rangeEnd) ||
      (isAfter(selectedDate, rangeStart) && isBefore(selectedDate, rangeEnd))
    );
  });
};

const BOOKING_PER_PAGE = 6;
const UD_PER_PAGE = 5;

const ViewBooking: React.FC = () => {
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [bookingDateFromFilter, setBookingDateFromFilter] = useState("");
  const [bookingDateToFilter, setBookingDateToFilter] = useState("");
  const [showBookingFilterPopover, setShowBookingFilterPopover] = useState(false);
  const [bookingDateFromDraft, setBookingDateFromDraft] = useState("");
  const [bookingDateToDraft, setBookingDateToDraft] = useState("");
  const [bookings, setBookings] = useState<BookingTableRow[]>([]);
  const [appointmentsById, setAppointmentsById] = useState<Record<number, Appointment>>({});
  const [mechanics, setMechanics] = useState<User[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [bookingToEdit, setBookingToEdit] = useState<BookingTableRow | null>(null);
  const [bookingStatusDraft, setBookingStatusDraft] = useState("Pending");
  const [bookingDateDraft, setBookingDateDraft] = useState("");
  const [bookingTimeDraft, setBookingTimeDraft] = useState("");
  const [bookingMechanicIdDraft, setBookingMechanicIdDraft] = useState<string>("");
  const [bookingUpdateLoading, setBookingUpdateLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookingPage, setBookingPage] = useState(0);
  const [udPage, setUdPage] = useState(0);

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"save" | "delete" | "bulk-delete" | "update" | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleteTargetIds, setDeleteTargetIds] = useState<number[]>([]);
  const [selectedUpcomingIds, setSelectedUpcomingIds] = useState<number[]>([]);

  // Unavailable day info modal
  const [unavailableInfoModal, setUnavailableInfoModal] = useState<StoreUnavailableDate | null>(null);
  const [editingEntry, setEditingEntry] = useState<StoreUnavailableDate | null>(null);
  const [editReason, setEditReason] = useState("");
  const bookingFilterRef = useRef<HTMLDivElement | null>(null);

  const {
    unavailableDates,
    unavailableLoading,
    unavailableError,
    saving,
    selectionMode,
    selectionStart,
    selectionEnd,
    selectedDates,
    reason,
    setSelectionMode,
    setSelectionStart,
    setSelectionEnd,
    setReason,
    loadUnavailableDates,
    doSaveUnavailable,
    doDeleteFromModal,
    doUpdateFromModal,
    handleDayClick,
    isUnavailableDay,
    isInSelectionRange,
    clearSelection,
  } = useCalendar();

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
            scheduleDate: appointment.schedule_date || "",
            amount:   computedTotal,
            status:   appointment.status || "Pending",
          };
        });

        const byId = appointments.reduce<Record<number, Appointment>>((acc, appointment) => {
          acc[appointment.appointment_id] = appointment;
          return acc;
        }, {});

        setBookings(mappedBookings);
        setAppointmentsById(byId);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
        setBookingsError("Failed to load bookings.");
        toast.error("Failed to load bookings. Please try again.");
      } finally {
        setBookingsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  useEffect(() => {
    void loadUnavailableDates();
  }, []);

  useEffect(() => {
    const fetchMechanics = async (): Promise<void> => {
      try {
        const response = await getAllUserAcc();
        const accounts = Array.isArray(response?.data) ? response.data : [];
        setMechanics(accounts.filter((user: User) => user.role === "mechanic"));
      } catch (error) {
        console.error("Failed to fetch mechanics:", error);
        setMechanics([]);
      }
    };

    void fetchMechanics();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (!showBookingFilterPopover) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (bookingFilterRef.current && !bookingFilterRef.current.contains(target)) {
        setShowBookingFilterPopover(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showBookingFilterPopover]);

  const filteredBookings = bookings.filter((booking) => {
    const query = searchText.trim().toLowerCase();
    const matchesSearch = !query || (
      booking.customer.toLowerCase().includes(query) ||
      booking.mechanic.toLowerCase().includes(query) ||
      booking.service.toLowerCase().includes(query) ||
      booking.status.toLowerCase().includes(query)
    );

    const matchesStatus = bookingStatusFilter === "All" || booking.status === bookingStatusFilter;

    let matchesDate = true;
    if (bookingDateFromFilter || bookingDateToFilter) {
      const bookingDate = safeParseISO(booking.date);
      if (!bookingDate) {
        matchesDate = false;
      } else {
        const bookingDateValue = format(bookingDate, "yyyy-MM-dd");
        if (bookingDateFromFilter && bookingDateValue < bookingDateFromFilter) matchesDate = false;
        if (bookingDateToFilter && bookingDateValue > bookingDateToFilter) matchesDate = false;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const hasAdvancedBookingFilters =
    bookingStatusFilter !== "All" || bookingDateFromFilter !== "" || bookingDateToFilter !== "";

  const applyBookingDateFilters = (): void => {
    if (bookingDateFromDraft === bookingDateFromFilter && bookingDateToDraft === bookingDateToFilter) {
      toast.error("No changes were made.");
      return;
    }

    setBookingDateFromFilter(bookingDateFromDraft);
    setBookingDateToFilter(bookingDateToDraft);
    setBookingPage(0);
    setShowBookingFilterPopover(false);
    toast.success("Date filter applied.");
  };

  const clearBookingDateFilters = (): void => {
    if (!bookingDateFromFilter && !bookingDateToFilter && !bookingDateFromDraft && !bookingDateToDraft) {
      toast.error("Please select some dates on the calendar first.");
      return;
    }

    setBookingDateFromDraft("");
    setBookingDateToDraft("");
    setBookingDateFromFilter("");
    setBookingDateToFilter("");
    setBookingPage(0);
    toast.success("Date filter cleared.");
  };

  //pagination part
  const bookingTotalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKING_PER_PAGE));
  const bookingSafePage   = Math.min(bookingPage, bookingTotalPages - 1);
  const pagedBookings     = filteredBookings.slice(
    bookingSafePage * BOOKING_PER_PAGE,
    bookingSafePage * BOOKING_PER_PAGE + BOOKING_PER_PAGE
  );

  const goToPrevMonth = (): void => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = (): void => setCurrentMonth(addMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmpties = monthStart.getDay();

  const currentMonthUnavailableCount = unavailableDates.filter((entry) => {
    const rangeStart = safeParseISO(entry.start_date);
    const rangeEnd   = safeParseISO(entry.end_date);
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

  const askConfirmSave = (): void => {
    if (selectionMode === "dates" && selectedDates.length === 0) {
      toast.error("Please click on some dates on the calendar first.");
      return;
    }
    if (selectionMode === "range" && !selectionStart) {
      toast.error("Please select at least a start date on the calendar.");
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
    setDeleteTargetIds([entry.id]);
    setShowConfirmModal(true);
  };

  const askConfirmDeleteSelectedUpcoming = (): void => {
    if (selectedUpcomingIds.length === 0) {
      toast.error("Please select at least one event to delete.");
      return;
    }

    setConfirmMessage(`Remove ${selectedUpcomingIds.length} selected upcoming event(s) from unavailable dates?`);
    setConfirmAction("bulk-delete");
    setDeleteTargetIds([...selectedUpcomingIds]);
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
    } else if (confirmAction === "delete" && deleteTargetId !== null) {
      await doDeleteFromModal(deleteTargetId, () => {
        setUnavailableInfoModal(null);
        setEditingEntry(null);
        setDeleteTargetId(null);
        setDeleteTargetIds([]);
      });
      toast.success("Successfully removed!");
    } else if (confirmAction === "bulk-delete" && deleteTargetIds.length > 0) {
      try {
        await Promise.all(deleteTargetIds.map((id) => deleteUnavailableDate(id)));
        await loadUnavailableDates();
        setSelectedUpcomingIds([]);
        setDeleteTargetIds([]);
        toast.success("Selected events deleted successfully.");
      } catch (error) {
        console.error("Failed to delete selected upcoming events:", error);
        toast.error("Failed to delete selected events.");
      }
    } else if (confirmAction === "update" && editingEntry) {
      await doUpdateFromModal(editingEntry, editReason, () => {
        setUnavailableInfoModal(null);
        setEditingEntry(null);
      });
      toast.success("Reason updated successfully.");
    }

    setConfirmAction(null);
  };

  const handleConfirmNo = (): void => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setDeleteTargetId(null);
    setDeleteTargetIds([]);
  };

  const openBookingEditModal = (booking: BookingTableRow): void => {
    const appointment = appointmentsById[booking.id];
    setBookingToEdit(booking);
    setBookingStatusDraft(booking.status || "Pending");
    setBookingDateDraft(formatDateForInput(appointment?.schedule_date || booking.scheduleDate || booking.date));
    setBookingTimeDraft(appointment?.schedule_time || "");
    setBookingMechanicIdDraft(appointment?.mechanic_id != null ? String(appointment.mechanic_id) : "");
  };

  const closeBookingEditModal = (): void => {
    setBookingToEdit(null);
    setBookingStatusDraft("Pending");
    setBookingDateDraft("");
    setBookingTimeDraft("");
    setBookingMechanicIdDraft("");
  };

  const saveBookingStatus = async (): Promise<void> => {
    if (!bookingToEdit) return;

    setBookingUpdateLoading(true);
    try {
      await updateAppointment({
        appointment_id: bookingToEdit.id,
        mechanic_id: bookingMechanicIdDraft ? Number(bookingMechanicIdDraft) : undefined,
        status: bookingStatusDraft,
        schedule_date: bookingDateDraft || undefined,
        schedule_time: bookingTimeDraft || undefined,
      });
      setBookings((prev) => prev.map((item) => (
        item.id === bookingToEdit.id
          ? {
            ...item,
            status: bookingStatusDraft,
            date: bookingDateDraft || item.date,
              scheduleDate: bookingDateDraft || item.scheduleDate,
          }
          : item
      )));
      setAppointmentsById((prev) => {
        const existing = prev[bookingToEdit.id];
        if (!existing) return prev;
        return {
          ...prev,
          [bookingToEdit.id]: {
            ...existing,
            mechanic_id: bookingMechanicIdDraft ? Number(bookingMechanicIdDraft) : existing.mechanic_id,
            status: bookingStatusDraft,
            schedule_date: bookingDateDraft || existing.schedule_date,
            schedule_time: bookingTimeDraft || existing.schedule_time,
          },
        };
      });
      toast.success("Booking updated successfully.");
      closeBookingEditModal();
    } catch (error) {
      console.error("Failed to update booking:", error);
      toast.error("Failed to update booking status.");
    } finally {
      setBookingUpdateLoading(false);
    }
  };

  const selectedAppointment = bookingToEdit ? appointmentsById[bookingToEdit.id] : undefined;
  const selectedServices = selectedAppointment?.services ?? [];
  const selectedServicesTotal = selectedServices.reduce((sum, service) => sum + Number(service.price || 0), 0);
  const selectedScheduleUnavailable = bookingDateDraft
    ? isDateUnavailable(bookingDateDraft, unavailableDates)
    : false;

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", color: "#0f172a" }}>

      {/* Confirm Modal */}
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
              background: confirmAction === "delete" || confirmAction === "bulk-delete" ? "#fee2e2" : "#eef1fb",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px", marginBottom: "16px",
            }}>
              {confirmAction === "delete" || confirmAction === "bulk-delete" ? "🗑️" : confirmAction === "update" ? "✏️" : "📅"}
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
                background: confirmAction === "delete" || confirmAction === "bulk-delete" ? "#ef4444" : "#2F398A",
                color: "#ffffff", border: "none", borderRadius: "8px",
                padding: "10px 0", fontWeight: 700, fontSize: "13px", cursor: "pointer",
              }}>
                {confirmAction === "delete"
                  ? "Yes, Remove"
                  : confirmAction === "bulk-delete"
                    ? "Yes, Delete Selected"
                    : confirmAction === "update"
                      ? "Yes, Update"
                      : "Yes, Save"}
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

      {/* Booking Edit Modal */}
      {bookingToEdit && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 10000,
        }}>
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            padding: "24px 28px", maxWidth: "430px", width: "90%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{ fontWeight: 800, fontSize: "16px", color: "#0f172a", marginBottom: "14px" }}>
              Edit Booking
            </div>

            <div style={{ display: "grid", gap: "10px", marginBottom: "18px" }}>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "2px" }}>
                  Booking ID
                </div>
                <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: 600 }}>
                  #{bookingToEdit.id}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "2px" }}>
                  Customer
                </div>
                <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: 600 }}>{bookingToEdit.customer}</div>
              </div>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "2px" }}>
                  Mechanic
                </div>
                <select
                  value={bookingMechanicIdDraft}
                  onChange={(e) => setBookingMechanicIdDraft(e.target.value)}
                  disabled={bookingUpdateLoading}
                  style={{
                    width: "100%", border: "1.5px solid #e2e8f0",
                    borderRadius: "8px", padding: "8px 10px", fontSize: "13px",
                    outline: "none", boxSizing: "border-box", background: "#ffffff",
                  }}
                >
                  <option value="">Unassigned</option>
                  {mechanics.map((mechanic) => (
                    <option key={mechanic.user_id} value={mechanic.user_id}>
                      {[mechanic.firstname, mechanic.lastname].filter(Boolean).join(" ") || `Mechanic #${mechanic.user_id}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "2px" }}>
                  Schedule
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <input
                    type="date"
                    value={bookingDateDraft}
                    onChange={(e) => setBookingDateDraft(e.target.value)}
                    disabled={bookingUpdateLoading}
                    style={{
                      width: "100%", border: selectedScheduleUnavailable ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                      borderRadius: "8px", padding: "7px 8px", fontSize: "12px",
                      outline: "none", boxSizing: "border-box",
                      background: selectedScheduleUnavailable ? "#fee2e2" : "#ffffff",
                      color: selectedScheduleUnavailable ? "#991b1b" : "#0f172a",
                    }}
                  />
                  <input
                    type="time"
                    value={bookingTimeDraft}
                    onChange={(e) => setBookingTimeDraft(e.target.value)}
                    disabled={bookingUpdateLoading}
                    style={{
                      width: "100%", border: "1.5px solid #e2e8f0",
                      borderRadius: "8px", padding: "7px 8px", fontSize: "12px",
                      outline: "none", boxSizing: "border-box", background: "#ffffff",
                    }}
                  />
                </div>
                {selectedScheduleUnavailable && (
                  <div style={{ marginTop: "6px", fontSize: "11px", color: "#b91c1c", fontWeight: 700 }}>
                    Date is not available
                  </div>
                )}
              </div>

              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#0f172a", marginBottom: "8px" }}>
                  Service Breakdown
                </div>
                {selectedServices.length > 0 ? (
                  <div style={{ display: "grid", gap: "6px" }}>
                    {selectedServices.map((service, idx) => (
                      <div
                        key={service.appointment_service_id ?? `${service.service_id}-${idx}`}
                        style={{ display: "flex", justifyContent: "space-between", gap: "8px", fontSize: "12px", color: "#334155" }}
                      >
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {service.service_name || `Service ${idx + 1}`}
                        </span>
                        <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                          ₱{Number(service.price || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: "12px", color: "#64748b" }}>{bookingToEdit.service}</div>
                )}
              </div>

              <div style={{ background: "#eef1fb", border: "1px solid #d5dcfa", borderRadius: "10px", padding: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#334155" }}>
                  <span>Services Total</span>
                  <span style={{ fontWeight: 700 }}>
                    ₱{Number(selectedServicesTotal).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#0f172a", marginTop: "6px" }}>
                  <span style={{ fontWeight: 700 }}>Booking Total Amount</span>
                  <span style={{ fontWeight: 800 }}>
                    ₱{Number(bookingToEdit.amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "2px" }}>
                  Status
                </div>
                <select
                  value={bookingStatusDraft}
                  onChange={(e) => setBookingStatusDraft(e.target.value)}
                  disabled={bookingUpdateLoading}
                  style={{
                    width: "100%", border: "1.5px solid #e2e8f0",
                    borderRadius: "8px", padding: "8px 10px", fontSize: "13px",
                    outline: "none", boxSizing: "border-box", background: "#ffffff",
                  }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Missed">Missed</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={saveBookingStatus}
                disabled={bookingUpdateLoading || selectedScheduleUnavailable || !bookingDateDraft}
                style={{
                  flex: 1,
                  background: bookingUpdateLoading || selectedScheduleUnavailable || !bookingDateDraft ? "#93a3d4" : "#2F398A",
                  color: "#ffffff", border: "none", borderRadius: "8px",
                  padding: "10px 0", fontWeight: 700, fontSize: "13px",
                  cursor: bookingUpdateLoading || selectedScheduleUnavailable || !bookingDateDraft ? "not-allowed" : "pointer",
                }}
              >
                {bookingUpdateLoading ? "Saving..." : "Save"}
              </button>
              <button
                onClick={closeBookingEditModal}
                disabled={bookingUpdateLoading}
                style={{
                  flex: 1,
                  background: "#f1f5f9", color: "#374151",
                  border: "none", borderRadius: "8px", padding: "10px 0",
                  fontWeight: 700, fontSize: "13px",
                  cursor: bookingUpdateLoading ? "not-allowed" : "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unavailable Day Info Modal */}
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
                {
                  label: "Created At",
                  value: new Date(unavailableInfoModal.created_at).toLocaleString("en-PH", {
                    year: "numeric", month: "short", day: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  }),
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{
                    fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.06em", color: "#94a3b8", marginBottom: "2px",
                  }}>
                    {label}
                  </div>
                  <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: 500 }}>{value}</div>
                </div>
              ))}

              <div>
                <div style={{
                  fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.06em", color: "#94a3b8", marginBottom: "4px",
                }}>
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
                    fontSize: "13px",
                    color: unavailableInfoModal.reason ? "#1e293b" : "#94a3b8",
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

      {/*BOOKINGS*/}
      {/* HEADER TOP */}
      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", gap: "12px", flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, fontSize: "15px" }}>Appointments</span>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", position: "relative" }}>
            <button
              onClick={() => setShowCalendarModal(true)}
              style={{
                background: "#eef1fb", color: "#2F398A",
                border: "1.5px solid #c7cef0", borderRadius: "8px",
                padding: "7px 16px", fontSize: "13px", fontWeight: 700, cursor: "pointer",
              }}
            >
              Events
            </button>
            <div ref={bookingFilterRef} style={{ position: "relative" }}>
              <button
                onClick={() => {
                  setBookingDateFromDraft(bookingDateFromFilter);
                  setBookingDateToDraft(bookingDateToFilter);
                  setShowBookingFilterPopover((prev) => !prev);
                }}
                style={{
                  background: showBookingFilterPopover || hasAdvancedBookingFilters ? "#eef1fb" : "#ffffff",
                  color: "#2F398A",
                  border: "1.5px solid #c7cef0",
                  borderRadius: "8px",
                  padding: "7px 16px",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span>Filter</span>
                {(bookingDateFromFilter || bookingDateToFilter) && (
                  <span style={{ width: "8px", height: "8px", borderRadius: "999px", background: "#2F398A", display: "inline-block" }} />
                )}
              </button>

              {showBookingFilterPopover && (
                <div style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 10px)",
                  width: "280px",
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "14px",
                  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.12)",
                  padding: "12px",
                  zIndex: 10001,
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                    <div>
                      <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a" }}>Date Filter</div>
                      <div style={{ fontSize: "10px", color: "#64748b" }}>Show bookings inside a date range</div>
                    </div>
                  </div>

                  <div style={{ display: "grid", gap: "10px" }}>
                    <div>
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "4px" }}>
                        From
                      </div>
                      <input
                        type="date"
                        value={bookingDateFromDraft}
                        onChange={(e) => setBookingDateFromDraft(e.target.value)}
                        style={{
                          width: "100%", border: "1.5px solid #e8edf2", borderRadius: "8px",
                          padding: "8px 10px", fontSize: "13px", outline: "none",
                          boxSizing: "border-box", background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "4px" }}>
                        To
                      </div>
                      <input
                        type="date"
                        value={bookingDateToDraft}
                        onChange={(e) => setBookingDateToDraft(e.target.value)}
                        style={{
                          width: "100%", border: "1.5px solid #e8edf2", borderRadius: "8px",
                          padding: "8px 10px", fontSize: "13px", outline: "none",
                          boxSizing: "border-box", background: "#ffffff",
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginTop: "2px" }}>
                      <button
                        onClick={applyBookingDateFilters}
                        style={{
                          flex: 1,
                          background: "#2F398A",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "8px",
                          padding: "8px 0",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Apply
                      </button>
                      <button
                        onClick={clearBookingDateFilters}
                        style={{
                          flex: 1,
                          background: "#f8fafc",
                          color: "#334155",
                          border: "1.5px solid #e2e8f0",
                          borderRadius: "8px",
                          padding: "8px 0",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button style={{
              background: "#2F398A", color: "#ffffff", border: "none",
              borderRadius: "8px", padding: "7px 16px",
              fontSize: "13px", fontWeight: 700, cursor: "pointer",
            }}>
              + New Booking
            </button>
          </div>
        </div>

        <input type="text"
          placeholder="Search customer, mechanic, service, or status…"
          value={searchText}
          onChange={(e) => { setSearchText(e.target.value); setBookingPage(0); }}
          style={{
            width: "100%", border: "1.5px solid #e8edf2", borderRadius: "8px",
            padding: "8px 12px", fontSize: "14px", outline: "none",
            marginBottom: "1rem", boxSizing: "border-box",
          }}
        />

        <div style={{ marginBottom: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", borderBottom: "1.5px solid #e2e8f0", width: "100%", paddingBottom: "2px" }}>
            {[
              "All",
              "Pending",
              "Confirmed",
              "Ongoing",
              "Completed",
              "Cancelled",
              "Missed",
            ].map((status) => {
              const isActive = bookingStatusFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => { setBookingStatusFilter(status); setBookingPage(0); }}
                  style={{
                    background: "transparent",
                    color: isActive ? "#2F398A" : "#475569",
                    border: "none",
                    borderBottom: isActive ? "3px solid #2F398A" : "3px solid transparent",
                    borderRadius: "0",
                    padding: "10px 2px 9px",
                    fontSize: "12px",
                    fontWeight: 800,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "-2px",
                  }}
                >
                  <span style={{ width: "7px", height: "7px", borderRadius: "999px", background: isActive ? "#2F398A" : "#cbd5e1", display: "inline-block" }} />
                  {status}
                </button>
              );
            })}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "0.65rem", flexWrap: "wrap" }}>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              {filteredBookings.length} booking(s) shown
            </div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Active filter: {bookingStatusFilter}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "1rem", flexWrap: "wrap" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            Showing {filteredBookings.length} of {bookings.length} booking(s)
          </div>
          {/* <button
            onClick={() => {
              setSearchText("");
              setBookingStatusFilter("All");
              setBookingDateFromFilter("");
              setBookingDateToFilter("");
              setBookingPage(0);
            }}
            disabled={!searchText && !hasAdvancedBookingFilters}
            style={{
              background: !searchText && !hasAdvancedBookingFilters ? "#f8fafc" : "#eef1fb",
              color: !searchText && !hasAdvancedBookingFilters ? "#cbd5e1" : "#2F398A",
              border: "1.5px solid #e2e8f0", borderRadius: "8px",
              padding: "7px 14px", fontSize: "12px", fontWeight: 700,
              cursor: !searchText && !hasAdvancedBookingFilters ? "not-allowed" : "pointer",
            }}
          >
            Clear Filters
          </button> */}
        </div>

        {/* TABLE PART */}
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
                  {/* <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    ID
                  </th> */}
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Customer
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Service
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Mechanic
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Date
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Amount
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Status
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookingsLoading && (
                  <tr><td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>Loading bookings...</td></tr>
                )}
                {!bookingsLoading && filteredBookings.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>No results found.</td></tr>
                )}
                {!bookingsLoading && pagedBookings.map((booking) => {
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
                      {/* <td style={{ padding: "12px", color: "#94a3b8", fontSize: "12px", fontWeight: 700 }}>
                        FR{String(bookingSafePage * BOOKING_PER_PAGE + rowIndex + 1).padStart(3, "0")}
                      </td> */}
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
                        <button
                          onClick={() => openBookingEditModal(booking)}
                          style={{
                          background: "#f1f5f9", color: "#374151",
                          border: "1.5px solid #e2e8f0", borderRadius: "6px",
                          padding: "4px 10px", fontSize: "11px", fontWeight: 700,
                          cursor: "pointer", whiteSpace: "nowrap",
                        }}
                        >
                          Edit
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
                    height: "6px", borderRadius: "99px",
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

      {/*STORE CALENDAR MODAL*/}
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
            width: "100%", maxWidth: "900px",
            height: "99vh",
            display: "flex", flexDirection: "column",
            boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
            overflow: "hidden",
          }}>
            {/* Sticky Modal Header */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "18px 24px", borderBottom: "1px solid #f1f5f9", flexShrink: 0,
            }}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Calendar</span>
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

            {/* Modal Body */}
            <div style={{ flex: 1, overflow: "hidden", padding: "16px 24px 20px" } as React.CSSProperties}>
              <div className="calendar-modal-body" style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.25rem" }}>

                {/* Left: Calendar + Upcoming Table */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                  {/* Calendar card */}
                  <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "0.75rem" }}>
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
                          const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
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
                              onClick={() => {
                                if (!isPastDay) {
                                  handleDayClick(day, (entry) => {
                                    setUnavailableInfoModal(entry);
                                    setEditingEntry(null);
                                  });
                                }
                              }}
                              title={isMarkedUnavailable ? "Click to view details" : undefined}
                              style={{
                                height: "32px",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                borderRadius: "6px", fontSize: "11px",
                                fontWeight: (isTodayDay || isRangeStart || isRangeEnd || isIndividuallySelected) ? 700 : 500,
                                cursor, background: bg, color: fg, border,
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

                  {/* Upcoming Unavailable Dates Table */}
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
                    const pageIds    = paged.map((entry) => entry.id);
                    const allPageSelected = paged.length > 0 && paged.every((entry) => selectedUpcomingIds.includes(entry.id));

                    return (
                      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "0.75rem" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                            Upcoming Events
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            {selectedUpcomingIds.length > 0 && (
                              <button
                                onClick={askConfirmDeleteSelectedUpcoming}
                                style={{
                                  background: "#fee2e2",
                                  color: "#991b1b",
                                  border: "1.5px solid #fca5a5",
                                  borderRadius: "8px",
                                  padding: "6px 12px",
                                  fontSize: "11px",
                                  fontWeight: 800,
                                  cursor: "pointer",
                                }}
                              >
                                Delete Selected ({selectedUpcomingIds.length})
                              </button>
                            )}
                            <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                              Page {safePage + 1} of {totalPages}
                            </span>
                          </div>
                        </div>

                        <div style={{ height: "235px", overflowY: "auto", overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                            <thead>
                              <tr style={{ borderBottom: "1.5px solid #f1f5f9" }}>
                                <th style={{ padding: "6px 10px", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap" }}>
                                  <input
                                    type="checkbox"
                                    checked={allPageSelected}
                                    onChange={() => {
                                      setSelectedUpcomingIds((prev) => (
                                        allPageSelected
                                          ? prev.filter((id) => !pageIds.includes(id))
                                          : Array.from(new Set([...prev, ...pageIds]))
                                      ));
                                    }}
                                    style={{ cursor: "pointer" }}
                                  />
                                </th>
                                <th style={{ padding: "6px 10px", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap" }}>
                                  Start Date
                                </th>
                                <th style={{ padding: "6px 10px", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap" }}>
                                  End Date
                                </th>
                                <th style={{ padding: "6px 10px", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap" }}>
                                  Reason
                                </th>
                                <th style={{ padding: "6px 10px", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left", whiteSpace: "nowrap" }}>
                                  Created
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {paged.map((entry) => (
                                <tr
                                  key={entry.id}
                                  style={{
                                    borderBottom: "1px solid #f8fafc",
                                    cursor: "pointer",
                                    background: selectedUpcomingIds.includes(entry.id) ? "#eef1fb" : "#ffffff",
                                  }}
                                  onClick={() => { setUnavailableInfoModal(entry); setEditingEntry(null); }}
                                >
                                  <td style={{ padding: "7px 10px", width: "34px" }}>
                                    <input
                                      type="checkbox"
                                      checked={selectedUpcomingIds.includes(entry.id)}
                                      onClick={(ev) => ev.stopPropagation()}
                                      onChange={() => {
                                        setSelectedUpcomingIds((prev) => (
                                          prev.includes(entry.id)
                                            ? prev.filter((id) => id !== entry.id)
                                            : [...prev, entry.id]
                                        ));
                                      }}
                                      style={{ cursor: "pointer" }}
                                    />
                                  </td>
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
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Pagination Controls */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "10px", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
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

                          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                            {Array.from({ length: totalPages }).map((_, i) => (
                              <div
                                key={i}
                                onClick={() => setUdPage(i)}
                                style={{
                                  width: i === safePage ? "18px" : "6px",
                                  height: "6px", borderRadius: "99px",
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

                {/* Right Panel: Form only */}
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

                  <div style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: "10px", padding: "0.75rem" }}>
                    <div style={{ fontWeight: 700, fontSize: "12px", marginBottom: "8px" }}>
                      Mark Unavailable
                    </div>

                    <div style={{ marginBottom: "8px" }}>
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
                        Selection Mode
                      </div>
                      <select
                        value={selectionMode}
                        onChange={(e) => {
                          setSelectionMode(e.target.value as "dates" | "range");
                          setSelectionStart(null);
                          setSelectionEnd(null);
                          clearSelection();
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
                        const val    = label === "Start Date" ? selectionStart : selectionEnd;
                        const setter = label === "Start Date" ? setSelectionStart : setSelectionEnd;
                        return (
                          <div key={label}>
                            <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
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
                      <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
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
                      <button onClick={() => { clearSelection() }} style={{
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
                    border: "1.5px solid #dbe3ff", borderRadius: "12px",
                    padding: "12px", marginTop: "10px",
                    boxShadow: "0 10px 24px rgba(47, 57, 138, 0.06)",
                  }}>
                    <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a", marginBottom: "6px" }}>
                      Calendar Snapshot
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
                      {[
                        { label: "This Month", value: currentMonthUnavailableCount, note: "blocked dates" },
                        { label: "Draft",      value: selectedDates.length || (selectionStart && selectionEnd ? 2 : selectionStart ? 1 : 0), note: "picked days" },
                        { label: "Upcoming",   value: upcomingUnavailableCount, note: "entries" },
                        { label: "Mode",       value: selectionMode === "dates" ? "Dots" : "Range", note: "current setup" },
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