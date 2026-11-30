/**
 * Copyright © 2026 Петрика Јанеку (Petrika Janeku). Сите права се задржани согласно Законските акти.
 * Секоја неовластена дистрибуција, продажба или наплата на програмот подлежи на Законските акти.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface CompanySettingsRow {
  company_name: string;
  company_address: string;
  company_city: string;
  tax_id: string;
  responsible_person: string;
  updated_at: string;
}

export interface SalespersonRow {
  id: number;
  full_name: string;
  phone: string;
  order_count: number;
  created_at: string;
}

export interface VehicleRow {
  id: number;
  plate_number: string;
  model: string;
  order_count: number;
  created_at: string;
}

export interface DestinationRow {
  id: number;
  name: string;
  order_count: number;
  created_at: string;
}

export interface TravelOrderRow {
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

interface RawTravelOrderRow {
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
  travel_date: string;
  purpose: string;
  mileage_km: number | null;
  created_at: string;
}

const dataDir = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'patni_nalozi.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS company_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    company_name TEXT NOT NULL DEFAULT '',
    company_address TEXT NOT NULL DEFAULT '',
    company_city TEXT NOT NULL DEFAULT '',
    tax_id TEXT NOT NULL DEFAULT '',
    responsible_person TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS salespeople (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plate_number TEXT NOT NULL UNIQUE,
    model TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS travel_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    company_name TEXT NOT NULL,
    company_address TEXT NOT NULL DEFAULT '',
    company_city TEXT NOT NULL DEFAULT '',
    tax_id TEXT NOT NULL DEFAULT '',
    responsible_person TEXT NOT NULL DEFAULT '',
    salesperson_id INTEGER,
    salesperson_name TEXT NOT NULL,
    vehicle_id INTEGER,
    vehicle_plate TEXT NOT NULL,
    destination_id INTEGER,
    destination_name TEXT NOT NULL,
    travel_date TEXT NOT NULL,
    purpose TEXT NOT NULL,
    mileage_km INTEGER,
    created_at TEXT NOT NULL,
    FOREIGN KEY (salesperson_id) REFERENCES salespeople(id) ON DELETE SET NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL,
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS travel_order_destinations (
    order_id INTEGER NOT NULL,
    destination_id INTEGER NOT NULL,
    sort_order INTEGER NOT NULL,
    PRIMARY KEY (order_id, destination_id, sort_order),
    FOREIGN KEY (order_id) REFERENCES travel_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_travel_orders_date ON travel_orders(travel_date DESC, id DESC);
  CREATE INDEX IF NOT EXISTS idx_order_dest_order ON travel_order_destinations(order_id, sort_order);

  INSERT OR IGNORE INTO travel_order_destinations (order_id, destination_id, sort_order)
  SELECT id, destination_id, 0 FROM travel_orders WHERE destination_id IS NOT NULL;
`);

const ensureSettingsStmt = db.prepare(`
  INSERT OR IGNORE INTO company_settings (id, company_name, company_address, company_city, tax_id, responsible_person, updated_at)
  VALUES (1, '', '', '', '', '', ?)
`);
ensureSettingsStmt.run(new Date().toISOString());

export function getSettings(): CompanySettingsRow {
  const row = db
    .prepare(
      `SELECT company_name, company_address, company_city, tax_id, responsible_person, updated_at
       FROM company_settings WHERE id = 1`
    )
    .get() as unknown as CompanySettingsRow | undefined;

  return (
    row ?? {
      company_name: '',
      company_address: '',
      company_city: '',
      tax_id: '',
      responsible_person: '',
      updated_at: new Date().toISOString(),
    }
  );
}

export function updateSettings(input: {
  company_name: string;
  company_address?: string;
  company_city?: string;
  tax_id?: string;
  responsible_person?: string;
}): CompanySettingsRow {
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE company_settings
     SET company_name = ?,
         company_address = ?,
         company_city = ?,
         tax_id = ?,
         responsible_person = ?,
         updated_at = ?
     WHERE id = 1`
  ).run(
    input.company_name.trim(),
    (input.company_address ?? '').trim(),
    (input.company_city ?? '').trim(),
    (input.tax_id ?? '').trim(),
    (input.responsible_person ?? '').trim(),
    now
  );

  return getSettings();
}

export function listSalespeople(): SalespersonRow[] {
  return db
    .prepare(
      `SELECT s.id, s.full_name, s.phone, s.created_at,
              COUNT(o.id) AS order_count
       FROM salespeople s
       LEFT JOIN travel_orders o ON o.salesperson_id = s.id
       GROUP BY s.id
       ORDER BY s.full_name COLLATE NOCASE ASC`
    )
    .all() as unknown as SalespersonRow[];
}

export function upsertSalesperson(fullName: string, phone = ''): SalespersonRow {
  const cleanName = fullName.trim();
  const cleanPhone = phone.trim();
  const existing = db
    .prepare(`SELECT id, full_name, phone, created_at FROM salespeople WHERE LOWER(full_name) = LOWER(?)`)
    .get(cleanName) as unknown as { id: number; full_name: string; phone: string; created_at: string } | undefined;

  if (existing) {
    if (cleanPhone && cleanPhone !== existing.phone) {
      db.prepare(`UPDATE salespeople SET phone = ? WHERE id = ?`).run(cleanPhone, existing.id);
    }
    return {
      ...existing,
      phone: cleanPhone || existing.phone,
      order_count: 0,
    };
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(`INSERT INTO salespeople (full_name, phone, created_at) VALUES (?, ?, ?)`)
    .run(cleanName, cleanPhone, now);

  return {
    id: Number(info.lastInsertRowid),
    full_name: cleanName,
    phone: cleanPhone,
    order_count: 0,
    created_at: now,
  };
}

export function deleteSalesperson(id: number): boolean {
  const info = db.prepare(`DELETE FROM salespeople WHERE id = ?`).run(id);
  return info.changes > 0;
}

export function listVehicles(): VehicleRow[] {
  return db
    .prepare(
      `SELECT v.id, v.plate_number, v.model, v.created_at,
              COUNT(o.id) AS order_count
       FROM vehicles v
       LEFT JOIN travel_orders o ON o.vehicle_id = v.id
       GROUP BY v.id
       ORDER BY v.plate_number COLLATE NOCASE ASC`
    )
    .all() as unknown as VehicleRow[];
}

export function upsertVehicle(plateNumber: string, model = ''): VehicleRow {
  const cleanPlate = plateNumber.trim().toUpperCase();
  const cleanModel = model.trim();
  const existing = db
    .prepare(`SELECT id, plate_number, model, created_at FROM vehicles WHERE LOWER(plate_number) = LOWER(?)`)
    .get(cleanPlate) as unknown as { id: number; plate_number: string; model: string; created_at: string } | undefined;

  if (existing) {
    if (cleanModel && cleanModel !== existing.model) {
      db.prepare(`UPDATE vehicles SET model = ? WHERE id = ?`).run(cleanModel, existing.id);
    }
    return {
      ...existing,
      model: cleanModel || existing.model,
      order_count: 0,
    };
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(`INSERT INTO vehicles (plate_number, model, created_at) VALUES (?, ?, ?)`)
    .run(cleanPlate, cleanModel, now);

  return {
    id: Number(info.lastInsertRowid),
    plate_number: cleanPlate,
    model: cleanModel,
    order_count: 0,
    created_at: now,
  };
}

export function deleteVehicle(id: number): boolean {
  const info = db.prepare(`DELETE FROM vehicles WHERE id = ?`).run(id);
  return info.changes > 0;
}

export function listDestinations(): DestinationRow[] {
  return db
    .prepare(
      `SELECT d.id, d.name, d.created_at,
              COUNT(DISTINCT tod.order_id) AS order_count
       FROM destinations d
       LEFT JOIN travel_order_destinations tod ON tod.destination_id = d.id
       GROUP BY d.id
       ORDER BY d.name COLLATE NOCASE ASC`
    )
    .all() as unknown as DestinationRow[];
}

export function upsertDestination(name: string): DestinationRow {
  const cleanName = name.trim();
  const existing = db
    .prepare(`SELECT id, name, created_at FROM destinations WHERE LOWER(name) = LOWER(?)`)
    .get(cleanName) as unknown as { id: number; name: string; created_at: string } | undefined;

  if (existing) {
    return {
      ...existing,
      order_count: 0,
    };
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(`INSERT INTO destinations (name, created_at) VALUES (?, ?)`)
    .run(cleanName, now);

  return {
    id: Number(info.lastInsertRowid),
    name: cleanName,
    order_count: 0,
    created_at: now,
  };
}

export function deleteDestination(id: number): boolean {
  const info = db.prepare(`DELETE FROM destinations WHERE id = ?`).run(id);
  return info.changes > 0;
}

export function getNextOrderNumber(year = new Date().getFullYear()): string {
  const prefix = `ПН-${year}-`;
  const rows = db
    .prepare(`SELECT order_number FROM travel_orders WHERE order_number LIKE ?`)
    .all(`${prefix}%`) as unknown as Array<{ order_number: string }>;

  let maxSeq = 0;
  for (const r of rows) {
    const suffix = r.order_number.slice(prefix.length);
    const num = Number.parseInt(suffix, 10);
    if (Number.isFinite(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

function hydrateOrders(rows: RawTravelOrderRow[]): TravelOrderRow[] {
  if (rows.length === 0) return [];

  const destRows = db
    .prepare(
      `SELECT tod.order_id, d.name
       FROM travel_order_destinations tod
       JOIN destinations d ON d.id = tod.destination_id
       ORDER BY tod.order_id DESC, tod.sort_order ASC`
    )
    .all() as unknown as Array<{ order_id: number; name: string }>;

  const map = new Map<number, string[]>();
  for (const dr of destRows) {
    const list = map.get(dr.order_id);
    if (list) {
      list.push(dr.name);
    } else {
      map.set(dr.order_id, [dr.name]);
    }
  }

  return rows.map((row) => {
    const linked = map.get(row.id);
    const fallback = row.destination_name
      .split(/\s*(?:→|—|,)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    const destinations = linked && linked.length > 0 ? linked : fallback;

    return {
      ...row,
      destinations,
    };
  });
}

export function listOrders(): TravelOrderRow[] {
  const rows = db
    .prepare(
      `SELECT id, order_number, company_name, company_address, company_city, tax_id, responsible_person,
              salesperson_id, salesperson_name, vehicle_id, vehicle_plate, destination_id, destination_name,
              travel_date, purpose, mileage_km, created_at
       FROM travel_orders
       ORDER BY id DESC`
    )
    .all() as unknown as RawTravelOrderRow[];

  return hydrateOrders(rows);
}

export function createOrder(input: {
  salesperson_name: string;
  destinations: string[];
  travel_date: string;
  purpose: string;
  mileage_km: number | null;
  vehicle_plate: string;
}): TravelOrderRow {
  const settings = getSettings();
  if (!settings.company_name) {
    throw new Error('COMPANY_NOT_CONFIGURED');
  }

  const uniqueDestinations: string[] = [];
  const seen = new Set<string>();
  for (const raw of input.destinations) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueDestinations.push(trimmed);
    }
  }

  if (uniqueDestinations.length === 0) {
    throw new Error('NO_DESTINATIONS');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const sp = upsertSalesperson(input.salesperson_name);
    const vh = upsertVehicle(input.vehicle_plate);
    const destRecords = uniqueDestinations.map((name) => upsertDestination(name));
    const formattedDestination = destRecords.map((d) => d.name).join(' → ');

    const parsedYear = Number.parseInt(input.travel_date.slice(0, 4), 10);
    const year = Number.isFinite(parsedYear) ? parsedYear : new Date().getFullYear();
    const orderNumber = getNextOrderNumber(year);
    const now = new Date().toISOString();

    const info = db
      .prepare(
        `INSERT INTO travel_orders (
           order_number, company_name, company_address, company_city, tax_id, responsible_person,
           salesperson_id, salesperson_name, vehicle_id, vehicle_plate, destination_id, destination_name,
           travel_date, purpose, mileage_km, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        settings.company_name,
        settings.company_address,
        settings.company_city,
        settings.tax_id,
        settings.responsible_person,
        sp.id,
        sp.full_name,
        vh.id,
        vh.plate_number,
        destRecords[0].id,
        formattedDestination,
        input.travel_date,
        input.purpose.trim(),
        input.mileage_km,
        now
      );

    const orderId = Number(info.lastInsertRowid);
    const insertDestStmt = db.prepare(
      `INSERT INTO travel_order_destinations (order_id, destination_id, sort_order) VALUES (?, ?, ?)`
    );
    destRecords.forEach((d, idx) => {
      insertDestStmt.run(orderId, d.id, idx);
    });

    db.exec('COMMIT');

    const created = db
      .prepare(
        `SELECT id, order_number, company_name, company_address, company_city, tax_id, responsible_person,
                salesperson_id, salesperson_name, vehicle_id, vehicle_plate, destination_id, destination_name,
                travel_date, purpose, mileage_km, created_at
         FROM travel_orders WHERE id = ?`
      )
      .get(orderId) as unknown as RawTravelOrderRow;

    return {
      ...created,
      destinations: destRecords.map((d) => d.name),
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function deleteOrder(id: number): boolean {
  const info = db.prepare(`DELETE FROM travel_orders WHERE id = ?`).run(id);
  return info.changes > 0;
}

export function getBootstrapData() {
  return {
    settings: getSettings(),
    salespeople: listSalespeople(),
    vehicles: listVehicles(),
    destinations: listDestinations(),
    orders: listOrders(),
    nextOrderNumber: getNextOrderNumber(new Date().getFullYear()),
  };
}
