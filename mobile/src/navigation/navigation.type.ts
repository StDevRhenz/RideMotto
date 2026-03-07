import { Service, IMechanic, IGetAppointmentUserResponse , AppointmentService} from "../types/serviceInterface";
type CustomerTabParamList = {
  Home: undefined;
  History: undefined;
  Profile: undefined;
};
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
  CustomerTabs: { screen?: keyof CustomerTabParamList }; 
  CustomerLocation: undefined;

  CustomerServiceStatus: {
    tracking_id: string | number;
    payment_method?: string;
    payment_status?: string;
    rescue_fee?: string | number;
    service_fee?: string | number;
    mechanic_name?: string;
    // shop_name?: string;
  };

  CustomerService: undefined;
  CustomerBooking: { services: Service[];
    // , mechanics: IMechanic[] 
  };
  PaymentTabnavigator: undefined;
  
  CustomerBookingConfirmation: {
    services: Service[];
    selectedMechanic: IMechanic | null;
    selectedDate: string;
    selectedTime: string;
    price: number;
    paymentMethod: string;
  }
  
  CustomerBookingPayment: {
    // service: Service;
    services: Service[];
    selectedMechanic: IMechanic | null;
    selectedDate: string;
    // price: number | string;
    paymentMethod: string;
    selectedTime: string;
  };
  CustomerBookingStatus: {
    services: Service[];
    paymentMethod: string;
  };
  CustomerHomeMain: undefined;
  BookingConfirmation: undefined;
  CustomerCheckingStatus: { 
    appointment: IGetAppointmentUserResponse 
    services: AppointmentService[];
  };
  CustomerPending: { appointment: IGetAppointmentUserResponse };
  CustomerHistory: undefined;
  // CustomerViewSchedule: undefined;
  
  // Mechanic Tabs
  MechanicTab: undefined;
  MechanicProfile: undefined;
  MechanicReservation: undefined;
  MechanicHistory: undefined;
  MechanicHome: undefined;
};