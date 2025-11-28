export const generateClientId = () => {
  return "client_" + Math.random().toString(36).substring(2, 10);
};
