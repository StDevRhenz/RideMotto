export type RootStackParams = {
  // Auth Stack
  Login: undefined;
  Registration: undefined;
  ForgotPassword: {
    isChangePassword?: boolean;
    currentEmail?: string;
  };
  Otp: { email: string };
  NewPassword: { email: string };

  // Customer Tabs + Children
  CustomerTab: undefined;
  CustomerTabs: undefined;
  CustomerLocation: undefined;
  CustomerServiceStatus: undefined;
  CustomerService: undefined;
  CustomerBooking: { serviceId: number };
  PaymentTabnavigator: undefined;
  CustomerBookingConfirmation: undefined;
  CustomerBookingPayment: undefined;
  CustomerBookingStatus: undefined;
  CustomerHomeMain: undefined;
  BookingConfirmation: undefined;
  CustomerCheckingStatus: undefined;
  CustomerPending: undefined;
  CustomerHistory: undefined;
  

  // Mechanic Tabs
  MechanicTab: undefined;
};