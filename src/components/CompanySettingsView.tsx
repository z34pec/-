import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { CompanySettings } from '../types.ts';

interface CompanySettingsViewProps {
  settings: CompanySettings;
  onUpdated: (settings: CompanySettings) => void;
}

export function CompanySettingsView({ settings, onUpdated }: CompanySettingsViewProps) {
  const [companyName, setCompanyName] = useState(settings.company_name);
  const [companyAddress, setCompanyAddress] = useState(settings.company_address);
  const [companyCity, setCompanyCity] = useState(settings.company_city);
  const [taxId, setTaxId] = useState(settings.tax_id);
  const [responsiblePerson, setResponsiblePerson] = useState(settings.responsible_person);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) {
      setError('Името на фирмата е задолжително.');
      return;
    }

    setSaving(true);
    setSavedSuccess(false);
    setError('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: companyName.trim(),
          company_address: companyAddress.trim(),
          company_city: companyCity.trim(),
          tax_id: taxId.trim(),
          responsible_person: responsiblePerson.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Грешка при ажурирање.');
        return;
      }
      onUpdated(data);
      setSavedSuccess(true);
    } catch {
      setError('Не може да се воспостави врска со серверот.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Податоци за фирмата
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Овие податоци се прикажуваат во заглавието и потписниот дел на секој нов патен налог.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <label htmlFor="settings-company-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Име на фирма <span className="text-red-600">*</span>
          </label>
          <input
            id="settings-company-name"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-address" className="block text-sm font-medium text-slate-800 mb-1.5">
              Адреса
            </label>
            <input
              id="settings-address"
              type="text"
              value={companyAddress}
              onChange={(e) => setCompanyAddress(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
          <div>
            <label htmlFor="settings-city" className="block text-sm font-medium text-slate-800 mb-1.5">
              Град
            </label>
            <input
              id="settings-city"
              type="text"
              value={companyCity}
              onChange={(e) => setCompanyCity(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-tax-id" className="block text-sm font-medium text-slate-800 mb-1.5">
              ЕДБ
            </label>
            <input
              id="settings-tax-id"
              type="text"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
          <div>
            <label htmlFor="settings-responsible" className="block text-sm font-medium text-slate-800 mb-1.5">
              Одговорно лице (за потпис)
            </label>
            <input
              id="settings-responsible"
              type="text"
              value={responsiblePerson}
              onChange={(e) => setResponsiblePerson(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {savedSuccess && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 inline-flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Податоците за фирмата се успешно зачувани.</span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Се зачувува...' : 'Зачувај промени'}
          </button>
        </div>
      </form>
    </div>
  );
}
