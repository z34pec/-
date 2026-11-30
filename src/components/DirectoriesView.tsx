import { useState, type FormEvent } from 'react';
import { Plus, Trash2, ArrowUpRight } from 'lucide-react';
import type { Destination, Salesperson, Vehicle } from '../types.ts';

type DirectoryTab = 'salespeople' | 'vehicles' | 'destinations';

interface DirectoriesViewProps {
  salespeople: Salesperson[];
  vehicles: Vehicle[];
  destinations: Destination[];
  onRefresh: () => Promise<void>;
  onUseInNewOrder: (patch: {
    salesperson_name?: string;
    vehicle_plate?: string;
    destination_name?: string;
  }) => void;
}

export function DirectoriesView({
  salespeople,
  vehicles,
  destinations,
  onRefresh,
  onUseInNewOrder,
}: DirectoriesViewProps) {
  const [tab, setTab] = useState<DirectoryTab>('salespeople');

  // Add form states
  const [newSpName, setNewSpName] = useState('');
  const [newSpPhone, setNewSpPhone] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  async function handleAddSalesperson(e: FormEvent) {
    e.preventDefault();
    if (!newSpName.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/salespeople', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: newSpName.trim(), phone: newSpPhone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Грешка при додавање.');
        return;
      }
      setNewSpName('');
      setNewSpPhone('');
      await onRefresh();
    } catch {
      setError('Грешка во комуникацијата со серверот.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddVehicle(e: FormEvent) {
    e.preventDefault();
    if (!newPlate.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plate_number: newPlate.trim(), model: newModel.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Грешка при додавање.');
        return;
      }
      setNewPlate('');
      setNewModel('');
      await onRefresh();
    } catch {
      setError('Грешка во комуникацијата со серверот.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddDestination(e: FormEvent) {
    e.preventDefault();
    if (!newDestination.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newDestination.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Грешка при додавање.');
        return;
      }
      setNewDestination('');
      await onRefresh();
    } catch {
      setError('Грешка во комуникацијата со серверот.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(endpoint: string, id: number) {
    try {
      await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
      setConfirmDeleteKey(null);
      await onRefresh();
    } catch {
      setError('Не успеа бришењето.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Зачувани регистри
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Сите внесени комерцијалисти, возила и места автоматски се зачувуваат овде за побрзо пополнување.
          </p>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setTab('salespeople');
              setError('');
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'salespeople'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Комерцијалисти ({salespeople.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('vehicles');
              setError('');
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'vehicles'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Возила ({vehicles.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('destinations');
              setError('');
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'destinations'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Места ({destinations.length})
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Salespeople Tab */}
      {tab === 'salespeople' && (
        <div className="space-y-4">
          <form onSubmit={handleAddSalesperson} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newSpName}
              onChange={(e) => setNewSpName(e.target.value)}
              placeholder="Име и презиме на комерцијалист"
              className="flex-1 h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
            />
            <input
              type="text"
              value={newSpPhone}
              onChange={(e) => setNewSpPhone(e.target.value)}
              placeholder="Телефон (опционално)"
              className="sm:w-52 h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Додади комерцијалист</span>
            </button>
          </form>

          {salespeople.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Сè уште нема внесено комерцијалисти. Додадете рачно погоре или преку нов патен налог.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Име и презиме</th>
                    <th className="py-3 px-4">Телефон</th>
                    <th className="py-3 px-4 text-right">Налози</th>
                    <th className="py-3 px-4 text-right">Акции</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {salespeople.map((sp) => {
                    const key = `sp-${sp.id}`;
                    return (
                      <tr key={sp.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-medium text-slate-900">{sp.full_name}</td>
                        <td className="py-3 px-4 text-slate-600 tabular-nums">{sp.phone || '—'}</td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                          {sp.order_count}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUseInNewOrder({ salesperson_name: sp.full_name })}
                              className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Нов налог</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteKey === key ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete('/api/salespeople', sp.id)}
                                  className="h-8 px-2.5 rounded-md bg-red-600 text-white text-xs font-medium cursor-pointer"
                                >
                                  Потврди
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="h-8 px-2 rounded-md border border-slate-200 text-slate-600 text-xs cursor-pointer"
                                >
                                  Не
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                aria-label={`Избриши ${sp.full_name}`}
                                className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Vehicles Tab */}
      {tab === 'vehicles' && (
        <div className="space-y-4">
          <form onSubmit={handleAddVehicle} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newPlate}
              onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
              placeholder="Регистерски број (на пр. SK-4821-AB)"
              className="sm:w-64 h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
            />
            <input
              type="text"
              value={newModel}
              onChange={(e) => setNewModel(e.target.value)}
              placeholder="Марка / модел (опционално, на пр. Škoda Octavia)"
              className="flex-1 h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Додади возило</span>
            </button>
          </form>

          {vehicles.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Сè уште нема зачувани возила. Додадете рачно погоре или преку нов патен налог.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Регистерски број</th>
                    <th className="py-3 px-4">Модел / опис</th>
                    <th className="py-3 px-4 text-right">Налози</th>
                    <th className="py-3 px-4 text-right">Акции</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {vehicles.map((vh) => {
                    const key = `vh-${vh.id}`;
                    return (
                      <tr key={vh.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                          {vh.plate_number}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{vh.model || '—'}</td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                          {vh.order_count}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUseInNewOrder({ vehicle_plate: vh.plate_number })}
                              className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Нов налог</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteKey === key ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete('/api/vehicles', vh.id)}
                                  className="h-8 px-2.5 rounded-md bg-red-600 text-white text-xs font-medium cursor-pointer"
                                >
                                  Потврди
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="h-8 px-2 rounded-md border border-slate-200 text-slate-600 text-xs cursor-pointer"
                                >
                                  Не
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                aria-label={`Избриши ${vh.plate_number}`}
                                className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Destinations Tab */}
      {tab === 'destinations' && (
        <div className="space-y-4">
          <form onSubmit={handleAddDestination} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newDestination}
              onChange={(e) => setNewDestination(e.target.value)}
              placeholder="Место на патување (на пр. Битола, Охрид, Штип)"
              className="flex-1 h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Додади место</span>
            </button>
          </form>

          {destinations.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Сè уште нема зачувани места. Додадете рачно погоре или преку нов патен налог.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Место / дестинација</th>
                    <th className="py-3 px-4 text-right">Налози</th>
                    <th className="py-3 px-4 text-right">Акции</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {destinations.map((dest) => {
                    const key = `dest-${dest.id}`;
                    return (
                      <tr key={dest.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-medium text-slate-900">{dest.name}</td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                          {dest.order_count}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUseInNewOrder({ destination_name: dest.name })}
                              className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Нов налог</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteKey === key ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete('/api/destinations', dest.id)}
                                  className="h-8 px-2.5 rounded-md bg-red-600 text-white text-xs font-medium cursor-pointer"
                                >
                                  Потврди
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="h-8 px-2 rounded-md border border-slate-200 text-slate-600 text-xs cursor-pointer"
                                >
                                  Не
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                aria-label={`Избриши ${dest.name}`}
                                className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
