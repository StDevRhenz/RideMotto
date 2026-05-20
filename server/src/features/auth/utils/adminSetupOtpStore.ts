import type { IRegisterRequest } from "../auth.interface";
import { OTP_EXPIRY_MS } from "./sendEmail";

export type PendingAdminSetup = {
  userData: IRegisterRequest & { passwordAlreadyHashed?: boolean };
  otp: string;
  otpExpiry: Date;
  timeoutId?: NodeJS.Timeout;
};

const pendingAdminSetups = new Map<string, PendingAdminSetup>();

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const storePendingAdminSetup = (
  email: string,
  pendingSetup: Omit<PendingAdminSetup, "timeoutId">
) => {
  const key = normalizeEmail(email);
  const existing = pendingAdminSetups.get(key);

  if (existing?.timeoutId) {
    clearTimeout(existing.timeoutId);
  }

  const timeoutId = setTimeout(() => {
    const current = pendingAdminSetups.get(key);

    if (current?.otpExpiry && Date.now() >= current.otpExpiry.getTime()) {
      pendingAdminSetups.delete(key);
    }
  }, OTP_EXPIRY_MS);

  pendingAdminSetups.set(key, { ...pendingSetup, timeoutId });
};

export const getPendingAdminSetup = (email: string) => {
  const key = normalizeEmail(email);
  const pendingSetup = pendingAdminSetups.get(key);

  if (!pendingSetup) {
    return null;
  }

  if (pendingSetup.otpExpiry && Date.now() > pendingSetup.otpExpiry.getTime()) {
    if (pendingSetup.timeoutId) {
      clearTimeout(pendingSetup.timeoutId);
    }
    pendingAdminSetups.delete(key);
    return null;
  }

  return pendingSetup;
};

export const consumePendingAdminSetup = (email: string) => {
  const key = normalizeEmail(email);
  const pendingSetup = pendingAdminSetups.get(key);

  if (pendingSetup?.timeoutId) {
    clearTimeout(pendingSetup.timeoutId);
  }

  pendingAdminSetups.delete(key);
};