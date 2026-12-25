// src/types/catalog.ts
// What the /mobile/customers routes send.
export type Customer = {
  id: string;
  name: string;
  phone: string;
  area: string;
  outstanding: number; // rupees this customer owes
  jarsHeld: number; // returnable jars this customer has now
};

export type Product = {
  id: string;
  name: string;
  unit: string;
  price: number; // the usual price
  unitPrice: number; // THIS customer's price
  stock: number; // what can be sold now
  isJar: boolean; // a returnable jar goes with it
};

export type CustomerFilter = "all" | "dues" | "jars";

export type CustomerPage = {
  data: Customer[];
  pagination: { page: number; totalPages: number };
  counts: Record<CustomerFilter, number>;
};

export type CustomerProducts = { customer: Customer; products: Product[] };
