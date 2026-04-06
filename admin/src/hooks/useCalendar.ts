import { useState, useCallback } from "react";
import {
  format,
  isBefore,
  isSameDay,
  isAfter,
  isWithinInterval,
  parseISO,
} from "date-fns";
import {
  getUnavailableDates,
  createUnavailableDate,
  updateUnavailableDate,
  deleteUnavailableDate,
} from "@/services/appointmentService";
import type { StoreUnavailableDate } from "@/types/appointment.type";
import toast from "react-hot-toast";

const safeParseISO = (dateString?: string | null): Date | null => {
  if (typeof dateString !== "string" || !dateString.trim()) return null;
  const parsedDate = parseISO(dateString);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

interface UseCalendarReturn {
  // State
  unavailableDates: StoreUnavailableDate[];
  unavailableLoading: boolean;
  unavailableError: string | null;
  saving: boolean;
  selectionMode: "range" | "dates";
  selectionStart: Date | null;
  selectionEnd: Date | null;
  selectedDates: Date[];
  reason: string;

  // Setters
  setSelectionMode: React.Dispatch<React.SetStateAction<"range" | "dates">>;
  setSelectionStart: React.Dispatch<React.SetStateAction<Date | null>>;
  setSelectionEnd: React.Dispatch<React.SetStateAction<Date | null>>;
  setSelectedDates: React.Dispatch<React.SetStateAction<Date[]>>;
  setReason: React.Dispatch<React.SetStateAction<string>>;

  // Actions
  loadUnavailableDates: () => Promise<void>;
  doSaveUnavailable: () => Promise<void>;
  doDeleteFromModal: (targetId: number, onSuccess?: () => void) => Promise<void>;
  doUpdateFromModal: (editingEntry: StoreUnavailableDate, editReason: string, onSuccess?: () => void) => Promise<void>;
  handleDayClick: (
    day: Date,
    onUnavailableClick: (entry: StoreUnavailableDate) => void
  ) => void;
  isUnavailableDay: (day: Date) => boolean;
  isInSelectionRange: (day: Date) => boolean;
  clearSelection: () => void;
}

export const useCalendar = (): UseCalendarReturn => {
  const [unavailableDates, setUnavailableDates] = useState<StoreUnavailableDate[]>([]);
  const [unavailableLoading, setUnavailableLoading] = useState(false);
  const [unavailableError, setUnavailableError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectionMode, setSelectionMode] = useState<"range" | "dates">("dates");
  const [selectionStart, setSelectionStart] = useState<Date | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [reason, setReason] = useState("");

  const loadUnavailableDates = useCallback(async (): Promise<void> => {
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
  }, []);

  const clearSelection = useCallback((): void => {
    const hasNothingToClear =
      selectionStart === null &&
      selectionEnd === null &&
      selectedDates.length === 0 &&
      !reason.trim();

    if (hasNothingToClear) {
      toast.error("No dates or reason selected!");
      return;
    }

    setSelectionStart(null);
    setSelectionEnd(null);
    setSelectedDates([]);
    setReason("");

    toast.success("Successfully removed!");
  }, [selectionStart, selectionEnd, selectedDates, reason]);

  const doSaveUnavailable = useCallback(async (): Promise<void> => {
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
  }, [selectionMode, selectedDates, reason, selectionStart, selectionEnd, loadUnavailableDates, clearSelection]);

  const doDeleteFromModal = useCallback(async (
    targetId: number,
    onSuccess?: () => void
  ): Promise<void> => {
    try {
      await deleteUnavailableDate(targetId);
      await loadUnavailableDates();
      onSuccess?.();
    } catch (error) {
      console.error("Failed to delete unavailable date:", error);
      alert("Failed to remove. Please try again.");
    }
  }, [loadUnavailableDates]);

  const doUpdateFromModal = useCallback(async (
    editingEntry: StoreUnavailableDate,
    editReason: string,
    onSuccess?: () => void
  ): Promise<void> => {
    const normalizedStart = safeParseISO(editingEntry.start_date);
    const normalizedEnd   = safeParseISO(editingEntry.end_date);
    if (!normalizedStart || !normalizedEnd) {
      alert("This unavailable date has invalid start or end date.");
      return;
    }
    try {
      await updateUnavailableDate(
        editingEntry.id,
        format(normalizedStart, "yyyy-MM-dd"),
        format(normalizedEnd, "yyyy-MM-dd"),
        editReason.trim()
      );
      await loadUnavailableDates();
      onSuccess?.();
    } catch (error) {
      console.error("Failed to update unavailable date:", error);
      alert("Failed to update. Please try again.");
    }
  }, [loadUnavailableDates]);

  const isUnavailableDay = useCallback((day: Date): boolean => {
    return unavailableDates.some((entry) => {
      const rangeStart = safeParseISO(entry.start_date);
      const rangeEnd   = safeParseISO(entry.end_date);
      if (!rangeStart || !rangeEnd) return false;
      return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
    });
  }, [unavailableDates]);

  const isInSelectionRange = useCallback((day: Date): boolean => {
    if (!selectionStart || !selectionEnd) return false;
    const rangeStart = isBefore(selectionStart, selectionEnd) ? selectionStart : selectionEnd;
    const rangeEnd   = isAfter(selectionEnd, selectionStart)  ? selectionEnd   : selectionStart;
    return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
  }, [selectionStart, selectionEnd]);

  const handleDayClick = useCallback((
    day: Date,
    onUnavailableClick: (entry: StoreUnavailableDate) => void
  ): void => {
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
      onUnavailableClick(matchedEntry);
      return;
    }

    if (selectionMode === "dates") {
      const alreadySelected = selectedDates.some((d) => isSameDay(d, day));
      setSelectedDates((prev) =>
        alreadySelected ? prev.filter((d) => !isSameDay(d, day)) : [...prev, day]
      );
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
  }, [unavailableDates, selectionMode, selectedDates, selectionStart, selectionEnd]);

  return {
    // State
    unavailableDates,
    unavailableLoading,
    unavailableError,
    saving,
    selectionMode,
    selectionStart,
    selectionEnd,
    selectedDates,
    reason,

    // Setters
    setSelectionMode,
    setSelectionStart,
    setSelectionEnd,
    setSelectedDates,
    setReason,

    // Actions
    loadUnavailableDates,
    doSaveUnavailable,
    doDeleteFromModal,
    doUpdateFromModal,
    handleDayClick,
    isUnavailableDay,
    isInSelectionRange,
    clearSelection,
  };
};