import { useState, type FormEvent } from 'react';
import { Building2, ArrowRight } from 'lucide-react';
import type { CompanySettings } from '../types.ts';
import { CopyrightFooter } from './CopyrightNotice.tsx';

interface CompanySetupScreenProps {
  onSaved: (settings: CompanySettings) => void;
}

export function CompanySetupScreen({ onSaved }: CompanySetupScreenProps) {
  const [companyName, setCompanyName] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [taxId, setTaxId] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) {
      setError('Ве молиме внесете име на фирмата.');
      return;
    }

    setSubmitting(true);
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
        setError(data.error || 'Настана грешка при зачувување.');
        return;
      }

      onSaved(data);
    } catch {
      setError('Не може да се воспостави врска со серверот.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Поставување на фирма
            </h1>
            <p className="text-sm text-slate-500">
              Внесете ги податоците за вашата компанија за печатење на патни налози
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="setup-company-name" className="block text-sm font-medium text-slate-800 mb-1.5">
              Име на фирма <span className="text-red-600">*</span>
            </label>
            <input
              id="setup-company-name"
              type="text"
              required
              autoFocus
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="На пр. Алфа Трејд ДООЕЛ"
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="setup-company-address" className="block text-sm font-medium text-slate-800 mb-1.5">
                Адреса <span className="text-xs font-normal text-slate-500">(опционално)</span>
              </label>
              <input
                id="setup-company-address"
                type="text"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                placeholder="Ул. Партизанска бр. 12"
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
            </div>

            <div>
              <label htmlFor="setup-company-city" className="block text-sm font-medium text-slate-800 mb-1.5">
                Град <span className="text-xs font-normal text-slate-500">(опционално)</span>
              </label>
              <input
                id="setup-company-city"
                type="text"
                value={companyCity}
                onChange={(e) => setCompanyCity(e.target.value)}
                placeholder="Скопје"
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="setup-tax-id" className="block text-sm font-medium text-slate-800 mb-1.5">
                ЕДБ <span className="text-xs font-normal text-slate-500">(опционално)</span>
              </label>
              <input
                id="setup-tax-id"
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="4030000000000"
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
            </div>

            <div>
              <label htmlFor="setup-responsible" className="block text-sm font-medium text-slate-800 mb-1.5">
                Одговорно лице <span className="text-xs font-normal text-slate-500">(опционално)</span>
              </label>
              <input
                id="setup-responsible"
                type="text"
                value={responsiblePerson}
                onChange={(e) => setResponsiblePerson(e.target.value)}
                placeholder="Име и презиме"
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{submitting ? 'Се зачувува...' : 'Зачувај и започни'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <CopyrightFooter compact />
      </div>
    </div>
  );
}
