
import { IRegisterRequest } from "../auth.interface";

export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const isStrongPassword = (password: string): boolean => {
    // 8 characters, and 2 numbers
    const regex = /^(?=(?:.*\d){2,})(?=.*[A-Za-z]).{8,}$/;
    return regex.test(password);
};

export const isValidPhoneNumber = (phone: string): boolean => {
    // 11 digits, starts with 0
    const regex = /^0\d{10}$/;
    return regex.test(phone);
};

export const validationRegisterInput = (data: IRegisterRequest) => {
    const { firstname, lastname, email, password, confirmPassword, phone } = data;

    if (!firstname || !lastname || !email || !password || !confirmPassword) {
      return { valid: false, message: "Please fill in all required fields." };
    }
    if (/\s{2,}/.test(firstname) || /\s{2,}/.test(lastname)) {
      return { valid: false, message: "No space allowed" };
    }
    if (password !== confirmPassword) {
      return { valid: false, message: "Passwords do not match." };
    }
    if (!isStrongPassword(password)) {
      return { valid: false, message: "Password too weak. Minimum 8 characters and 2 numbers required." };
    }
    if (!isValidEmail(email)) {
      return { valid: false, message: "Please enter a valid email address." };
    }

    if (phone && !isValidPhoneNumber(phone)) {
      return { valid: false, message: "Please enter a valid phone number." };
    }
    return { valid: true, message: "Valid input" };
};

export const validationUpdateInput = (data: { firstname?: string; lastname?: string; email?: string; password?: string; phone?: string }) => {
  const { email, password, phone } = data;

  if (email && !isValidEmail(email)) {
    return { valid: false, message: "Invalid email format" };
  }

  if (password && !isStrongPassword(password)) {
    return { valid: false, message: "Weak password. Must be at least 8 characters and contain 2 numbers." };
  }

  if (phone && !isValidPhoneNumber(phone)) {
    return { valid: false, message: "Invalid phone number format" };
  }

  return { valid: true, message: "Valid input" };
};
