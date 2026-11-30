import { forwardRef } from 'react';
import { formatDateMk } from '../utils/pdf.ts';

export interface PrintableOrderData {
  order_number: string;
  company_name: string;
  company_address?: string;
  company_city?: string;
  tax_id?: string;
  responsible_person?: string;
  salesperson_name: string;
  vehicle_plate: string;
  destination_name: string;
  travel_date: string;
  purpose: string;
  mileage_km: number | string | null;
}

interface TravelOrderDocumentProps {
  data: PrintableOrderData;
}

export const TravelOrderDocument = forwardRef<HTMLDivElement, TravelOrderDocumentProps>(
  ({ data }, ref) => {
    const hasMileage =
      data.mileage_km !== null &&
      data.mileage_km !== undefined &&
      String(data.mileage_km).trim() !== '';

    const formattedMileage = hasMileage
      ? `${Number(data.mileage_km).toLocaleString('mk-MK')} км`
      : null;

    const companySubline = [
      data.company_address?.trim(),
      data.company_city?.trim(),
      data.tax_id?.trim() ? `ЕДБ: ${data.tax_id.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <div
        ref={ref}
        className="a4-document-sheet bg-white text-slate-950 border border-slate-200 shadow-sm w-full max-w-[794px] mx-auto flex flex-col justify-between p-10 sm:p-12"
        style={{ aspectRatio: '210 / 297' }}
      >
        {/* Top Section: Company Header & Title */}
        <div>
          <div className="flex items-start justify-between gap-6 border-b-2 border-slate-900 pb-5">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 mb-1">
                Издавач / Компанија
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-950 break-words">
                {data.company_name || 'Име на фирма'}
              </h2>
              {companySubline && (
                <p className="text-xs text-slate-600 mt-1">{companySubline}</p>
              )}
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs font-medium text-slate-500">Број на налог</div>
              <div className="font-mono text-base font-semibold text-slate-950 tabular-nums mt-0.5">
                {data.order_number}
              </div>
              <div className="text-xs text-slate-600 tabular-nums mt-1">
                Датум: {formatDateMk(data.travel_date)}
              </div>
            </div>
          </div>

          {/* Document Heading */}
          <div className="py-7 text-center border-b border-slate-200">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              ПАТЕН НАЛОГ
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              за службено патување на комерцијалист
            </p>
          </div>

          {/* Primary Structured Fields */}
          <div className="mt-7 border border-slate-300">
            <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
              <div className="bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-700 border-r border-slate-200 flex items-center">
                Комерцијалист
              </div>
              <div className="px-4 py-3.5 text-sm font-semibold text-slate-950 flex items-center">
                {data.salesperson_name.trim() || (
                  <span className="text-slate-400 font-normal">Име и презиме на комерцијалист</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
              <div className="bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-700 border-r border-slate-200 flex items-center">
                {data.destination_name.includes('→') ? 'Места на патување' : 'Место на патување'}
              </div>
              <div className="px-4 py-3.5 text-sm font-medium text-slate-950 leading-relaxed flex items-center">
                {data.destination_name.trim() || (
                  <span className="text-slate-400 font-normal">Дестинација / градови</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
              <div className="bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-700 border-r border-slate-200 flex items-center">
                Датум на патување
              </div>
              <div className="px-4 py-3.5 text-sm font-medium text-slate-950 tabular-nums flex items-center">
                {formatDateMk(data.travel_date)}
              </div>
            </div>

            <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
              <div className="bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-700 border-r border-slate-200 flex items-center">
                Регистерски број на возило
              </div>
              <div className="px-4 py-3.5 font-mono text-sm font-semibold text-slate-950 tabular-nums flex items-center">
                {data.vehicle_plate.trim() || (
                  <span className="font-sans text-slate-400 font-normal">SK-0000-AA</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
              <div className="bg-slate-50 px-4 py-3.5 text-xs font-semibold text-slate-700 border-r border-slate-200 flex items-center">
                Помината километража
              </div>
              <div className="px-4 py-3.5 text-sm text-slate-950 tabular-nums flex items-center">
                {formattedMileage ? (
                  <span className="font-mono font-semibold">{formattedMileage}</span>
                ) : (
                  <span className="text-slate-500 font-mono">__________________ км</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[220px_1fr]">
              <div className="bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-700 border-r border-slate-200">
                Цел на патувањето
              </div>
              <div className="px-4 py-4 text-sm text-slate-900 leading-relaxed min-h-[110px] whitespace-pre-wrap">
                {data.purpose.trim() || (
                  <span className="text-slate-400">Опис на работната задача и целта на службеното патување...</span>
                )}
              </div>
            </div>
          </div>

          {/* Authorization Statement */}
          <p className="text-xs text-slate-600 leading-relaxed mt-6">
            Комерцијалистот се упатува на службено патување со наведеното возило заради извршување на работните задачи согласно целта на патувањето.
          </p>
        </div>

        {/* Bottom Section: Signatures & Company Seal (М.П.) */}
        <div className="pt-10 mt-8 border-t border-slate-300">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-6">
            {/* Salesperson Signature */}
            <div>
              <div className="h-14 border-b border-slate-700" />
              <div className="text-xs font-semibold text-slate-800 mt-2">
                Потпис на комерцијалист
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                {data.salesperson_name.trim() || '______________________'}
              </div>
            </div>

            {/* Company Seal Box (М.П.) */}
            <div className="flex flex-col items-center justify-center px-3">
              <div className="w-24 h-24 rounded-full border border-dashed border-slate-400 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-bold tracking-wider text-slate-600">М.П.</span>
                <span className="text-[10px] leading-tight text-slate-400 mt-0.5 px-2">
                  Печат на компанијата
                </span>
              </div>
            </div>

            {/* Responsible Person Signature */}
            <div className="text-right">
              <div className="h-14 border-b border-slate-700" />
              <div className="text-xs font-semibold text-slate-800 mt-2">
                Потпис на одговорно лице
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                {data.responsible_person?.trim() || '______________________'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

TravelOrderDocument.displayName = 'TravelOrderDocument';
