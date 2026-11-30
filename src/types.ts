export interface CompanySettings {
  company_name: string;
  company_address: string;
  company_city: string;
  tax_id: string;
  responsible_person: string;
  updated_at: string;
}

export interface Salesperson {
  id: number;
  full_name: string;
  phone: string;
  order_count: number;
  created_at: string;
}

export interface Vehicle {
  id: number;
  plate_number: string;
  model: string;
  order_count: number;
  created_at: string;
}

export interface Destination {
  id: number;
  name: string;
  order_count: number;
  created_at: string;
}

export interface TravelOrder {
  id: number;
  order_number: string;
  company_name: string;
  company_address: string;
  company_city: string;
  tax_id: string;
  responsible_person: string;
  salesperson_id: number | null;
  salesperson_name: string;
  vehicle_id: number | null;
  vehicle_plate: string;
  destination_id: number | null;
  destination_name: string;
  destinations: string[];
  travel_date: string;
  purpose: string;
  mileage_km: number | null;
  created_at: string;
}

export interface BootstrapData {
  settings: CompanySettings;
  salespeople: Salesperson[];
  vehicles: Vehicle[];
  destinations: Destination[];
  orders: TravelOrder[];
  nextOrderNumber: string;
}

export interface OrderDraft {
  salesperson_name: string;
  destinations: string[];
  pending_destination: string;
  travel_date: string;
  purpose: string;
  mileage_km: string;
  vehicle_plate: string;
}
