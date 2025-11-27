import { companyLocation } from "../tracking.interface";

export const getCompanyService = async (): Promise<companyLocation> => {
  try {
    const companyLoc: companyLocation = {
      location_latitude: 14.524931,
      location_longitude: 121.055606,
      location_name: "Taguig City",
      company_name: "617 Motorshop"
    };

    return companyLoc;
  } catch (error: any) {
    return { 
      location_latitude: 0,
      location_longitude: 0,
      location_name: "",
      company_name: "",
      message: "Error retrieving Company Location",
      error: error.message
    };
  }
};