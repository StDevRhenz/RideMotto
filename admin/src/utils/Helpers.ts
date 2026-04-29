import { format, parseISO } from "date-fns";

// const API_BASE_URL = (import.meta.env.VITE_BASE_URL || "").replace(/\/$/, "");

export const safeParseISO = (dateString?: string | null): Date | null => {
  if (typeof dateString !== "string" || !dateString.trim()) return null;
  const parsedDate = parseISO(dateString);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

export const formatDateLabel = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMM d, yyyy") : "Invalid date";
};

export const formatDateLabelLong = (dateString: string): string => {
  const parsedDate = safeParseISO(dateString);
  return parsedDate ? format(parsedDate, "MMMM d, yyyy") : "Invalid date";
};

export const formatDateForInput = (dateString?: string | null): string => {
  const parsedDate = safeParseISO(dateString);
  if (parsedDate) return format(parsedDate, "yyyy-MM-dd");
  return typeof dateString === "string" ? dateString.slice(0, 10) : "";
};

// hindi nagana remove nalang sa susunod
// export const resolveImageUrl = (imageUrl?: string): string | null => {
//   if (!imageUrl) return null;
//   if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
//   if (!API_BASE_URL) return imageUrl;
//   return `${API_BASE_URL}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
// };

export const getImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
  return `${base}${url.startsWith('/') ? url : '/' + url}`;
};