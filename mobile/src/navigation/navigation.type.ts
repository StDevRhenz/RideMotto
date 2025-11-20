import { Service, IMechanic, IGetAppointmentUserResponse } from "../types/serviceInterface";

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
  CustomerBooking: { service: Service
    // , mechanics: IMechanic[] 
  };
  PaymentTabnavigator: undefined;
  CustomerBookingConfirmation: {
    service: Service;
    selectedMechanic: IMechanic | null;
    selectedDate: string;
    price: string | number;
  };
  
  CustomerBookingPayment: {
    service: Service;
    selectedMechanic: IMechanic | null;
    selectedDate: string;
    price: number | string;
  };
  CustomerBookingStatus: undefined;
  CustomerHomeMain: undefined;
  BookingConfirmation: undefined;
  CustomerCheckingStatus: { appointment: IGetAppointmentUserResponse };
  CustomerPending: { appointment: IGetAppointmentUserResponse };
  CustomerHistory: undefined;
  

  // Mechanic Tabs
  MechanicTab: undefined;
  MechanicProfile: undefined;
  MechanicReservation: undefined;
  MechanicHistory: undefined;
  MechanicHome: undefined;
};