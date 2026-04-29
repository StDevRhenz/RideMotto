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
  formatDateLabelLong,
  // resolveImageUrl,
  getImageUrl,
  safeParseISO,
} from "@/utils/Helpers";
import Default from "@/assets/default.jpg"

const formatDateTimeLabel = (dateString?: string | null): string => {
  const parsedDate = safeParseISO(dateString);
  if (!parsedDate) return "—";
  return parsedDate.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatEntryDateLabel = (entry: StoreUnavailableDate): string => {
  if (entry.start_date === entry.end_date) return formatDateLabel(entry.start_date);
  return `${formatDateLabel(entry.start_date)} – ${formatDateLabel(entry.end_date)}`;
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
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [selectedServiceNameInput, setSelectedServiceNameInput] = useState("");
  const [selectedMechanicIdInput, setSelectedMechanicIdInput] = useState("");
  const [selectedPaymentStatusInput, setSelectedPaymentStatusInput] = useState("");
  const [selectedStatusInput, setSelectedStatusInput] = useState("");
  const [selectedScheduleDateInput, setSelectedScheduleDateInput] = useState("");
  const [selectedScheduleTimeInput, setSelectedScheduleTimeInput] = useState("");
  const [showRowScheduleCalendar, setShowRowScheduleCalendar] = useState(false);
  const [rowScheduleCalendarMonth, setRowScheduleCalendarMonth] = useState(new Date());
  const [selectedRowSaving, setSelectedRowSaving] = useState(false);
  const [hasSelectedRowChanges, setHasSelectedRowChanges] = useState(false);
  const selectedBooking = selectedBookingId != null
    ? bookings.find((item) => item.id === selectedBookingId) ?? null
    : null;

  const resolveMechanicName = (mechanicId?: number | null): string => {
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
  };

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"save" | "delete" | "bulk-delete" | "update" | "confirm-all" | null>(null);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmAllTargetIds, setConfirmAllTargetIds] = useState<number[]>([]);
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

  const loadBookings = async (): Promise<void> => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const response = await getAllAppointments();
      let appointments: Appointment[] = Array.isArray(response?.appointment)
        ? response.appointment
        : [];

      const todayMid = new Date();
      todayMid.setHours(0, 0, 0, 0);

      const overdueAppointments = appointments.filter((appointment) => {
        const scheduleDate = safeParseISO(appointment.schedule_date);
        if (!scheduleDate) return false;

        scheduleDate.setHours(0, 0, 0, 0);
        const status = String(appointment.status || "").trim();
        if (["Completed", "Cancelled", "Missed"].includes(status)) return false;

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

      const mappedBookings: BookingTableRow[] = sortedAppointments.map((appointment) => {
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
          status: appointment.status || "Pending",
        };
      });

      const byId = sortedAppointments.reduce<Record<number, Appointment>>((acc, appointment) => {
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

  useEffect(() => {
    void loadBookings();
  }, []);

  useEffect(() => {
    void loadUnavailableDates();
  }, []);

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
      if (bookingFilterRef.current && !bookingFilterRef.current.contains(target)) {
        setShowBookingFilterPopover(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showBookingFilterPopover]);

  useEffect(() => {
    if (selectedBookingId == null) {
      setSelectedServiceNameInput("");
      setSelectedMechanicIdInput("");
      setSelectedPaymentStatusInput("");
      setSelectedStatusInput("");
      setSelectedScheduleDateInput("");
      setSelectedScheduleTimeInput("");
      setShowRowScheduleCalendar(false);
      setRowScheduleCalendarMonth(new Date());
      setHasSelectedRowChanges(false);
      return;
    }

    const selectedRow = bookings.find((item) => item.id === selectedBookingId);
    const selectedAppointment = selectedRow ? appointmentsById[selectedRow.id] : undefined;

    setSelectedServiceNameInput(selectedRow?.service || "");
    setSelectedMechanicIdInput(selectedAppointment?.mechanic_id != null ? String(selectedAppointment.mechanic_id) : "");
    setSelectedPaymentStatusInput((selectedAppointment?.payment_status || "unpaid").toLowerCase());
    setSelectedStatusInput(selectedRow?.status || "Pending");
    setSelectedScheduleDateInput(
      formatDateForInput(selectedAppointment?.schedule_date || selectedRow?.date || "")
    );
    setSelectedScheduleTimeInput(selectedAppointment?.schedule_time || "");
    const initialDate = safeParseISO(selectedAppointment?.schedule_date || selectedRow?.date || "");
    setRowScheduleCalendarMonth(initialDate ?? new Date());
    setShowRowScheduleCalendar(false);
    setHasSelectedRowChanges(false);
  }, [selectedBookingId, bookings, appointmentsById]);

  const rowMonthStart = startOfMonth(rowScheduleCalendarMonth);
  const rowMonthEnd = endOfMonth(rowScheduleCalendarMonth);
  const rowDaysInMonth = eachDayOfInterval({ start: rowMonthStart, end: rowMonthEnd });
  const rowLeadingEmpties = rowMonthStart.getDay();

  const goToPrevRowMonth = (): void => setRowScheduleCalendarMonth(subMonths(rowScheduleCalendarMonth, 1));
  const goToNextRowMonth = (): void => setRowScheduleCalendarMonth(addMonths(rowScheduleCalendarMonth, 1));

  useEffect(() => {
    if (!selectedBooking) return;

    const selectedAppointment = appointmentsById[selectedBooking.id];
    const currentPaymentStatus = (selectedAppointment?.payment_status || "unpaid").toLowerCase();
    const currentStatus = selectedBooking.status || "Pending";
    const currentMechanicId = selectedAppointment?.mechanic_id != null ? String(selectedAppointment.mechanic_id) : "";
    const currentScheduleDate = formatDateForInput(selectedAppointment?.schedule_date || selectedBooking.date || "");
    const currentScheduleTime = selectedAppointment?.schedule_time || "";

    const hasChanges =
      currentMechanicId !== selectedMechanicIdInput ||
      currentPaymentStatus !== selectedPaymentStatusInput ||
      currentStatus !== selectedStatusInput ||
      currentScheduleDate !== selectedScheduleDateInput ||
      currentScheduleTime !== selectedScheduleTimeInput;

    setHasSelectedRowChanges(hasChanges);
  }, [
    selectedBooking,
    selectedMechanicIdInput,
    selectedPaymentStatusInput,
    selectedStatusInput,
    selectedScheduleDateInput,
    selectedScheduleTimeInput,
    appointmentsById,
  ]);

  const saveSelectedRowDetails = async (): Promise<void> => {
    if (!selectedBooking) {
      toast.error("Please select a booking row first.");
      return;
    }

    setSelectedRowSaving(true);
    try {
      const requestedMechanicId = selectedMechanicIdInput ? Number(selectedMechanicIdInput) : null;
      const statusToSave =
        selectedPaymentStatusInput === "paid" && selectedStatusInput === "Pending"
          ? "Confirmed"
          : selectedStatusInput;

      const result = await updateAppointment({
        appointment_id: selectedBooking.id,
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
        item.id === selectedBooking.id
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
        const existing = prev[selectedBooking.id];
        return {
          ...prev,
          [selectedBooking.id]: {
            ...(existing ?? {
              appointment_id: selectedBooking.id,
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

      setSelectedPaymentStatusInput(updatedPaymentStatus);
      setSelectedStatusInput(updatedStatus);
      toast.success("Booking updated successfully!");
      setSelectedBookingId(null);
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

  const customerOptions = Object.values(usersById)
    .filter((user) => user.role === "customer")
    .sort((a, b) => `${a.firstname} ${a.lastname}`.localeCompare(`${b.firstname} ${b.lastname}`));

  const createMonthStart = startOfMonth(createCalendarMonth);
  const createMonthEnd = endOfMonth(createCalendarMonth);
  const createDaysInMonth = eachDayOfInterval({ start: createMonthStart, end: createMonthEnd });
  const createLeadingEmpties = createMonthStart.getDay();

  const goToPrevCreateMonth = (): void => setCreateCalendarMonth(subMonths(createCalendarMonth, 1));
  const goToNextCreateMonth = (): void => setCreateCalendarMonth(addMonths(createCalendarMonth, 1));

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

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDate
    );
  });

  const hasAdvancedBookingFilters =
    bookingStatusFilter !== "All" ||
    bookingDateFromFilter !== "" ||
    bookingDateToFilter !== "";
  const pendingShownBookingsCount = filteredBookings.filter((booking) => booking.status === "Pending").length;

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

  const askConfirmAllBookings = (): void => {
    if (filteredBookings.length === 0) {
      toast.error("No bookings to confirm.");
      return;
    }

    const pendingIds = filteredBookings
      .filter((booking) => booking.status === "Pending")
      .map((booking) => booking.id);

    if (pendingIds.length === 0) {
      toast.error("No pending bookings to confirm.");
      return;
    }

    setConfirmAllTargetIds(pendingIds);
    setConfirmMessage(`Confirm all ${pendingIds.length} shown booking(s)?`);
    setConfirmAction("confirm-all");
    setShowConfirmModal(true);
  };

  const handleConfirmYes = async (): Promise<void> => {
    setShowConfirmModal(false);

    if (confirmAction === "save") {
      await doSaveUnavailable();
    } else if (confirmAction === "confirm-all") {
      const targetIds = [...confirmAllTargetIds];

      if (targetIds.length === 0) {
        toast.error("No pending bookings to confirm.");
      } else {
        try {
          await Promise.all(targetIds.map((id) => updateAppointment({
            appointment_id: id,
            status: "Confirmed",
          })));

          setBookings((prev) => prev.map((item) => (
            targetIds.includes(item.id)
              ? { ...item, status: "Confirmed" }
              : item
          )));

          setAppointmentsById((prev) => {
            const next = { ...prev };
            for (const id of targetIds) {
              const existing = next[id];
              if (existing) {
                next[id] = {
                  ...existing,
                  status: "Confirmed",
                };
              }
            }
            return next;
          });

          if (selectedBookingId != null && targetIds.includes(selectedBookingId)) {
            setSelectedStatusInput("Confirmed");
            setHasSelectedRowChanges(false);
          }

          toast.success("Pending bookings confirmed.");
        } catch (error) {
          console.error("Failed to confirm pending bookings:", error);
          toast.error("Failed to confirm pending bookings.");
        }
      }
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

    setConfirmAllTargetIds([]);
    setConfirmAction(null);
  };

  const handleConfirmNo = (): void => {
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

  const selectedAppointment = bookingToEdit ? appointmentsById[bookingToEdit.id] : undefined;
  const selectedServices = selectedAppointment?.services ?? [];
  const selectedProofImageUrl = getImageUrl(selectedAppointment?.proof_image_url);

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
            {/* <div style={{
              width: "52px", height: "52px", borderRadius: "50%",
              background: confirmAction === "delete" || confirmAction === "bulk-delete" ? "#fee2e2" : "#eef1fb",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px", marginBottom: "16px",
            }}>
              {confirmAction === "delete" || confirmAction === "bulk-delete"
                ? "🗑️"
                : confirmAction === "update"
                  ? "✏️"
                  : confirmAction === "confirm-all"
                    ? "✅"
                    : "📅"}
            </div> */}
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
                    : confirmAction === "confirm-all"
                      ? "Yes, Confirm All"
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

      {/* Booking Details Modal */}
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
            padding: "24px 28px", maxWidth: "720px", width: "92%",
            maxHeight: "86vh", overflowY: "auto",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{ fontWeight: 800, fontSize: "16px", color: "#0f172a", marginBottom: "14px" }}>
              Booking Information
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
              {[
                { label: "Appointment ID", value: selectedAppointment?.appointment_id ?? bookingToEdit.id },
                { label: "Customer ID", value: selectedAppointment?.customer_id ?? "—" },
                { label: "Customer First Name", value: selectedAppointment?.customer_firstname ?? "—" },
                { label: "Customer Last Name", value: selectedAppointment?.customer_lastname ?? "—" },
                { label: "Mechanic ID", value: selectedAppointment?.mechanic_id ?? "—" },
                {
                  label: "Mechanic Name",
                  value: selectedAppointment?.mechanic_id != null
                    ? resolveMechanicName(selectedAppointment.mechanic_id)
                    : (bookingToEdit.mechanic || "Unassigned"),
                },
                { label: "Schedule Date", value: selectedAppointment?.schedule_date ? formatDateLabel(selectedAppointment.schedule_date) : "—" },
                { label: "Schedule Time", value: selectedAppointment?.schedule_time || "—" },
                { label: "Status", value: selectedAppointment?.status || bookingToEdit.status || "—" },
                { label: "Created At", value: formatDateTimeLabel(selectedAppointment?.created_at) },
                { label: "Updated At", value: formatDateTimeLabel(selectedAppointment?.updated_at) },
                { label: "Total Price", value: `₱${Number(selectedAppointment?.total_price ?? bookingToEdit.amount ?? 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}` },
                { label: "Payment ID", value: selectedAppointment?.payment_id ?? "—" },
                { label: "Payment Method", value: selectedAppointment?.payment_method || "—" },
                { label: "Payment Status", value: selectedAppointment?.payment_status || "—" },
                { label: "Service Price", value: `₱${Number(selectedAppointment?.service_price ?? 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}` },
                { label: "Paid At", value: formatDateTimeLabel(selectedAppointment?.paid_at) },
              ].map((item) => (
                <div key={item.label} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "3px" }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: "13px", color: "#1e293b", fontWeight: 600, wordBreak: "break-word", textTransform: item.label === "Payment Status" ? "capitalize" : "none" }}>
                    {String(item.value)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px", marginBottom: "12px" }}>
              <div style={{ fontSize: "11px", fontWeight: 800, color: "#0f172a", marginBottom: "8px" }}>
                Services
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

            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px", marginBottom: "14px" }}>
              <div style={{ fontSize: "11px", fontWeight: 800, color: "#0f172a", marginBottom: "8px" }}>
                Proof Image
              </div>
              {selectedProofImageUrl ? (
                <a
                  href={selectedProofImageUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: "12px", color: "#2F398A", fontWeight: 700, textDecoration: "none" }}
                >
                  View Proof Image
                </a>
              ) : (
                <div style={{ fontSize: "12px", color: "#64748b" }}>No proof image uploaded.</div>
              )}
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                onClick={closeBookingEditModal}
                style={{
                  background: "#f1f5f9", color: "#374151",
                  border: "none", borderRadius: "8px", padding: "10px 18px",
                  fontWeight: 700, fontSize: "13px", cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Appointment Modal */}
      {showCreateAppointmentModal && (
        <div style={{
          position: "fixed", top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 10002,
          padding: "16px",
          boxSizing: "border-box",
        }}>
          <div style={{
            background: "#ffffff", borderRadius: "16px",
            padding: "24px 28px", maxWidth: "560px", width: "100%",
            maxHeight: "86vh", overflowY: "auto",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            <div style={{ fontWeight: 800, fontSize: "16px", color: "#0f172a", marginBottom: "10px" }}>
              Create New Appointment
            </div>

            <div style={{ display: "grid", gap: "10px", marginBottom: "16px" }}>
              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Customer</div>
                <select
                  value={createCustomerId}
                  onChange={(event) => setCreateCustomerId(event.target.value)}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 10px", fontSize: "13px" }}
                >
                  <option value="">Select customer</option>
                  {customerOptions.map((user) => (
                    <option key={user.user_id} value={user.user_id}>
                      {[user.firstname, user.lastname].filter(Boolean).join(" ") || `User #${user.user_id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Service</div>
                <select
                  value={createServiceId}
                  onChange={(event) => setCreateServiceId(event.target.value)}
                  disabled={serviceOptionsLoading}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 10px", fontSize: "13px", background: "#ffffff" }}
                >
                  <option value="">{serviceOptionsLoading ? "Loading services..." : "Select service"}</option>
                  {serviceOptions.map((service) => (
                    <option key={service.service_id} value={service.service_id}>
                      {service.name} - ₱{Number(service.price || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Mechanic</div>
                <select
                  value={createMechanicId}
                  onChange={(event) => setCreateMechanicId(event.target.value)}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 10px", fontSize: "13px" }}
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
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Schedule Date</div>
                <div style={{ border: "1.5px solid #e2e8f0", borderRadius: "10px", padding: "10px", background: "#ffffff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <button
                      onClick={goToPrevCreateMonth}
                      style={{
                        background: "#f8fafc",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "6px",
                        padding: "2px 8px",
                        fontSize: "11px",
                        cursor: "pointer",
                        color: "#334155",
                      }}
                    >
                      Prev
                    </button>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a" }}>
                      {format(createCalendarMonth, "MMMM yyyy")}
                    </span>
                    <button
                      onClick={goToNextCreateMonth}
                      style={{
                        background: "#f8fafc",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "6px",
                        padding: "2px 8px",
                        fontSize: "11px",
                        cursor: "pointer",
                        color: "#334155",
                      }}
                    >
                      Next
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "4px" }}>
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                      <div key={d} style={{ textAlign: "center", fontSize: "9px", fontWeight: 700, color: "#94a3b8", padding: "2px 0" }}>
                        {d}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                    {Array.from({ length: createLeadingEmpties }).map((_, i) => <div key={`create-e-${i}`} />)}
                    {createDaysInMonth.map((day) => {
                      const todayMid = new Date();
                      todayMid.setHours(0, 0, 0, 0);
                      const isPastDay = isBefore(day, todayMid);
                      const isMarkedUnavailable = isUnavailableDay(day);
                      const dateValue = format(day, "yyyy-MM-dd");
                      const isSelected = createScheduleDate === dateValue;

                      let bg = "transparent";
                      let fg = "#1e293b";
                      let border = "1.5px solid transparent";
                      let cursor = "pointer";

                      if (isPastDay) {
                        fg = "#cbd5e1";
                        cursor = "not-allowed";
                      } else if (isMarkedUnavailable) {
                        bg = "#fee2e2";
                        fg = "#991b1b";
                        border = "1.5px solid #fca5a5";
                        cursor = "not-allowed";
                      } else if (isSelected) {
                        bg = "#2F398A";
                        fg = "#ffffff";
                        border = "1.5px solid #2F398A";
                      } else if (isToday(day)) {
                        border = "1.5px solid #2F398A";
                        fg = "#2F398A";
                      }

                      return (
                        <div
                          key={day.toISOString()}
                          onClick={() => {
                            if (isPastDay || isMarkedUnavailable) return;
                            setCreateScheduleDate(dateValue);
                          }}
                          style={{
                            height: "30px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: isSelected || isToday(day) ? 700 : 500,
                            cursor,
                            background: bg,
                            color: fg,
                            border,
                          }}
                        >
                          {format(day, "d")}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: "8px", fontSize: "11px", color: "#64748b" }}>
                    Selected: {createScheduleDate ? formatDateLabel(createScheduleDate) : "None"}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Schedule Time</div>
                <select
                  value={createScheduleTime}
                  onChange={(event) => setCreateScheduleTime(event.target.value)}
                  disabled={!createScheduleDate || timeSlotsLoading}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 10px", fontSize: "13px" }}
                >
                  <option value="">
                    {!createScheduleDate
                      ? "Select date first"
                      : timeSlotsLoading
                        ? "Loading slots..."
                        : "Select time"}
                  </option>
                  {availableTimeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>Payment Method</div>
                <select
                  value={createPaymentMethod}
                  onChange={(event) => setCreatePaymentMethod(event.target.value)}
                  style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "8px 10px", fontSize: "13px" }}
                >
                  <option value="cash">Cash</option>
                  <option value="gcash">GCash</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                onClick={() => setShowCreateAppointmentModal(false)}
                style={{
                  background: "#f1f5f9",
                  color: "#374151",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
              <button
                onClick={submitCreateAppointment}
                disabled={createSaving}
                style={{
                  background: createSaving ? "#94a3b8" : "#2F398A",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: createSaving ? "not-allowed" : "pointer",
                }}
              >
                {createSaving ? "Creating..." : "Create Appointment"}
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
      {/* <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #f0f4f8", padding: "1.25rem" }}> */}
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
                      <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a" }}>Date Range</div>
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
                        Clear All
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button 
            onClick={createanAppointment}
            style={{
              background: "#2F398A", color: "#ffffff", border: "none",
              borderRadius: "8px", padding: "7px 16px",
              fontSize: "13px", fontWeight: 700, cursor: "pointer",
            }}>
              + New Appointment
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
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                  {/* <button
                    onClick={() => {
                      setSearchText("");
                      setBookingStatusFilter("All");
                      setBookingDateFromFilter("");
                      setBookingDateToFilter("");
                      setBookingPage(0);
                      setSelectedBookingId(null);
                      setBookingToEdit(null);
                      setHasSelectedRowChanges(false);
                    }}
                    disabled={!searchText && !hasAdvancedBookingFilters && selectedBookingId == null}
                    style={{
                      background: !searchText && !hasAdvancedBookingFilters && selectedBookingId == null ? "#f8fafc" : "#eef1fb",
                      color: !searchText && !hasAdvancedBookingFilters && selectedBookingId == null ? "#cbd5e1" : "#2F398A",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "8px",
                      padding: "7px 14px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: !searchText && !hasAdvancedBookingFilters && selectedBookingId == null ? "not-allowed" : "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Clear
                  </button> */}
                  <button
                    onClick={askConfirmAllBookings}
                    disabled={bookingsLoading || pendingShownBookingsCount === 0}
                    style={{
                      background: bookingsLoading || pendingShownBookingsCount === 0 ? "#2F398A" : "#2F398A",
                      color: bookingsLoading || pendingShownBookingsCount === 0 ? "#cbd5e1" : "#ffffff",
                      // border: "1.5px solid #dcfce7",
                      borderRadius: "8px",
                      padding: "7px 14px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: bookingsLoading || pendingShownBookingsCount === 0 ? "not-allowed" : "pointer",
                      whiteSpace: "nowrap",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span style={{ fontWeight: 900, lineHeight: 1 }}>✓</span>
                    Confirm All
                  </button>
                </div>
            </div>
          </div>

          {/* <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "0.65rem", flexWrap: "wrap" }}>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              {filteredBookings.length} booking(s) shown
            </div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Active filter: {bookingStatusFilter}
            </div>
          </div> */}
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
                    Schedule Date
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Schedule Time
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Amount
                  </th>
                  <th style={{ padding: "10px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", textAlign: "left" }}>
                    Payment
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
                  <tr><td colSpan={10} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>Loading bookings...</td></tr>
                )}
                {!bookingsLoading && filteredBookings.length === 0 && (
                  <tr><td colSpan={10} style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>No results found.</td></tr>
                )}
                {!bookingsLoading && pagedBookings.map((booking) => {
                  const appointment = appointmentsById[booking.id];
                  const isEditing = selectedBookingId === booking.id;
                  const paymentStatus = String(
                    appointment?.payment_status ??
                    (isEditing ? selectedPaymentStatusInput : "unpaid")
                  ).trim().toLowerCase() || "unpaid";
                  const mechanicDisplayName = isEditing ? resolveMechanicName(selectedMechanicIdInput ? Number(selectedMechanicIdInput) : null) : (appointment?.mechanic_id != null ? resolveMechanicName(appointment.mechanic_id) : (booking.mechanic || "Unassigned"));
                  const statusMap: Record<string, { bg: string; color: string }> = {
                    Pending:   { bg: "#fef9c3", color: "#854d0e" },
                    Confirmed: { bg: "#e0e7ff", color: "#3730a3" },
                    Ongoing:   { bg: "#dbeafe", color: "#1e40af" },
                    Completed: { bg: "#dcfce7", color: "#166534" },
                    Cancelled: { bg: "#fee2e2", color: "#991b1b" },
                    Missed:    { bg: "#f3f4f6", color: "#6b7280" },
                  };
                  const currentStatus = isEditing ? selectedStatusInput : (booking.status || "Pending");
                  const { bg: statusBg, color: statusColor } = statusMap[currentStatus] ?? { bg: "#f3f4f6", color: "#374151" };
                  const paymentMap: Record<string, { bg: string; color: string }> = {
                    paid: { bg: "#dcfce7", color: "#166534" },
                    unpaid: { bg: "#fee2e2", color: "#991b1b" },
                    failed: { bg: "#fef3c7", color: "#92400e" },
                  };
                  const { bg: paymentBg, color: paymentColor } = paymentMap[paymentStatus.toLowerCase()] ?? { bg: "#f1f5f9", color: "#475569" };
                  const customerImage = appointment?.customer_id
                    ? getImageUrl(usersById[appointment.customer_id]?.image_url)
                    : null;
                  const customerImageSrc = customerImage || Default;
                  return (
                    <tr
                      key={booking.id}
                      onClick={() => setSelectedBookingId(booking.id)}
                      style={{
                        borderBottom: "1px solid #f8fafc",
                        cursor: "pointer",
                        background: selectedBookingId === booking.id ? "#e0e7ff" : "#ffffff",
                      }}
                    >
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <img
                            src={customerImageSrc}
                            alt={booking.customer}
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "50%",
                              objectFit: "cover",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontWeight: 500 }}>{booking.customer}</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px", color: "#6b7280", maxWidth: "130px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {booking.service}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {isEditing ? (
                          <select
                            value={selectedMechanicIdInput}
                            onChange={(e) => setSelectedMechanicIdInput(e.target.value)}
                            disabled={selectedRowSaving}
                            style={{
                              width: "100%",
                              border: "1px solid #e2e8f0",
                              borderRadius: "6px",
                              padding: "6px 8px",
                              fontSize: "11px",
                              color: "#334155",
                              background: "#ffffff",
                            }}
                          >
                            <option value="">Unassigned</option>
                            {mechanics.map((mechanic) => (
                              <option key={mechanic.user_id} value={mechanic.user_id}>
                                {[mechanic.firstname, mechanic.lastname].filter(Boolean).join(" ") || `Mechanic #${mechanic.user_id}`}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ color: "#6b7280" }}>{mechanicDisplayName}</span>
                        )}
                      </td>
                      <td style={{ padding: "12px", position: "relative" }}>
                        {isEditing ? (
                          <>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setShowRowScheduleCalendar((prev) => !prev);
                              }}
                              disabled={selectedRowSaving}
                              style={{
                                width: "100%",
                                border: "1px solid #e2e8f0",
                                borderRadius: "6px",
                                padding: "6px 8px",
                                fontSize: "11px",
                                color: "#334155",
                                background: "#ffffff",
                                textAlign: "left",
                                cursor: selectedRowSaving ? "not-allowed" : "pointer",
                              }}
                            >
                              {selectedScheduleDateInput ? formatDateLabel(selectedScheduleDateInput) : "Select date"}
                            </button>

                            {showRowScheduleCalendar && (
                              <div
                                onClick={(event) => event.stopPropagation()}
                                style={{
                                  position: "absolute",
                                  top: "calc(100% + 6px)",
                                  left: 0,
                                  width: "270px",
                                  background: "#ffffff",
                                  border: "1.5px solid #e2e8f0",
                                  borderRadius: "10px",
                                  boxShadow: "0 16px 36px rgba(15, 23, 42, 0.12)",
                                  padding: "8px",
                                  zIndex: 10005,
                                }}
                              >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                  <button onClick={goToPrevRowMonth} style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "2px 8px", fontSize: "10px", cursor: "pointer" }}>Prev</button>
                                  <span style={{ fontSize: "11px", fontWeight: 700, color: "#0f172a" }}>{format(rowScheduleCalendarMonth, "MMMM yyyy")}</span>
                                  <button onClick={goToNextRowMonth} style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "2px 8px", fontSize: "10px", cursor: "pointer" }}>Next</button>
                                </div>

                                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px" }}>
                                  {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                                    <div key={`${d}-${idx}`} style={{ textAlign: "center", fontSize: "9px", fontWeight: 700, color: "#94a3b8" }}>{d}</div>
                                  ))}
                                </div>

                                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                                  {Array.from({ length: rowLeadingEmpties }).map((_, i) => <div key={`row-e-${i}`} />)}
                                  {rowDaysInMonth.map((day) => {
                                    const todayMid = new Date();
                                    todayMid.setHours(0, 0, 0, 0);
                                    const isPastDay = isBefore(day, todayMid);
                                    const isMarkedUnavailable = isUnavailableDay(day);
                                    const dateValue = format(day, "yyyy-MM-dd");
                                    const isSelected = dateValue === selectedScheduleDateInput;

                                    let bg = "transparent";
                                    let fg = "#1e293b";
                                    let border = "1px solid transparent";
                                    let cursor = "pointer";

                                    if (isPastDay) {
                                      fg = "#cbd5e1";
                                      cursor = "not-allowed";
                                    } else if (isMarkedUnavailable) {
                                      bg = "#fee2e2";
                                      fg = "#991b1b";
                                      border = "1px solid #fca5a5";
                                      cursor = "not-allowed";
                                    } else if (isSelected) {
                                      bg = "#2F398A";
                                      fg = "#ffffff";
                                      border = "1px solid #2F398A";
                                    } else if (isToday(day)) {
                                      border = "1px solid #2F398A";
                                      fg = "#2F398A";
                                    }

                                    return (
                                      <div
                                        key={day.toISOString()}
                                        onClick={() => {
                                          if (isPastDay || isMarkedUnavailable) return;
                                          setSelectedScheduleDateInput(dateValue);
                                          setShowRowScheduleCalendar(false);
                                        }}
                                        style={{
                                          height: "24px",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          borderRadius: "5px",
                                          fontSize: "10px",
                                          fontWeight: isSelected ? 700 : 500,
                                          cursor,
                                          background: bg,
                                          color: fg,
                                          border,
                                        }}
                                      >
                                        {format(day, "d")}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <span style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                            {formatDateTimeLabel(appointment?.schedule_date || booking.date)}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {isEditing ? (
                          <input
                            type="time"
                            value={selectedScheduleTimeInput}
                            onChange={(e) => setSelectedScheduleTimeInput(e.target.value)}
                            disabled={selectedRowSaving}
                            style={{
                              width: "100%",
                              border: "1px solid #e2e8f0",
                              borderRadius: "6px",
                              padding: "6px 8px",
                              fontSize: "11px",
                              color: "#334155",
                              background: "#ffffff",
                            }}
                          />
                        ) : (
                          <span style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                            {appointment?.schedule_time || "—"}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "12px", fontWeight: 700 }}>
                        ₱{Number(booking.amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {isEditing ? (
                          <select
                            value={selectedPaymentStatusInput}
                            onChange={(e) => {
                              const nextPaymentStatus = e.target.value;
                              setSelectedPaymentStatusInput(nextPaymentStatus);
                              if (nextPaymentStatus === "paid" && selectedStatusInput === "Pending") {
                                setSelectedStatusInput("Confirmed");
                              }
                            }}
                            disabled={selectedRowSaving}
                            style={{
                              width: "100%",
                              border: "1px solid #e2e8f0",
                              borderRadius: "6px",
                              padding: "6px 8px",
                              fontSize: "11px",
                              color: "#334155",
                              background: "#ffffff",
                              textTransform: "capitalize",
                            }}
                          >
                            <option value="" disabled>Select</option>
                            <option value="unpaid">unpaid</option>
                            <option value="paid">paid</option>
                          </select>
                        ) : (
                          <span style={{
                            display: "inline-block", padding: "3px 10px", borderRadius: "99px",
                            fontSize: "11px", fontWeight: 700, background: paymentBg, color: paymentColor,
                            textTransform: "capitalize",
                          }}>
                            {paymentStatus}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {isEditing ? (
                          <select
                            value={selectedStatusInput}
                            onChange={(e) => setSelectedStatusInput(e.target.value)}
                            disabled={selectedRowSaving}
                            style={{
                              width: "100%",
                              border: "1px solid #e2e8f0",
                              borderRadius: "6px",
                              padding: "6px 8px",
                              fontSize: "11px",
                              color: "#334155",
                              background: "#ffffff",
                            }}
                          >
                            <option value="" disabled>Select</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Ongoing">Ongoing</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Missed">Missed</option>
                          </select>
                        ) : (
                          <span style={{
                            display: "inline-block", padding: "3px 10px", borderRadius: "99px",
                            fontSize: "11px", fontWeight: 700, background: statusBg, color: statusColor,
                          }}>
                            {currentStatus}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {isEditing ? (
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                              saveSelectedRowDetails();
                              }}
                              disabled={selectedRowSaving}
                              style={{
                                background: "#2F398A", color: "#ffffff",
                                border: "1.5px solid #2F398A", borderRadius: "6px",
                                padding: "4px 10px", fontSize: "11px", fontWeight: 700,
                                cursor: selectedRowSaving ? "not-allowed" : "pointer", whiteSpace: "nowrap",
                                opacity: selectedRowSaving ? 0.6 : 1,
                              }}
                            >
                              Save
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedBookingId(null);
                              }}
                              disabled={selectedRowSaving}
                              style={{
                                background: "#f1f5f9", color: "#374151",
                                border: "1.5px solid #e2e8f0", borderRadius: "6px",
                                padding: "4px 10px", fontSize: "11px", fontWeight: 700,
                                cursor: selectedRowSaving ? "not-allowed" : "pointer", whiteSpace: "nowrap",
                                opacity: selectedRowSaving ? 0.6 : 1,
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              openBookingEditModal(booking);
                            }}
                            style={{
                              background: "#f1f5f9", color: "#374151",
                              border: "1.5px solid #e2e8f0", borderRadius: "6px",
                              padding: "4px 10px", fontSize: "11px", fontWeight: 700,
                              cursor: "pointer", whiteSpace: "nowrap",
                            }}
                          >
                            View
                          </button>
                        )}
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