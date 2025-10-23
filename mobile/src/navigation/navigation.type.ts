export type RootStackParams = { 
  // Auth Stack
  Login: undefined;
  Registration: undefined;
  ForgotPassword: undefined;
  Passcode: { email: string }; // ✅ updated to accept email

  // Customer Tabs
  CustomerTab: undefined;
  CustomerLocation: undefined;

  // Mechanic Tabs
  MechanicTab: undefined;
};
