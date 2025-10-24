export type RootStackParams = { 
  // Auth Stack
  Login: undefined;
  Registration: undefined;
  ForgotPassword: undefined;
  Otp: { email: string };
  NewPassword: { email: string };

  // Customer Tabs
  CustomerTab: undefined;
  CustomerLocation: undefined;

  // Mechanic Tabs
  MechanicTab: undefined;
};
