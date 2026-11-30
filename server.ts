/**
 * Copyright © 2026 Петрика Јанеку (Petrika Janeku). Сите права се задржани согласно Законските акти.
 * Секоја неовластена дистрибуција, продажба или наплата на програмот подлежи на Законските акти.
 */
import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  createOrder,
  deleteDestination,
  deleteOrder,
  deleteSalesperson,
  deleteVehicle,
  getBootstrapData,
  getSettings,
  listDestinations,
  listOrders,
  listSalespeople,
  listVehicles,
  updateSettings,
  upsertDestination,
  upsertSalesperson,
  upsertVehicle,
} from './server/db.ts';

const app = express();
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '256kb' }));

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parsePositiveIntId(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.get('/api/bootstrap', (_req: Request, res: Response) => {
  res.json(getBootstrapData());
});

app.get('/api/settings', (_req: Request, res: Response) => {
  res.json(getSettings());
});

app.put('/api/settings', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const companyName = cleanString(body.company_name, 160);
  if (!companyName) {
    res.status(400).json({ error: 'Името на фирмата е задолжително.' });
    return;
  }

  const updated = updateSettings({
    company_name: companyName,
    company_address: cleanString(body.company_address, 200),
    company_city: cleanString(body.company_city, 100),
    tax_id: cleanString(body.tax_id, 40),
    responsible_person: cleanString(body.responsible_person, 120),
  });

  res.json(updated);
});

app.get('/api/orders', (_req: Request, res: Response) => {
  res.json(listOrders());
});

app.post('/api/orders', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const salespersonName = cleanString(body.salesperson_name, 120);
  const travelDate = cleanString(body.travel_date, 20);
  const purpose = cleanString(body.purpose, 400);
  const vehiclePlate = cleanString(body.vehicle_plate, 32);

  let destinations: string[] = [];
  if (Array.isArray(body.destinations)) {
    destinations = body.destinations
      .map((item: unknown) => cleanString(item, 120))
      .filter(Boolean)
      .slice(0, 20);
  } else {
    const singleDest = cleanString(body.destination_name, 200);
    if (singleDest) {
      destinations = singleDest
        .split(/\s*(?:→|,)\s*/)
        .map((s) => s.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 20);
    }
  }

  if (!salespersonName || destinations.length === 0 || !travelDate || !purpose || !vehiclePlate) {
    res.status(400).json({
      error: 'Сите задолжителни полиња (комерцијалист, барем едно место на патување, датум, цел и регистерски број) мора да бидат пополнети.',
    });
    return;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate)) {
    res.status(400).json({ error: 'Невалиден формат на датум.' });
    return;
  }

  let mileageKm: number | null = null;
  if (body.mileage_km !== null && body.mileage_km !== undefined && body.mileage_km !== '') {
    const parsedKm = Number(body.mileage_km);
    if (!Number.isFinite(parsedKm) || parsedKm < 0 || parsedKm > 1000000) {
      res.status(400).json({ error: 'Километражата мора да биде позитивен број.' });
      return;
    }
    mileageKm = Math.round(parsedKm);
  }

  try {
    const order = createOrder({
      salesperson_name: salespersonName,
      destinations,
      travel_date: travelDate,
      purpose,
      mileage_km: mileageKm,
      vehicle_plate: vehiclePlate,
    });
    res.status(201).json({
      order,
      bootstrap: getBootstrapData(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'COMPANY_NOT_CONFIGURED') {
      res.status(400).json({ error: 'Прво внесете име на фирма во поставките.' });
      return;
    }
    res.status(500).json({ error: 'Грешка при зачувување на патниот налог.' });
  }
});

app.delete('/api/orders/:id', (req: Request, res: Response) => {
  const id = parsePositiveIntId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Невалиден идентификатор.' });
    return;
  }
  const deleted = deleteOrder(id);
  if (!deleted) {
    res.status(404).json({ error: 'Патниот налог не е пронајден.' });
    return;
  }
  res.json({ ok: true, bootstrap: getBootstrapData() });
});

app.get('/api/salespeople', (_req: Request, res: Response) => {
  res.json(listSalespeople());
});

app.post('/api/salespeople', (req: Request, res: Response) => {
  const fullName = cleanString(req.body?.full_name, 120);
  const phone = cleanString(req.body?.phone, 40);
  if (!fullName) {
    res.status(400).json({ error: 'Името и презимето се задолжителни.' });
    return;
  }
  const saved = upsertSalesperson(fullName, phone);
  res.status(201).json({ item: saved, salespeople: listSalespeople() });
});

app.delete('/api/salespeople/:id', (req: Request, res: Response) => {
  const id = parsePositiveIntId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Невалиден идентификатор.' });
    return;
  }
  if (!deleteSalesperson(id)) {
    res.status(404).json({ error: 'Комерцијалистот не е пронајден.' });
    return;
  }
  res.json({ ok: true, salespeople: listSalespeople() });
});

app.get('/api/vehicles', (_req: Request, res: Response) => {
  res.json(listVehicles());
});

app.post('/api/vehicles', (req: Request, res: Response) => {
  const plateNumber = cleanString(req.body?.plate_number, 32);
  const model = cleanString(req.body?.model, 80);
  if (!plateNumber) {
    res.status(400).json({ error: 'Регистерскиот број е задолжителен.' });
    return;
  }
  const saved = upsertVehicle(plateNumber, model);
  res.status(201).json({ item: saved, vehicles: listVehicles() });
});

app.delete('/api/vehicles/:id', (req: Request, res: Response) => {
  const id = parsePositiveIntId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Невалиден идентификатор.' });
    return;
  }
  if (!deleteVehicle(id)) {
    res.status(404).json({ error: 'Возилото не е пронајдено.' });
    return;
  }
  res.json({ ok: true, vehicles: listVehicles() });
});

app.get('/api/destinations', (_req: Request, res: Response) => {
  res.json(listDestinations());
});

app.post('/api/destinations', (req: Request, res: Response) => {
  const name = cleanString(req.body?.name, 160);
  if (!name) {
    res.status(400).json({ error: 'Името на местото е задолжително.' });
    return;
  }
  const saved = upsertDestination(name);
  res.status(201).json({ item: saved, destinations: listDestinations() });
});

app.delete('/api/destinations/:id', (req: Request, res: Response) => {
  const id = parsePositiveIntId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Невалиден идентификатор.' });
    return;
  }
  if (!deleteDestination(id)) {
    res.status(404).json({ error: 'Местото не е пронајдено.' });
    return;
  }
  res.json({ ok: true, destinations: listDestinations() });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Patni Nalozi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
