import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export function formatDateMk(isoDate: string): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function exportElementToA4Pdf(element: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await toPng(element, {
    quality: 1,
    pixelRatio: 3,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(dataUrl);
  const ratio = Math.min(pageWidth / imgProps.width, pageHeight / imgProps.height);
  const renderWidth = imgProps.width * ratio;
  const renderHeight = imgProps.height * ratio;
  const offsetX = (pageWidth - renderWidth) / 2;

  pdf.addImage(dataUrl, 'PNG', offsetX, 0, renderWidth, renderHeight, undefined, 'FAST');
  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}
