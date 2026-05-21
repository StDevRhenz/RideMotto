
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
    const errors: Record<string, string> = {};

    if (!firstname || !firstname.toString().trim()) errors.firstname = 'First name is required.';
    if (!lastname || !lastname.toString().trim()) errors.lastname = 'Last name is required.';
    if (!email || !email.toString().trim()) errors.email = 'Email is required.';
    if (!password) errors.password = 'Password is required.';
    if (!confirmPassword) errors.confirmPassword = 'Please confirm the password.';

    if (firstname && /\s{2,}/.test(firstname)) errors.firstname = 'First name contains invalid spacing.';
    if (lastname && /\s{2,}/.test(lastname)) errors.lastname = 'Last name contains invalid spacing.';

    if (password && confirmPassword && password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    if (password && !isStrongPassword(password)) errors.password = 'Password too weak. Minimum 8 characters and 2 numbers required.';
    if (email && !isValidEmail(email)) errors.email = 'Please enter a valid email address.';

    if (phone && !isValidPhoneNumber(phone)) errors.phone = 'Please enter a valid phone number.';

    const valid = Object.keys(errors).length === 0;

    return { valid, message: valid ? 'Valid input' : 'Validation failed', errors };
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
