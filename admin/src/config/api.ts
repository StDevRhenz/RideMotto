const BASE_URL = import.meta.env.VITE_BASE_URL;

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: isFormData
      ? options.headers
      : {
          'Content-Type': 'application/json',
          ...options.headers,
        },
    ...options,
  });

  if (!res.ok) throw new Error('Network response was not ok');

  return res.json();
};
