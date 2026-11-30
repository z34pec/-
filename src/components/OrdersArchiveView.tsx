import { useMemo, useRef, useState } from 'react';
import { Copy, Download, Eye, FileText, Printer, Search, Trash2, X } from 'lucide-react';
import type { TravelOrder } from '../types.ts';
import { exportElementToA4Pdf, formatDateMk } from '../utils/pdf.ts';
import { TravelOrderDocument } from './TravelOrderDocument.tsx';

interface OrdersArchiveViewProps {
  orders: TravelOrder[];
  onCreateNew: () => void;
  onDuplicateOrder: (order: TravelOrder) => void;
  onDeleteOrder: (orderId: number) => Promise<void>;
  onPrintOrder: (order: TravelOrder) => void;
}

export function OrdersArchiveView({
  orders,
  onCreateNew,
  onDuplicateOrder,
  onDeleteOrder,
  onPrintOrder,
}: OrdersArchiveViewProps) {
  const [search, setSearch] = useState('');
  const [salespersonFilter, setSalespersonFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<TravelOrder | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const previewDocRef = useRef<HTMLDivElement>(null);

  const uniqueSalespeople = useMemo(() => {
    const names = Array.from(new Set(orders.map((o) => o.salesperson_name)));
    return names.sort((a, b) => a.localeCompare(b, 'mk'));
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (salespersonFilter !== 'all' && order.salesperson_name !== salespersonFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.salesperson_name.toLowerCase().includes(q) ||
        order.destination_name.toLowerCase().includes(q) ||
        order.vehicle_plate.toLowerCase().includes(q) ||
        order.purpose.toLowerCase().includes(q)
      );
    });
  }, [orders, search, salespersonFilter]);

  async function handleDownloadPdf(order: TravelOrder) {
    if (!previewDocRef.current) return;
    setDownloadingPdf(true);
    try {
      await exportElementToA4Pdf(previewDocRef.current, `Paten_Nalog_${order.order_number}`);
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Архива на патни налози
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Вкупно зачувани налози: <span className="font-mono tabular-nums text-slate-700">{orders.length}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="h-10 px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileText className="w-4 h-4" />
          <span>Нов патен налог</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пребарај по број, комерцијалист, место, регистерски број или цел..."
            className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15"
          />
        </div>

        <select
          value={salespersonFilter}
          onChange={(e) => setSalespersonFilter(e.target.value)}
          aria-label="Филтер по комерцијалист"
          className="h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-800 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 sm:w-64"
        >
          <option value="all">Сите комерцијалисти</option>
          {uniqueSalespeople.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Empty State vs Table */}
      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-slate-900">Нема зачувани патни налози</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Откако ќе го креирате и зачувате првиот патен налог, тој ќе се појави овде за преглед, преземање PDF и повторно печатење.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-5 h-10 px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Креирај прв патен налог
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">Нема пронајдени патни налози според зададениот филтер.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSalespersonFilter('all');
            }}
            className="mt-3 text-sm font-medium text-[#1E3A5F] hover:underline cursor-pointer"
          >
            Исчисти филтри
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Број</th>
                  <th className="py-3 px-4 whitespace-nowrap">Датум</th>
                  <th className="py-3 px-4 whitespace-nowrap">Комерцијалист</th>
                  <th className="py-3 px-4 whitespace-nowrap">Место</th>
                  <th className="py-3 px-4 whitespace-nowrap">Возило</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Километража</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Акции</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {order.order_number}
                    </td>
                    <td className="py-3 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                      {formatDateMk(order.travel_date)}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <div className="truncate max-w-[200px]" title={order.salesperson_name}>
                        {order.salesperson_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div className="truncate max-w-[180px]" title={order.destination_name}>
                        {order.destination_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {order.vehicle_plate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {order.mileage_km !== null ? `${order.mileage_km.toLocaleString('mk-MK')} км` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          title="Преглед / PDF / Печатење"
                          className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Преглед</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateOrder(order)}
                          title="Копирај податоци во нов налог"
                          className="h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Копирај</span>
                        </button>
                        {confirmDeleteId === order.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteOrder(order.id);
                                setConfirmDeleteId(null);
                              }}
                              className="h-8 px-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                            >
                              Потврди
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-8 px-2 rounded-md border border-slate-200 text-slate-600 text-xs cursor-pointer"
                            >
                              Не
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(order.id)}
                            title="Избриши налог"
                            className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="bg-[#F6F7F9] border border-slate-200 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {selectedOrder.order_number}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-medium text-slate-700">{selectedOrder.salesperson_name}</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-500 tabular-nums">{formatDateMk(selectedOrder.travel_date)}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={() => handleDownloadPdf(selectedOrder)}
                  className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingPdf ? 'Се генерира...' : 'Преземи PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPrintOrder(selectedOrder)}
                  className="h-9 px-3.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Штампај</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Затвори преглед"
                  className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto">
              <TravelOrderDocument ref={previewDocRef} data={selectedOrder} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
