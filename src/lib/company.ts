// src/lib/company.ts
// TODO: all of these come from the JWT / company settings API later.
export const IS_WATER_PLANT = true;
export const BUSINESS_NAME = "Balaji Aqua";

// From the Canara Bank QR. All UPI money goes here, so change only from a new bank QR.
export const UPI = {
  id: "ppr.16494.24082023.00117373@cnrb",
  name: "SRIBALAJI AQUA WATER", // as registered with the bank
  merchantCode: "4900",
  reference: "1234567887654321", // the bank's fixed value, the same for every payment
} as const;
