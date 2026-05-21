import { useEffect, useRef, useState, useCallback, useMemo } from "react";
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
import {
  createAppointment,
  deleteUnavailableDate,
  getAllAppointments,
  getAvailableAppointments,
  updateAppointment,
} from "@/services/appointmentService";
import type { Appointment, BookingTableRow } from "@/types/appointment.type";
import type { StoreUnavailableDate } from "@/types/appointment.type";
import { useCalendar } from "@/hooks/useCalendar";
import toast from "react-hot-toast";
import { getAllUserAccv2 } from "@/services/userService";
import { getAllServices } from "@/services/service.Service";
import type { User } from "@/types/user.types";
import type { Service } from "@/types/services.type";
import {
  formatDateForInput,
  formatDateLabel,
  getImageUrl,
  safeParseISO,
} from "@/utils/Helpers";
import Default from "@/assets/default.jpg";
import Loading from "@/components/Loading";
// import DataPoller from '@/components/DataPoller';
import { 
  Search, 
  Plus, 
  Calendar, 
  Filter as FilterIcon, 
  User as UserIcon, 
  Package, 
  CalendarDays,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatEntryDateLabel = (entry: StoreUnavailableDate): string => {
  if (entry.start_date === entry.end_date) return formatDateLabel(entry.start_date);
  return `${formatDateLabel(entry.start_date)} – ${formatDateLabel(entry.end_date)}`;
};

const BOOKING_PER_PAGE = 8;
const UD_PER_PAGE = 5;
type SelectionMode = "dates" | "range";

const getTodayAtMidnight = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const normalizeBookingStatus = (status?: string | null): string => {
  const normalized = String(status || "Pending").trim().toLowerCase();

  switch (normalized) {
    case "confirmed":
      return "Confirmed";
    case "ongoing":
    case "in progress":
      return "Ongoing";
    case "completed":
      return "Completed";
    case "cancelled":
    case "canceled":
      return "Cancelled";
    case "missed":
      return "Missed";
    default:
      return "Pending";
  }
};

const isSelectionMode = (value: string): value is SelectionMode =>
  value === "dates" || value === "range";

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
const ViewBookings: React.FC = () => {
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
  const [usersById, setUsersById] = useState<Record<number, User>>({});
  
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [bookingToEdit, setBookingToEdit] = useState<BookingTableRow | null>(null);
  
  const [showCreateAppointmentModal, setShowCreateAppointmentModal] = useState(false);
  const [createSaving, setCreateSaving] = useState(false);
  const [serviceOptions, setServiceOptions] = useState<Service[]>([]);
  const [serviceOptionsLoading, setServiceOptionsLoading] = useState(false);
  
  const [createCustomerId, setCreateCustomerId] = useState("");
  const [createServiceId, setCreateServiceId] = useState("");
  const [createMechanicId, setCreateMechanicId] = useState("");
  const [createScheduleDate, setCreateScheduleDate] = useState("");
  const [createScheduleTime, setCreateScheduleTime] = useState("");
  const [createPaymentMethod, setCreatePaymentMethod] = useState("cash");
  
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [timeSlotsLoading, setTimeSlotsLoading] = useState(false);
  const [createCalendarMonth, setCreateCalendarMonth] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const [bookingPage, setBookingPage] = useState(0);
  const [udPage, setUdPage] = useState(0);
  const [hoveredBookingId, setHoveredBookingId] = useState<number | null>(null);
  
  const [selectedMechanicIdInput, setSelectedMechanicIdInput] = useState("");
  const [selectedPaymentStatusInput, setSelectedPaymentStatusInput] = useState("");
  const [selectedStatusInput, setSelectedStatusInput] = useState("");
  const [selectedScheduleDateInput, setSelectedScheduleDateInput] = useState("");
  const [selectedScheduleTimeInput, setSelectedScheduleTimeInput] = useState("");
  const [showEditScheduleCalendar, setShowEditScheduleCalendar] = useState(false);
  const [editScheduleCalendarMonth, setEditScheduleCalendarMonth] = useState(new Date());
  
  const [selectedRowSaving, setSelectedRowSaving] = useState(false);

  const resolveMechanicName = useCallback((mechanicId?: number | null): string => {
    if (mechanicId == null) return "Unassigned";
    const user = usersById[mechanicId];
    if (user) {
      const name = [user.firstname, user.lastname].filter(Boolean).join(" ").trim();
      if (name) return name;
    }
    const mechanic = mechanics.find((item) => item.user_id === mechanicId);
    if (mechanic) {
      const name = [mechanic.firstname, mechanic.lastname].filter(Boolean).join(" ").trim();
      if (name) return name;
    }
    return `Mechanic #${mechanicId}`;
  }, [usersById, mechanics]);

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"save" | "delete" | "bulk-delete" | "update" | "confirm-all" | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmProcessing, setConfirmProcessing] = useState(false);
  const [confirmAllTargetIds, setConfirmAllTargetIds] = useState<number[]>([]);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleteTargetIds, setDeleteTargetIds] = useState<number[]>([]);
  const [selectedUpcomingIds, setSelectedUpcomingIds] = useState<number[]>([]);

  // Unavailable day info modal
  const [unavailableInfoModal, setUnavailableInfoModal] = useState<StoreUnavailableDate | null>(null);
  const [editingEntry, setEditingEntry] = useState<StoreUnavailableDate | null>(null);
  const [editReason, setEditReason] = useState("");
  const bookingFilterRef = useRef<HTMLDivElement | null>(null);
  const filterButtonRef = useRef<HTMLButtonElement | null>(null);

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
    setSelectedDates,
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

  const loadBookings = useCallback(async (isBackground = false): Promise<void> => {
    if (!isBackground) setBookingsLoading(true);
    setBookingsError(null);
    try {
      const response = await getAllAppointments();
      let appointments: Appointment[] = Array.isArray(response?.appointment)
        ? response.appointment
        : [];

      const todayMid = getTodayAtMidnight();

      const overdueAppointments = appointments.filter((appointment) => {
        const scheduleDate = safeParseISO(appointment.schedule_date);
        if (!scheduleDate) return false;

        scheduleDate.setHours(0, 0, 0, 0);
        const status = String(appointment.status || "").trim().toLowerCase();
        if (["completed", "cancelled", "canceled", "missed", "confirmed", "ongoing", "in progress"].includes(status)) return false;

        return isBefore(scheduleDate, todayMid);
      });

      if (overdueAppointments.length > 0) {
        try {
          await Promise.all(
            overdueAppointments.map((appointment) =>
              updateAppointment({
                appointment_id: appointment.appointment_id,
                status: "Missed",
              })
            )
          );

          const overdueIds = new Set(overdueAppointments.map((appointment) => appointment.appointment_id));
          appointments = appointments.map((appointment) => (
            overdueIds.has(appointment.appointment_id)
              ? { ...appointment, status: "Missed" }
              : appointment
          ));
        } catch (error) {
          console.error("Failed to auto-mark overdue appointments as missed:", error);
        }
      }

      const sortedAppointments = [...appointments].sort((a, b) => {
        const aDate = safeParseISO(a.schedule_date);
        const bDate = safeParseISO(b.schedule_date);

        if (!aDate && !bDate) return 0;
        if (!aDate) return 1;
        if (!bDate) return -1;

        aDate.setHours(0, 0, 0, 0);
        bDate.setHours(0, 0, 0, 0);

        const aPast = isBefore(aDate, todayMid);
        const bPast = isBefore(bDate, todayMid);

        if (aPast !== bPast) return aPast ? 1 : -1;

        if (!aPast && !bPast) {
          return aDate.getTime() - bDate.getTime();
        }

        return bDate.getTime() - aDate.getTime();
      });

      const normalizedAppointments = sortedAppointments.map((appointment) => ({
        ...appointment,
        status: normalizeBookingStatus(appointment.status),
      }));

      const mappedBookings: BookingTableRow[] = normalizedAppointments.map((appointment) => {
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
        const customerLastName = appointment.customer_lastname ?? "";
        const customerFullName = `${customerFirstName} ${customerLastName}`.trim() || "Unknown Customer";

        const mechanicFirstName = appointment.mechanic_firstname ?? "";
        const mechanicLastName = appointment.mechanic_lastname ?? "";
        const mechanicFullName = `${mechanicFirstName} ${mechanicLastName}`.trim() || "Unassigned";

        return {
          id: appointment.appointment_id,
          customer: customerFullName,
          service: serviceNames || "No service",
          mechanic: mechanicFullName,
          date: appointment.schedule_date || appointment.created_at || new Date().toISOString(),
          scheduleDate: appointment.schedule_date || "",
          amount: computedTotal,
          status: normalizeBookingStatus(appointment.status),
        };
      });

      const byId = normalizedAppointments.reduce<Record<number, Appointment>>((acc, appointment) => {
        acc[appointment.appointment_id] = appointment;
        return acc;
      }, {});

      setBookings(mappedBookings);
      setAppointmentsById(byId);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      setBookingsError("Failed to load bookings.");
      if (!isBackground) toast.error("Failed to load bookings. Please try again.");
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  // const fetchBackground = useCallback(() => loadBookings(true), [loadBookings]);

  useEffect(() => {
    void loadBookings();
    void loadUnavailableDates();
  }, [loadBookings, loadUnavailableDates]);

  useEffect(() => {
    const fetchMechanics = async (): Promise<void> => {
      try {
        const response = await getAllUserAccv2();
        const accounts: User[] = Array.isArray(response?.data) ? response.data : [];
        const map = accounts.reduce<Record<number, User>>((acc, user) => {
          acc[user.user_id] = user;
          return acc;
        }, {});
        setUsersById(map);
        setMechanics(accounts.filter((user: User) => user.role === "mechanic"));
      } catch (error) {
        console.error("Failed to fetch mechanics:", error);
        setUsersById({});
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
      if (bookingFilterRef.current && !bookingFilterRef.current.contains(target) &&
          filterButtonRef.current && !filterButtonRef.current.contains(target)) {
        setShowBookingFilterPopover(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showBookingFilterPopover]);

  useEffect(() => {
    if (!bookingToEdit) {
      setSelectedMechanicIdInput("");
      setSelectedPaymentStatusInput("");
      setSelectedStatusInput("");
      setSelectedScheduleDateInput("");
      setSelectedScheduleTimeInput("");
      return;
    }

    const selectedAppointment = appointmentsById[bookingToEdit.id];

    setSelectedMechanicIdInput(selectedAppointment?.mechanic_id != null ? String(selectedAppointment.mechanic_id) : "");
    setSelectedPaymentStatusInput((selectedAppointment?.payment_status || "unpaid").toLowerCase());
    setSelectedStatusInput(bookingToEdit.status || "Pending");
    setSelectedScheduleDateInput(
      formatDateForInput(selectedAppointment?.schedule_date || bookingToEdit.date || "")
    );
    setSelectedScheduleTimeInput(selectedAppointment?.schedule_time || "");
    const initialDate = safeParseISO(selectedAppointment?.schedule_date || bookingToEdit.date || "");
    setEditScheduleCalendarMonth(initialDate ?? new Date());
    setShowEditScheduleCalendar(false);
  }, [bookingToEdit, appointmentsById]);

  const saveSelectedRowDetails = async (): Promise<void> => {
    if (!bookingToEdit) return;
    setSelectedRowSaving(true);
    try {
      const requestedMechanicId = selectedMechanicIdInput ? Number(selectedMechanicIdInput) : null;
      const statusToSave =
        selectedPaymentStatusInput === "paid" && selectedStatusInput === "Pending"
          ? "Confirmed"
          : selectedStatusInput;

      const result = await updateAppointment({
        appointment_id: bookingToEdit.id,
        mechanic_id: requestedMechanicId,
        status: statusToSave,
        schedule_date: selectedScheduleDateInput || undefined,
        schedule_time: selectedScheduleTimeInput || undefined,
        payment_status: selectedPaymentStatusInput,
      });

      const updatedStatus = result?.status || statusToSave;
      const updatedScheduleDate = result?.schedule_date || selectedScheduleDateInput;
      const updatedScheduleTime = result?.schedule_time || selectedScheduleTimeInput;
      const updatedMechanicId = requestedMechanicId;
      const updatedMechanicLabel = resolveMechanicName(updatedMechanicId);
      const updatedPaymentStatus = String(result?.payment_status ?? selectedPaymentStatusInput ?? "unpaid").trim().toLowerCase();

      setBookings((prev) => prev.map((item) => (
        item.id === bookingToEdit.id
          ? {
            ...item,
            mechanic: updatedMechanicLabel,
            status: updatedStatus,
            date: updatedScheduleDate || item.date,
            scheduleDate: updatedScheduleDate || item.scheduleDate,
          }
          : item
      )));

      setAppointmentsById((prev) => {
        const existing = prev[bookingToEdit.id];
        return {
          ...prev,
          [bookingToEdit.id]: {
            ...(existing ?? {
              appointment_id: bookingToEdit.id,
              services: [],
            }),
            mechanic_id: updatedMechanicId,
            status: updatedStatus,
            schedule_date: updatedScheduleDate || existing?.schedule_date,
            schedule_time: updatedScheduleTime || existing?.schedule_time,
            payment_status: updatedPaymentStatus,
          },
        };
      });

      setBookingToEdit((prev) => (
        prev
          ? {
              ...prev,
              mechanic: updatedMechanicLabel,
              status: updatedStatus,
              date: updatedScheduleDate || prev.date,
              scheduleDate: updatedScheduleDate || prev.scheduleDate,
            }
          : prev
      ));

      // await loadBookings(true);

      setSelectedPaymentStatusInput(updatedPaymentStatus);
      setSelectedStatusInput(updatedStatus);
      toast.success("Appointments updated successfully!");
      closeBookingEditModal();
    } catch (error) {
      console.error("Failed to update selected booking details:", error);
      toast.error("Failed to update payment/status.");
    } finally {
      setSelectedRowSaving(false);
    }
  };

  const createanAppointment = async (): Promise<void> => {
    setCreateCustomerId("");
    setCreateServiceId("");
    setCreateMechanicId("");
    setCreateScheduleDate("");
    setCreateScheduleTime("");
    setCreatePaymentMethod("cash");
    setAvailableTimeSlots([]);
    setCreateCalendarMonth(new Date());
    try {
      await loadUnavailableDates();
    } catch (error) {
      console.error("Failed to refresh unavailable dates:", error);
    }
    setShowCreateAppointmentModal(true);
  };

  const customerOptions = useMemo(() => 
    Object.values(usersById)
      .filter((user) => user.role === "customer")
      .sort((a, b) => `${a.firstname} ${a.lastname}`.localeCompare(`${b.firstname} ${b.lastname}`)),
  [usersById]);

  useEffect(() => {
    if (!showCreateAppointmentModal || serviceOptions.length > 0) return;
    const loadServiceOptions = async (): Promise<void> => {
      setServiceOptionsLoading(true);
      try {
        const res = await getAllServices();
        setServiceOptions(Array.isArray(res?.services) ? res.services : []);
      } catch (error) {
        console.error("Failed to load services:", error);
        toast.error("Failed to load services.");
      } finally {
        setServiceOptionsLoading(false);
      }
    };
    void loadServiceOptions();
  }, [showCreateAppointmentModal, serviceOptions.length]);

  useEffect(() => {
    if (!showCreateAppointmentModal || !createScheduleDate) {
      setAvailableTimeSlots([]);
      setCreateScheduleTime("");
      return;
    }
    const loadTimeSlots = async (): Promise<void> => {
      setTimeSlotsLoading(true);
      try {
        const res = await getAvailableAppointments(createScheduleDate);
        const slots = Array.isArray(res?.slots)
          ? res.slots.filter((slot) => slot.available).map((slot) => slot.time)
          : [];
        setAvailableTimeSlots(slots);
        setCreateScheduleTime((prev) => (slots.includes(prev) ? prev : ""));
      } catch (error) {
        console.error("Failed to load available time slots:", error);
        toast.error("Failed to load schedule times.");
        setAvailableTimeSlots([]);
      } finally {
        setTimeSlotsLoading(false);
      }
    };
    void loadTimeSlots();
  }, [showCreateAppointmentModal, createScheduleDate]);

  const submitCreateAppointment = async (): Promise<void> => {
    if (!createCustomerId || !createServiceId || !createScheduleDate || !createScheduleTime) {
      toast.error("Please complete all required fields.");
      return;
    }
    const selectedDateBlocked = unavailableDates.some(
      (entry) => createScheduleDate >= entry.start_date && createScheduleDate <= entry.end_date
    );
    if (selectedDateBlocked) {
      toast.error("Selected date is unavailable. Please pick another date.");
      return;
    }
    const selectedService = serviceOptions.find((service) => String(service.service_id) === createServiceId);
    if (!selectedService || selectedService.service_id == null) {
      toast.error("Please select a valid service.");
      return;
    }
    setCreateSaving(true);
    try {
      await createAppointment({
        customer_id: Number(createCustomerId),
        services: [{
          service_id: selectedService.service_id,
          price: Number(selectedService.price || 0),
        }],
        mechanic_id: createMechanicId ? Number(createMechanicId) : undefined,
        schedule_date: createScheduleDate,
        schedule_time: createScheduleTime,
        payment_method: createPaymentMethod,
        status: "Pending",
      });
      await loadBookings();
      setShowCreateAppointmentModal(false);
      toast.success("Appointment created successfully!");
    } catch (error) {
      console.error("Failed to create appointment:", error);
      toast.error("Failed to create appointment.");
    } finally {
      setCreateSaving(false);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const query = searchText.trim().toLowerCase();
      const matchesSearch = !query || (
        booking.customer.toLowerCase().includes(query) ||
        booking.mechanic.toLowerCase().includes(query) ||
        booking.service.toLowerCase().includes(query) ||
        booking.status.toLowerCase().includes(query)
      );
      const matchesStatus = bookingStatusFilter === "All" || normalizeBookingStatus(booking.status) === bookingStatusFilter;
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
  }, [bookings, searchText, bookingStatusFilter, bookingDateFromFilter, bookingDateToFilter]);

  const applyBookingDateFilters = (): void => {
    setBookingDateFromFilter(bookingDateFromDraft);
    setBookingDateToFilter(bookingDateToDraft);
    setBookingPage(0);
    setShowBookingFilterPopover(false);
    toast.success("Date filter applied.");
  };

  const clearBookingDateFilters = (): void => {
    setBookingDateFromDraft("");
    setBookingDateToDraft("");
    setBookingDateFromFilter("");
    setBookingDateToFilter("");
    setBookingPage(0);
    toast.success("Date filter cleared.");
  };

  const bookingTotalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKING_PER_PAGE));
  const bookingSafePage   = Math.min(bookingPage, bookingTotalPages - 1);
  const pagedBookings     = filteredBookings.slice(
    bookingSafePage * BOOKING_PER_PAGE,
    bookingSafePage * BOOKING_PER_PAGE + BOOKING_PER_PAGE
  );

  const udTotalPages = Math.max(1, Math.ceil(unavailableDates.length / UD_PER_PAGE));
  const udSafePage = Math.min(udPage, udTotalPages - 1);
  const pagedUnavailableDates = unavailableDates.slice(
    udSafePage * UD_PER_PAGE,
    udSafePage * UD_PER_PAGE + UD_PER_PAGE
  );

  const pendingShownBookingsCount = filteredBookings.filter((booking) => booking.status === "Pending").length;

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
    } else {
      const finalEnd = selectionEnd ?? selectionStart!;
      message = `Mark ${format(selectionStart!, "MMM d")} - ${format(finalEnd, "MMM d")} as unavailable?`;
    }
    if (reason.trim()) message += `\n\nReason: "${reason.trim()}"`;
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

  const askConfirmUpdate = (entry: StoreUnavailableDate): void => {
    setEditingEntry(entry);
    setConfirmMessage(`Update reason for this entry?`);
    setConfirmAction("update");
    setShowConfirmModal(true);
  };

  const askConfirmAllBookings = (): void => {
    if (pendingShownBookingsCount === 0) {
      toast.error("No pending bookings to confirm.");
      return;
    }
    const pendingIds = filteredBookings
      .filter((booking) => booking.status === "Pending")
      .map((booking) => booking.id);
    setConfirmAllTargetIds(pendingIds);
    setConfirmMessage(`Confirm all ${pendingIds.length} shown booking(s)?`);
    setConfirmAction("confirm-all");
    setShowConfirmModal(true);
  };

  const handleConfirmYes = async (): Promise<void> => {
    if (confirmProcessing) return;

    setConfirmProcessing(true);
    try {
      if (confirmAction === "save") {
        await doSaveUnavailable();
      } else if (confirmAction === "confirm-all") {
        const targetIds = [...confirmAllTargetIds];
        try {
          await Promise.all(targetIds.map((id) => updateAppointment({
            appointment_id: id,
            status: "Confirmed",
          })));
          setBookings((prev) => prev.map((item) => (
            targetIds.includes(item.id) ? { ...item, status: "Confirmed" } : item
          )));
          setAppointmentsById((prev) => {
            const next = { ...prev };
            for (const id of targetIds) {
              const existing = next[id];
              if (existing) next[id] = { ...existing, status: "Confirmed" };
            }
            return next;
          });
          toast.success("Pending bookings confirmed.");
        } catch (error) {
          console.error("Failed to confirm pending bookings:", error);
          toast.error("Failed to confirm pending bookings.");
        }
      } else if (confirmAction === "delete" && deleteTargetId !== null) {
        await doDeleteFromModal(deleteTargetId, () => {
          setUnavailableInfoModal(null);
          setEditingEntry(null);
        });
        toast.success("Successfully removed!");
      } else if (confirmAction === "bulk-delete" && deleteTargetIds.length > 0) {
        try {
          await Promise.all(deleteTargetIds.map((id) => deleteUnavailableDate(id)));
          await loadUnavailableDates();
          setSelectedUpcomingIds([]);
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

      setShowConfirmModal(false);
      setConfirmAllTargetIds([]);
      setConfirmAction(null);
    } finally {
      setConfirmProcessing(false);
    }
  };

  const handleConfirmNo = (): void => {
    if (confirmProcessing) return;
    setShowConfirmModal(false);
    setConfirmAllTargetIds([]);
    setConfirmAction(null);
    setDeleteTargetId(null);
    setDeleteTargetIds([]);
  };

  const openBookingEditModal = (booking: BookingTableRow): void => {
    setBookingToEdit(booking);
  };

  const closeBookingEditModal = (): void => {
    setBookingToEdit(null);
  };

  const openUnavailableInfo = useCallback((entry: StoreUnavailableDate): void => {
    setUnavailableInfoModal(entry);
    setEditReason(entry.reason ?? "");
  }, []);

  const closeUnavailableInfo = (): void => {
    setUnavailableInfoModal(null);
    setEditingEntry(null);
    setEditReason("");
  };

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'pending': return { bg: '#FEF3C7', color: '#92400E' };
      case 'confirmed': return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'ongoing':
      case 'in progress': return { bg: '#F3E8FF', color: '#6B21A8' };
      case 'completed': return { bg: '#D1FAE5', color: '#065F46' };
      case 'cancelled': return { bg: '#FEE2E2', color: '#991B1B' };
      case 'missed': return { bg: '#F3F4F6', color: '#6B7280' };
      default: return { bg: '#F3F4F6', color: '#374151' };
    }
  };

  const getPaymentStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'paid': return { bg: '#D1FAE5', color: '#065F46' };
      case 'unpaid': return { bg: '#FEE2E2', color: '#991B1B' };
      case 'failed': return { bg: '#FEF3C7', color: '#92400E' };
      default: return { bg: '#F3F4F6', color: '#374151' };
    }
  };

  const goToPrevMonth = (): void => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = (): void => setCurrentMonth(addMonths(currentMonth, 1));
  const goToPrevCreateMonth = (): void => setCreateCalendarMonth(subMonths(createCalendarMonth, 1));
  const goToNextCreateMonth = (): void => setCreateCalendarMonth(addMonths(createCalendarMonth, 1));
  const goToPrevEditMonth = (): void => setEditScheduleCalendarMonth(subMonths(editScheduleCalendarMonth, 1));
  const goToNextEditMonth = (): void => setEditScheduleCalendarMonth(addMonths(editScheduleCalendarMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmpties = monthStart.getDay();

  const createMonthStart = startOfMonth(createCalendarMonth);
  const createMonthEnd = endOfMonth(createCalendarMonth);
  const createDaysInMonth = eachDayOfInterval({ start: createMonthStart, end: createMonthEnd });
  const createLeadingEmpties = createMonthStart.getDay();
  const editMonthStart = startOfMonth(editScheduleCalendarMonth);
  const editMonthEnd = endOfMonth(editScheduleCalendarMonth);
  const editDaysInMonth = eachDayOfInterval({ start: editMonthStart, end: editMonthEnd });
  const editLeadingEmpties = editMonthStart.getDay();

  const currentMonthUnavailableCount = unavailableDates.filter((entry) => {
    const rangeStart = safeParseISO(entry.start_date);
    const rangeEnd   = safeParseISO(entry.end_date);
    if (!rangeStart || !rangeEnd) return false;
    return !(isBefore(rangeEnd, monthStart) || isAfter(rangeStart, monthEnd));
  }).length;

  const upcomingUnavailableCount = unavailableDates.filter((entry) => {
    const todayMid = getTodayAtMidnight();
    const rangeEnd = safeParseISO(entry.end_date);
    if (!rangeEnd) return false;
    return !isBefore(rangeEnd, todayMid);
  }).length;

  const isDeleteConfirmAction = confirmAction === "delete" || confirmAction === "bulk-delete";
  const isConfirmAllAction = confirmAction === "confirm-all";
  const ConfirmModalIcon = isConfirmAllAction ? CheckCircle : AlertCircle;
  const confirmModalColor = isDeleteConfirmAction ? "#EF4444" : isConfirmAllAction ? "#16A34A" : "#2563EB";
  const confirmModalIconBg = isDeleteConfirmAction ? "#FEF2F2" : isConfirmAllAction ? "#F0FDF4" : "#EFF6FF";
  const confirmModalTitle = isConfirmAllAction ? "Confirm shown bookings?" : "Are you sure?";
  const confirmButtonText = confirmProcessing
    ? "Processing..."
    : isConfirmAllAction
      ? "Confirm All"
      : "Confirm";
  const todayAtMidnight = getTodayAtMidnight();

  return (
    <div style={styles.container}>
      {/* <DataPoller onPoll={fetchBackground} interval={30000} /> */}

      {/* ── UNIFORM Filter Card ── */}
      <div style={styles.filterCard}>
        <div style={styles.filterGrid}>
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Search</label>
            <div style={styles.searchWrapper}>
              <Search size={18} style={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search bookings..." 
                value={searchText} 
                onChange={e => { setSearchText(e.target.value); setBookingPage(0); }}
                style={styles.searchInput} 
              />
            </div>
          </div>

          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Status</label>
            <select 
              value={bookingStatusFilter} 
              onChange={e => { setBookingStatusFilter(e.target.value); setBookingPage(0); }}
              style={styles.select}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Missed">Missed</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <button 
              ref={filterButtonRef}
              style={{
                ...styles.filterBtn,
                backgroundColor: (bookingDateFromFilter || bookingDateToFilter) ? '#EFF6FF' : '#FFF',
                color: (bookingDateFromFilter || bookingDateToFilter) ? '#2563EB' : '#475569',
              }}
              onClick={() => setShowBookingFilterPopover(!showBookingFilterPopover)}
            >
              <FilterIcon size={16} />
              Date Filter
              {(bookingDateFromFilter || bookingDateToFilter) && <div style={styles.filterDot} />}
            </button>

            {showBookingFilterPopover && (
              <div ref={bookingFilterRef} style={styles.popover}>
                <div style={styles.popoverHeader}>
                  <h3 style={styles.popoverTitle}>Date Range</h3>
                </div>
                <div style={styles.popoverBody}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}><b>From</b>    </label>
                    <input type="date" style={styles.input} value={bookingDateFromDraft} onChange={e => setBookingDateFromDraft(e.target.value)} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}><b>To</b>    </label>
                    <input type="date" style={styles.input} value={bookingDateToDraft} onChange={e => setBookingDateToDraft(e.target.value)} />
                  </div>
                </div>
                <div style={styles.popoverFooter}>
                  <button style={styles.cancelBtnSmall} onClick={clearBookingDateFilters}>Clear</button>
                  <button style={styles.submitBtnSmall} onClick={applyBookingDateFilters}>Apply</button>
                </div>
              </div>
            )}
          </div>

          <button style={styles.secondaryBtn} onClick={() => setShowCalendarModal(true)}>
            <CalendarDays size={18} />
            Events
          </button>
        </div>
      </div>

      {/* ── UNIFORM Main Content Section ── */}
      <div style={styles.mainCard}>
        <div style={styles.cardHeader}>
          <div style={styles.headerTitleGroup}>
            <Calendar size={22} style={{ color: '#2563eb' }} />
            <h2 style={styles.cardTitle}>Appointments ({filteredBookings.length})</h2>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {pendingShownBookingsCount > 0 && (
              <button style={styles.confirmAllBtn} onClick={askConfirmAllBookings}>
                {/* <CheckCircle size={18} /> */}
                Confirm All ({pendingShownBookingsCount})
              </button>
            )}
            <button style={styles.addBtn} onClick={createanAppointment}>
              <Plus size={18} />
              New Appointment
            </button>
          </div>
        </div>

        {bookingsError && <div style={styles.errorBanner}>{bookingsError}</div>}

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Service</th>
                <th style={styles.th}>Mechanic</th>
                <th style={styles.th}>Schedule Date</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookingsLoading ? (
                <Loading variant="table" colSpan={9} message="Loading Appointments..." />
              ) : pagedBookings.length === 0 ? (
                <tr><td colSpan={9} style={styles.loadingCell}>No Appointments found.</td></tr>
              ) : (
                pagedBookings.map((booking) => {
                  const appointment = appointmentsById[booking.id];
                  const currentStatus = booking.status || "Pending";
                  const statusStyle = getStatusStyle(currentStatus);
                  const payStyle = getPaymentStatusStyle(appointment?.payment_status || "unpaid");
                  
                  const customerImage = appointment?.customer_id ? getImageUrl(usersById[appointment.customer_id]?.image_url) : null;
                  const customerImageSrc = customerImage || Default;
                  const isHovered = hoveredBookingId === booking.id;

                  return (
                    <tr 
                      key={booking.id} 
                      style={{
                        ...styles.tableRow,
                        backgroundColor: isHovered ? '#F8FAFC' : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => openBookingEditModal(booking)}
                      onMouseEnter={() => setHoveredBookingId(booking.id)}
                      onMouseLeave={() => setHoveredBookingId(null)}
                    >
                      <td style={styles.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={customerImageSrc} alt="" style={styles.customerImg} />
                          <span style={styles.tdName}>{booking.customer}</span>
                        </div>
                      </td>
                      <td style={styles.tdDesc}>{booking.service}</td>
                      <td style={styles.td}>
                        <span style={styles.categoryBadge}>{booking.mechanic}</span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ fontSize: '13px' }}>{formatDateLabel(booking.date)}</span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ fontSize: '13px' }}>{appointment?.schedule_time || '—'}</span>
                      </td>
                      <td style={styles.tdPrice}>₱{Number(booking.amount).toLocaleString()}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.statusBadge, backgroundColor: payStyle.bg, color: payStyle.color }}>
                          {appointment?.payment_status || "unpaid"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.statusBadge, backgroundColor: statusStyle.bg, color: statusStyle.color }}>
                          {booking.status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button style={styles.viewBtn} onClick={e => { e.stopPropagation(); openBookingEditModal(booking); }}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {bookingTotalPages > 1 && (
          <div style={styles.pagination}>
            <button style={{ ...styles.pageBtn, opacity: bookingSafePage === 0 ? 0.5 : 1 }} onClick={() => setBookingPage(prev => Math.max(0, prev - 1))} disabled={bookingSafePage === 0}>Previous</button>
            <div style={styles.pageNumbers}>
              {Array.from({ length: bookingTotalPages }).map((_, i) => (
                <button key={i} style={{ ...styles.pageNum, backgroundColor: i === bookingSafePage ? '#2563eb' : 'transparent', color: i === bookingSafePage ? '#fff' : '#64748b', borderColor: i === bookingSafePage ? '#2563eb' : '#e2e8f0' }} onClick={() => setBookingPage(i)}>{i + 1}</button>
              ))}
            </div>
            <button style={{ ...styles.pageBtn, opacity: bookingSafePage >= bookingTotalPages - 1 ? 0.5 : 1 }} onClick={() => setBookingPage(prev => Math.min(bookingTotalPages - 1, prev + 1))} disabled={bookingSafePage >= bookingTotalPages - 1}>Next</button>
          </div>
        )}
      </div>

      {/* ── ORIGINAL Events/Availability Modal ── */}
      {showCalendarModal && (
        <div style={styles.modalOverlayOld}>
          <div style={styles.eventsModalContentOld}>
            <div style={styles.modalHeaderOld}>
              <span style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a" }}>Calendar</span>
              <button onClick={() => setShowCalendarModal(false)} style={styles.closeBtnOld}>Close</button>
            </div>
            <div style={styles.modalBodyOld}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.25rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={styles.calendarCardOld}>
                    <div style={styles.calendarNavOld}>
                      <button onClick={goToPrevMonth} style={styles.navBtnOld}>Prev</button>
                      <span style={{ fontWeight: 700, fontSize: "13px" }}>{format(currentMonth, "MMMM yyyy")}</span>
                      <button onClick={goToNextMonth} style={styles.navBtnOld}>Next</button>
                    </div>
                    <div style={styles.calendarGridOld}>
                      {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => <div key={d} style={styles.calendarThOld}>{d}</div>)}
                      {Array.from({ length: leadingEmpties }).map((_, i) => <div key={i} />)}
                      {daysInMonth.map(day => {
                        const isBlocked = isUnavailableDay(day);
                        const isSel = selectedDates.some(d => isSameDay(d, day)) || (selectionStart && selectionEnd && isInSelectionRange(day));
                        const isTod = isToday(day);
                        const isPast = isBefore(day, todayAtMidnight);
                        let bg = "transparent", fg = "#1e293b", border = "1.5px solid transparent";
                        if (isPast) fg = "#cbd5e1";
                        else if (isBlocked) { bg = "#fee2e2"; fg = "#991b1b"; border = "1.5px solid #fca5a5"; }
                        else if (isSel) { bg = "#2F398A"; fg = "#fff"; border = "1.5px solid #2F398A"; }
                        else if (isTod) { border = "1.5px solid #2F398A"; fg = "#2F398A"; }
                        return (
                          <div key={day.toISOString()} onClick={() => !isPast && handleDayClick(day, openUnavailableInfo)} style={{ ...styles.calendarDayOld, background: bg, color: fg, border }}>
                            {format(day, "d")}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div style={styles.calendarCardOld}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <span style={{ fontSize: "13px", fontWeight: 700 }}>Upcoming Events</span>
                      {selectedUpcomingIds.length > 0 && <button onClick={askConfirmDeleteSelectedUpcoming} style={styles.bulkDeleteBtnOld}>Delete Selected ({selectedUpcomingIds.length})</button>}
                    </div>
                    <div style={{ height: "235px", overflowY: "auto" }}>
                      {unavailableLoading && <Loading variant="inline" size="sm" message="Loading unavailable dates..." style={{ padding: "12px 10px", color: "#94a3b8" }} />}
                      {unavailableError && <div style={{ padding: "12px 10px", fontSize: "12px", color: "#b91c1c" }}>{unavailableError}</div>}
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                        <thead>
                          <tr style={{ borderBottom: "1.5px solid #f1f5f9" }}>
                            <th style={styles.udThOld}><input type="checkbox" checked={unavailableDates.length > 0 && selectedUpcomingIds.length === unavailableDates.length} onChange={e => setSelectedUpcomingIds(e.target.checked ? unavailableDates.map(u => u.id) : [])} /></th>
                            <th style={styles.udThOld}>Range</th>
                            <th style={styles.udThOld}>Reason</th>
                            <th style={styles.udThOld}>Created</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedUnavailableDates.map(entry => (
                            <tr key={entry.id} style={{ borderBottom: "1px solid #f8fafc", background: selectedUpcomingIds.includes(entry.id) ? "#eef1fb" : "#fff" }} onClick={() => openUnavailableInfo(entry)}>
                              <td style={{ padding: "7px 10px" }}><input type="checkbox" checked={selectedUpcomingIds.includes(entry.id)} onClick={e => e.stopPropagation()} onChange={() => setSelectedUpcomingIds(prev => prev.includes(entry.id) ? prev.filter(id => id !== entry.id) : [...prev, entry.id])} /></td>
                              <td style={{ padding: "7px 10px", fontWeight: 600 }}>{formatDateLabel(entry.start_date)} - {formatDateLabel(entry.end_date)}</td>
                              <td style={{ padding: "7px 10px", color: entry.reason ? "#475569" : "#cbd5e1" }}>{entry.reason || "—"}</td>
                              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{new Date(entry.created_at).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {udTotalPages > 1 && (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "10px" }}>
                        <button
                          style={{ ...styles.pageBtn, padding: "6px 10px", opacity: udSafePage === 0 ? 0.5 : 1 }}
                          onClick={() => setUdPage((prev) => Math.max(0, prev - 1))}
                          disabled={udSafePage === 0}
                        >
                          Prev
                        </button>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {Array.from({ length: udTotalPages }).map((_, i) => (
                            <button
                              key={i}
                              style={{
                                ...styles.pageNum,
                                width: "28px",
                                height: "28px",
                                backgroundColor: i === udSafePage ? "#2563eb" : "transparent",
                                color: i === udSafePage ? "#fff" : "#64748b",
                                borderColor: i === udSafePage ? "#2563eb" : "#e2e8f0",
                              }}
                              onClick={() => setUdPage(i)}
                            >
                              {i + 1}
                            </button>
                          ))}
                        </div>
                        <button
                          style={{ ...styles.pageBtn, padding: "6px 10px", opacity: udSafePage >= udTotalPages - 1 ? 0.5 : 1 }}
                          onClick={() => setUdPage((prev) => Math.min(udTotalPages - 1, prev + 1))}
                          disabled={udSafePage >= udTotalPages - 1}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
                  <div style={styles.infoBoxOld}>
                    {selectionMode === "range" ? "Click a date to set start. Click again to set end." : "Select dates mode: toggle then save."}
                  </div>
                  <div style={styles.setupCardOld}>
                    <div style={{ fontWeight: 700, fontSize: "12px", marginBottom: "8px" }}>Mark Unavailable</div>
                    <div style={{ marginBottom: "8px" }}>
                      <label style={styles.formLabelSmall}>Selection Mode</label>
                      <select value={selectionMode} onChange={e => {
                        if (isSelectionMode(e.target.value)) {
                          setSelectionMode(e.target.value);
                          setSelectionStart(null);
                          setSelectionEnd(null);
                          setSelectedDates([]);
                          setReason("");
                        }
                      }} style={styles.setupInputOld}>
                        <option value="dates">Select Dates</option>
                        <option value="range">Range (Start / End)</option>
                      </select>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px", opacity: selectionMode === "dates" ? 0.5 : 1 }}>
                      {["Start Date", "End Date"].map(label => (
                        <div key={label}>
                          <label style={styles.formLabelSmall}>{label}</label>
                          <input type="date" value={(label === "Start Date" ? selectionStart : selectionEnd) ? format(label === "Start Date" ? selectionStart! : selectionEnd!, "yyyy-MM-dd") : ""} onChange={e => (label === "Start Date" ? setSelectionStart : setSelectionEnd)(parseISO(e.target.value))} disabled={selectionMode === "dates"} style={styles.setupInputOld} />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginBottom: "8px" }}>
                      <label style={styles.formLabelSmall}>Reason</label>
                      <input type="text" placeholder="e.g. Holiday" value={reason} onChange={e => setReason(e.target.value)} style={styles.setupInputOld} />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={askConfirmSave} disabled={saving} style={styles.saveBtnOldSmall}>{saving ? <Loading variant="button" size="sm" message="Saving..." /> : "Save"}</button>
                      <button onClick={clearSelection} style={styles.clearBtnOldSmall}>Clear</button>
                    </div>
                  </div>

                  <div style={styles.snapshotCardOld}>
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
                        <div key={item.label} style={styles.snapshotItemOld}>
                          <div style={styles.snapshotLabelOld}>{item.label}</div>
                          <div style={styles.snapshotValueOld}>{item.value}</div>
                          <div style={styles.snapshotNoteOld}>{item.note}</div>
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

      {/* ── ORIGINAL New Appointment Modal ── */}
      {showCreateAppointmentModal && (
        <div style={styles.modalOverlayOld}>
          <div style={styles.createModalContentOld}>
            <div style={{ fontWeight: 800, fontSize: "16px", color: "#0f172a", marginBottom: "10px" }}>Create New Appointment</div>
            <div style={{ display: "grid", gap: "10px", marginBottom: "16px" }}>
              <div>
                <label style={styles.formLabelSmall}>Customer</label>
                <select value={createCustomerId} onChange={e => setCreateCustomerId(e.target.value)} style={styles.setupInputOld}>
                  <option value="">Select customer</option>
                  {customerOptions.map(u => <option key={u.user_id} value={u.user_id}>{u.firstname} {u.lastname}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.formLabelSmall}>Service</label>
                <select value={createServiceId} onChange={e => setCreateServiceId(e.target.value)} disabled={serviceOptionsLoading} style={styles.setupInputOld}>
                  <option value="">{serviceOptionsLoading ? "Loading..." : "Select service"}</option>
                  {serviceOptions.map(s => <option key={s.service_id} value={s.service_id}>{s.name} - ₱{Number(s.price || 0).toLocaleString()}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.formLabelSmall}>Mechanic</label>
                <select value={createMechanicId} onChange={e => setCreateMechanicId(e.target.value)} style={styles.setupInputOld}>
                  <option value="">Unassigned</option>
                  {mechanics.map(m => <option key={m.user_id} value={m.user_id}>{m.firstname} {m.lastname}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.formLabelSmall}>Schedule Date</label>
                <div style={styles.createCalCardOld}>
                  <div style={styles.createCalHeaderOld}>
                    <button onClick={goToPrevCreateMonth} style={styles.navBtnSmallOld}>Prev</button>
                    <span style={{ fontSize: "12px", fontWeight: 700 }}>{format(createCalendarMonth, "MMMM yyyy")}</span>
                    <button onClick={goToNextCreateMonth} style={styles.navBtnSmallOld}>Next</button>
                  </div>
                  <div style={styles.calendarGridOld}>
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <div key={d} style={styles.calendarThOld}>{d}</div>)}
                    {Array.from({ length: createLeadingEmpties }).map((_, i) => <div key={i} />)}
                    {createDaysInMonth.map(day => {
                      const isPast = isBefore(day, todayAtMidnight);
                      const isBlocked = isUnavailableDay(day);
                      const isSel = createScheduleDate === format(day, "yyyy-MM-dd");
                      const isTod = isToday(day);
                      
                      let bg = "transparent", fg = "#1e293b", border = "1.5px solid transparent";
                      
                      if (isBlocked) { 
                        bg = "#fee2e2"; fg = "#991b1b"; border = "1.5px solid #fca5a5"; 
                      } else if (isPast) { 
                        fg = "#cbd5e1"; 
                      } else if (isSel) { 
                        bg = "#2F398A"; fg = "#fff"; border = "1.5px solid #2F398A"; 
                      } else if (isTod) {
                        border = "1.5px solid #2F398A"; fg = "#2F398A";
                      }

                      return (
                        <div key={day.toISOString()} onClick={() => !isPast && !isBlocked && setCreateScheduleDate(format(day, "yyyy-MM-dd"))} style={{ ...styles.createCalDayOld, background: bg, color: fg, border }}>
                          {format(day, "d")}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div>
                <label style={styles.formLabelSmall}>Schedule Time</label>
                <select value={createScheduleTime} onChange={e => setCreateScheduleTime(e.target.value)} disabled={!createScheduleDate || timeSlotsLoading} style={styles.setupInputOld}>
                  <option value="">{!createScheduleDate ? "Select date first" : timeSlotsLoading ? "Loading..." : "Select time"}</option>
                  {availableTimeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.formLabelSmall}>Payment Method</label>
                <select value={createPaymentMethod} onChange={e => setCreatePaymentMethod(e.target.value)} style={styles.setupInputOld}>
                  <option value="cash">Cash</option>
                  <option value="gcash">GCash</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button onClick={() => setShowCreateAppointmentModal(false)} style={styles.modalCancelBtnOld}>Close</button>
              <button onClick={submitCreateAppointment} disabled={createSaving} style={styles.modalSubmitBtnOld}>{createSaving ? <Loading variant="button" size="sm" message="Creating..." /> : "Create Appointment"}</button>
            </div>
          </div>
        </div>
      )}

      {/* SaaS Appointments Edit Modal */}
      {bookingToEdit && (
        <div style={styles.saeModalOverlay} onClick={closeBookingEditModal}>
          <div style={styles.saeModalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.saeModalHeader}>
              <div>
                <h3 style={styles.saeModalTitle}>Edit Appointments</h3>
                <p style={styles.saeModalSubtitle}>ID: #{appointmentsById[bookingToEdit.id]?.appointment_id || bookingToEdit.id}</p>
              </div>
            </div>
            <div style={styles.saeModalBody}>
              <div style={styles.saeModalGrid}>
                <div style={styles.saeDetailSection}>
                  <label style={styles.saeLabel}>Customer</label>
                  <div style={styles.saeDetailValueContainer}><UserIcon size={16} style={styles.saeDetailIcon} /><span style={styles.saeDetailValue}>{bookingToEdit.customer}</span></div>
                </div>
                <div style={styles.saeDetailSection}>
                  <label style={styles.saeLabel}>Mechanic</label>
                  <select
                    style={styles.saeInput}
                    value={selectedMechanicIdInput}
                    onChange={e => setSelectedMechanicIdInput(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {mechanics.map(m => <option key={m.user_id} value={m.user_id}>{m.firstname} {m.lastname}</option>)}
                  </select>
                </div>
                <div style={{ ...styles.saeDetailSection, position: 'relative', overflow: 'visible' }}>
                  <label style={styles.saeLabel}>Date</label>
                  <button
                    type="button"
                    style={{ ...styles.saeInput, textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => setShowEditScheduleCalendar((prev) => !prev)}
                  >
                    {selectedScheduleDateInput ? formatDateLabel(selectedScheduleDateInput) : "Select date"}
                  </button>
                  {showEditScheduleCalendar && (
                    <div style={{ ...styles.rowCalendarPopover, position: 'absolute', top: 'calc(100% + 8px)', left: 0, width: '100%', zIndex: 30 }}>
                      <div style={styles.rowCalendarHeader}>
                        <button onClick={goToPrevEditMonth} style={styles.rowCalNavBtn}>Prev</button>
                        <span style={{ fontSize: '11px', fontWeight: 700 }}>{format(editScheduleCalendarMonth, 'MMMM yyyy')}</span>
                        <button onClick={goToNextEditMonth} style={styles.rowCalNavBtn}>Next</button>
                      </div>
                      <div style={styles.rowCalGridHeaders}>
                        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i} style={styles.rowCalTh}>{d}</div>)}
                      </div>
                      <div style={styles.rowCalGrid}>
                        {Array.from({ length: editLeadingEmpties }).map((_, i) => <div key={i} />)}
                        {editDaysInMonth.map(day => {
                          const isBlocked = isUnavailableDay(day);
                          const isSel = format(day, 'yyyy-MM-dd') === selectedScheduleDateInput;
                          const isTod = isToday(day);
                          const isPast = isBefore(day, todayAtMidnight);

                          let bg = 'transparent', fg = '#1e293b', border = '1.5px solid transparent';

                          if (isBlocked) {
                            bg = '#fee2e2'; fg = '#991b1b'; border = '1.5px solid #fca5a5';
                          } else if (isPast) {
                            fg = '#cbd5e1';
                          } else if (isSel) {
                            bg = '#2F398A'; fg = '#fff'; border = '1.5px solid #2F398A';
                          } else if (isTod) {
                            border = '1.5px solid #2F398A'; fg = '#2F398A';
                          }

                          return (
                            <div
                              key={day.toISOString()}
                              style={{ ...styles.rowCalDay, backgroundColor: bg, color: fg, border }}
                              onClick={() => !isPast && !isBlocked && (setSelectedScheduleDateInput(format(day, 'yyyy-MM-dd')), setShowEditScheduleCalendar(false))}
                            >
                              {format(day, 'd')}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div style={styles.saeDetailSection}>
                  <label style={styles.saeLabel}>Time</label>
                  <input
                    type="time"
                    style={styles.saeInput}
                    value={selectedScheduleTimeInput}
                    onChange={e => setSelectedScheduleTimeInput(e.target.value)}
                  />
                </div>
                <div style={styles.saeDetailSection}>
                  <label style={styles.saeLabel}>Payment Status</label>
                  <select
                    style={styles.saeInput}
                    value={selectedPaymentStatusInput}
                    onChange={e => {
                      setSelectedPaymentStatusInput(e.target.value);
                      if (e.target.value === "paid" && selectedStatusInput === "Pending") setSelectedStatusInput("Confirmed");
                    }}
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div style={styles.saeDetailSection}>
                  <label style={styles.saeLabel}>Status</label>
                  <select
                    style={styles.saeInput}
                    value={selectedStatusInput}
                    onChange={e => setSelectedStatusInput(e.target.value)}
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
              <div style={styles.saeDetailSection}>
                <label style={styles.saeLabel}>Services Picked</label>
                <div style={styles.saeServicesList}>
                  {(appointmentsById[bookingToEdit.id]?.services ?? []).map((s, idx) => (
                    <div key={idx} style={styles.saeServiceItem}><Package size={14} style={{ color: '#94A3B8' }} /><span style={{ flex: 1 }}>{s.service_name}</span><span style={{ fontWeight: 700 }}>₱{Number(s.price).toLocaleString()}</span></div>
                  ))}
                  {(!appointmentsById[bookingToEdit.id]?.services?.length) && <div style={styles.saeServiceItem}>{bookingToEdit.service}</div>}
                </div>
              </div>
            </div>
            <div style={styles.saeModalFooter}>
              <button style={styles.saeCancelBtn} onClick={closeBookingEditModal}>Cancel</button>
              <button style={styles.saeSubmitBtn} onClick={saveSelectedRowDetails} disabled={selectedRowSaving}>
                {selectedRowSaving ? <Loading variant="button" size="sm" message="Saving..." /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unavailable Date Detail Modal */}
      {unavailableInfoModal && (
        <div style={styles.saeModalOverlay} onClick={closeUnavailableInfo}>
          <div style={styles.saeModalContentSmall} onClick={e => e.stopPropagation()}>
            <div style={styles.saeModalHeader}>
              <div>
                <h3 style={styles.saeModalTitle}>Unavailable Date</h3>
                <p style={styles.saeModalSubtitle}>{formatEntryDateLabel(unavailableInfoModal)}</p>
              </div>
            </div>
            <div style={styles.saeModalBody}>
              <div style={styles.saeDetailSection}>
                <label style={styles.saeLabel}>Range</label>
                <div style={styles.saeDetailValueContainer}>
                  <span style={styles.saeDetailValue}>{formatEntryDateLabel(unavailableInfoModal)}</span>
                </div>
              </div>
              <div style={styles.saeDetailSection}>
                <label style={styles.saeLabel}>Created</label>
                <div style={styles.saeDetailValueContainer}>
                  <span style={styles.saeDetailValue}>
                    {new Date(unavailableInfoModal.created_at).toLocaleDateString("en-PH", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
              <div style={styles.saeDetailSection}>
                <label style={styles.saeLabel}>Reason</label>
                <input
                  type="text"
                  style={styles.saeInput}
                  value={editReason}
                  onChange={e => setEditReason(e.target.value)}
                  placeholder="e.g. Holiday"
                />
              </div>
            </div>
            <div style={styles.saeModalFooter}>
              <button style={styles.saeCancelBtn} onClick={closeUnavailableInfo}>Close</button>
              <button
                style={{ ...styles.saeCancelBtn, color: '#991b1b', borderColor: '#fecaca', backgroundColor: '#fef2f2' }}
                onClick={() => askConfirmDeleteFromModal(unavailableInfoModal)}
              >
                Delete
              </button>
              <button
                style={styles.saeSubmitBtn}
                onClick={() => {
                  askConfirmUpdate(unavailableInfoModal);
                }}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <div style={styles.saeModalOverlay} onClick={handleConfirmNo}>
          <div style={styles.saeModalContentSmall} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: confirmModalIconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <ConfirmModalIcon size={24} style={{ color: confirmModalColor }} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{confirmModalTitle}</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#64748B', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{confirmMessage}</p>
            </div>
            <div style={styles.saeModalFooter}>
              <button style={{ ...styles.saeCancelBtn, opacity: confirmProcessing ? 0.6 : 1 }} onClick={handleConfirmNo} disabled={confirmProcessing}>Cancel</button>
              <button style={{ ...styles.saeSubmitBtn, backgroundColor: confirmModalColor, opacity: confirmProcessing ? 0.75 : 1 }} onClick={handleConfirmYes} disabled={confirmProcessing}>{confirmButtonText}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Styles
───────────────────────────────────────────── */
const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  },
  
  /* Filter Card (Uniform) */
  filterCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
  },
  filterGrid: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
  },
  filterItem: {
    flex: '1',
    minWidth: '200px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#94a3b8',
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 40px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
  },
  select: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#fff',
  },
  filterBtn: {
    padding: '10px 20px',
    backgroundColor: '#fff',
    color: '#475569',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  filterDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#2563eb',
  },
  secondaryBtn: {
    padding: '10px 20px',
    backgroundColor: '#EFF6FF',
    color: '#2563EB',
    border: '1.5px solid #DBEAFE',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  /* Main Card (Uniform) */
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
  },
  addBtn: {
    padding: '10px 20px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)',
  },
  confirmAllBtn: {
    padding: '10px 20px',
    backgroundColor: '#F0FDF4',
    color: '#166534',
    border: '1px solid #BBF7D0',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  errorBanner: {
    padding: '12px 16px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
    border: '1px solid #fecaca',
  },

  /* Table (Uniform) */
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    borderBottom: '1px solid #f1f5f9',
  },
  th: {
    textAlign: 'left',
    padding: '16px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tableRow: {
    borderBottom: '1px solid #f1f5f9',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '16px',
    fontSize: '14px',
    color: '#475569',
  },
  tdName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1e293b',
  },
  tdDesc: {
    padding: '16px',
    fontSize: '14px',
    color: '#64748b',
    maxWidth: '150px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  tdPrice: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 700,
    color: '#1e293b',
  },
  customerImg: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  categoryBadge: {
    padding: '4px 10px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
  statusBadge: {
    display: 'inline-flex',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 700,
    textTransform: 'capitalize',
  },
  viewBtn: {
    padding: '6px 14px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  loadingCell: {
    padding: '40px',
    textAlign: 'center',
    color: '#94a3b8',
  },
  tableSelect: {
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid #2563EB',
    fontSize: '12px',
    width: '100%',
  },
  tableInput: {
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid #2563EB',
    fontSize: '12px',
    width: '100%',
  },
  tableDateBtn: {
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid #2563EB',
    fontSize: '12px',
    width: '100%',
    textAlign: 'left',
    backgroundColor: '#fff',
  },

  /* Pagination (Uniform) */
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '20px',
    marginTop: '20px',
    borderTop: '1px solid #f1f5f9',
  },
  pageNumbers: {
    display: 'flex',
    gap: '8px',
  },
  pageBtn: {
    padding: '8px 16px',
    backgroundColor: '#fff',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
  },
  pageNum: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    border: '1.5px solid #e2e8f0',
    cursor: 'pointer',
  },

  /* Popover (Uniform) */
  popover: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: '280px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    border: '1px solid #e2e8f0',
    zIndex: 50,
    padding: '16px',
  },
  popoverHeader: {
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #f1f5f9',
  },
  popoverTitle: {
    fontSize: '14px',
    fontWeight: 700,
    margin: 0,
  },
  popoverBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  popoverFooter: {
    marginTop: '16px',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  submitBtnSmall: {
    padding: '6px 12px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
  },
  cancelBtnSmall: {
    padding: '6px 12px',
    backgroundColor: '#f8fafc',
    color: '#475569',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
  },

  /* ── ORIGINAL MODAL STYLES (Restored) ── */
  modalOverlayOld: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 9997, padding: "16px",
  },
  eventsModalContentOld: {
    background: "#ffffff", borderRadius: "16px",
    width: "100%", maxWidth: "900px", height: "99vh",
    display: "flex", flexDirection: "column",
    boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
    overflow: "hidden",
  },
  modalHeaderOld: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "18px 24px", borderBottom: "1px solid #f1f5f9",
  },
  closeBtnOld: {
    background: "#f1f5f9", border: "none", borderRadius: "8px",
    padding: "6px 14px", fontSize: "13px", fontWeight: 700,
    color: "#374151", cursor: "pointer",
  },
  modalBodyOld: {
    flex: 1, overflowY: "auto", padding: "16px 24px 20px"
  },
  calendarCardOld: {
    background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "0.75rem"
  },
  calendarNavOld: {
    display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px"
  },
  navBtnOld: {
    background: "none", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "4px 12px", fontSize: "13px", cursor: "pointer",
  },
  calendarGridOld: {
    display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px"
  },
  calendarThOld: {
    textAlign: "center", fontSize: "10px", fontWeight: 700, color: "#94a3b8", padding: "2px 0"
  },
  calendarDayOld: {
    height: "32px", display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: "6px", fontSize: "11px", cursor: "pointer",
  },
  infoBoxOld: {
    background: "#eef1fb", border: "1.5px solid #c7cef0", borderRadius: "8px", padding: "8px 12px", fontSize: "11px", color: "#2F398A", marginBottom: "0.75rem", lineHeight: 1.5,
  },
  setupCardOld: {
    background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: "10px", padding: "0.75rem"
  },
  formLabelSmall: {
    fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "#94a3b8", marginBottom: "3px", display: "block"
  },
  setupInputOld: {
    width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "6px 8px", fontSize: "12px", background: "#ffffff",
  },
  saveBtnOldSmall: {
    flex: 1, background: "#2F398A", color: "#ffffff", border: "none", borderRadius: "8px", padding: "8px 20px", fontSize: "13px", fontWeight: 700, cursor: "pointer",
  },
  clearBtnOldSmall: {
    background: "#ffffff", color: "#374151", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 16px", fontSize: "13px", cursor: "pointer",
  },
  bulkDeleteBtnOld: {
    background: "#fee2e2", color: "#991b1b", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "6px 12px", fontSize: "11px", fontWeight: 800, cursor: "pointer",
  },
  udThOld: {
    padding: "6px 10px", fontSize: "10px", fontWeight: 700, color: "#94a3b8", textAlign: "left"
  },
  createModalContentOld: {
    background: "#ffffff", borderRadius: "16px", padding: "24px 28px", maxWidth: "560px", width: "100%", maxHeight: "86vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  createCalCardOld: {
    border: "1.5px solid #e2e8f0", borderRadius: "10px", padding: "10px", background: "#ffffff"
  },
  createCalHeaderOld: {
    display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px"
  },
  navBtnSmallOld: {
    background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: "6px", padding: "2px 8px", fontSize: "11px", cursor: "pointer",
  },
  createCalDayOld: {
    height: "30px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "6px", fontSize: "11px", cursor: "pointer",
  },
  modalCancelBtnOld: {
    background: "#f1f5f9", color: "#374151", border: "none", borderRadius: "8px", padding: "9px 16px", fontWeight: 700, fontSize: "13px", cursor: "pointer",
  },
  modalSubmitBtnOld: {
    background: "#2F398A", color: "#ffffff", border: "none", borderRadius: "8px", padding: "9px 16px", fontWeight: 700, fontSize: "13px", cursor: "pointer",
  },

  /* SaaS Design for other modals (Keep modern for consistency) */
  saeModalOverlay: {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px',
  },
  saeModalContent: {
    backgroundColor: '#fff', borderRadius: '24px', width: '100%', maxWidth: '550px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  saeModalContentSmall: {
    backgroundColor: '#fff', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  saeModalHeader: {
    padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  saeModalTitle: {
    margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b',
  },
  saeModalSubtitle: {
    margin: '4px 0 0', fontSize: '13px', color: '#94a3b8',
  },
  saeCloseBtn: {
    background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
  },
  saeModalBody: {
    padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px',
  },
  saeModalGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px',
  },
  saeLabel: {
    fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px',
  },
  saeInput: {
    padding: '10px 12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc',
  },
  saeModalFooter: {
    padding: '24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#f8fafc', borderBottomLeftRadius: '24px', borderBottomRightRadius: '24px',
  },
  saeCancelBtn: {
    padding: '10px 24px', backgroundColor: '#fff', color: '#475569', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
  },
  saeSubmitBtn: {
    padding: '10px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
  },
  saeDetailSection: {
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  saeDetailValueContainer: {
    display: 'flex', alignItems: 'center', padding: '10px 16px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F2', borderRadius: '12px',
  },
  saeDetailIcon: {
    color: '#94A3B8', marginRight: '12px',
  },
  saeDetailValue: {
    fontSize: '14px', color: '#334155', fontWeight: 500,
  },
  saeServicesList: {
    display: 'flex', flexDirection: 'column', gap: '8px',
  },
  saeServiceItem: {
    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F2', borderRadius: '12px', fontSize: '14px',
  },

  snapshotCardOld: {
    background: "linear-gradient(180deg, #f8fafc 0%, #eef1fb 100%)",
    border: "1.5px solid #dbe3ff",
    borderRadius: "12px",
    padding: "12px",
    marginTop: "10px",
    boxShadow: "0 10px 24px rgba(47, 57, 138, 0.06)",
  },
  snapshotItemOld: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "8px 10px"
  },
  snapshotLabelOld: {
    fontSize: "10px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#94a3b8",
    fontWeight: 700,
    marginBottom: "3px"
  },
  snapshotValueOld: {
    fontSize: "15px",
    fontWeight: 800,
    color: "#2F398A",
    lineHeight: 1.1
  },
  snapshotNoteOld: {
    fontSize: "10px",
    color: "#64748b",
    marginTop: "2px"
  },
  /* Row Calendar Popover */
  rowCalendarPopover: {
    position: "absolute", top: "calc(100% + 6px)", left: 0, width: "270px", background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: "10px", boxShadow: "0 16px 36px rgba(15, 23, 42, 0.12)", padding: "8px", zIndex: 10005,
  },
  rowCalendarHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px"
  },
  rowCalNavBtn: {
    background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "2px 8px", fontSize: "10px", cursor: "pointer"
  },
  rowCalGridHeaders: {
    display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px"
  },
  rowCalTh: {
    textAlign: "center", fontSize: "9px", fontWeight: 700, color: "#94a3b8"
  },
  rowCalGrid: {
    display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px"
  },
  rowCalDay: {
    height: "24px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "5px", fontSize: "10px", cursor: "pointer", border: "1px solid transparent"
  }
};

export default ViewBookings;
