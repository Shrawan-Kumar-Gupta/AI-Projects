import React, { useState } from 'react';
import { Share2, Download, QrCode, Calendar, FileText, X, Check, Copy } from 'lucide-react';
import { TripPlan } from '../types';

interface ShareExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripPlan: TripPlan;
}

export const ShareExportModal: React.FC<ShareExportModalProps> = ({
  isOpen,
  onClose,
  tripPlan,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/?trip=${tripPlan.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(tripPlan, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${tripPlan.destination.toLowerCase().replace(/[^a-z0-9]/g, '_')}_itinerary.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCalendarSync = () => {
    // Generate .ics file content
    let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//VoyageAI//NONSGML Itinerary//EN\n`;
    tripPlan.days.forEach((day) => {
      day.items.forEach((item) => {
        icsContent += `BEGIN:VEVENT\nSUMMARY:${item.title} - ${item.locationName}\nDESCRIPTION:${item.description}\nEND:VEVENT\n`;
      });
    });
    icsContent += `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'voyageai_trip.ics');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-teal-400" />
            <h3 className="text-base font-bold text-white font-display">Export & Share Itinerary</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Share Link */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Shareable Web Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 select-all"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:bg-teal-400 flex items-center gap-1.5 shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* QR Code Simulation */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white p-2 rounded-xl flex items-center justify-center shrink-0">
                <QrCode className="w-12 h-12 text-slate-950" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Trip QR Code</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Scan with camera to open itinerary instantly on mobile devices.
                </div>
              </div>
            </div>
          </div>

          {/* Export Options Buttons */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <button
              onClick={handleCalendarSync}
              className="p-3 bg-slate-950 border border-slate-800 hover:border-teal-500/50 rounded-xl text-center space-y-1 transition-all"
            >
              <Calendar className="w-5 h-5 text-teal-400 mx-auto" />
              <div className="text-[11px] font-bold text-white">Sync Calendar</div>
            </button>

            <button
              onClick={handlePrintPdf}
              className="p-3 bg-slate-950 border border-slate-800 hover:border-teal-500/50 rounded-xl text-center space-y-1 transition-all"
            >
              <FileText className="w-5 h-5 text-cyan-400 mx-auto" />
              <div className="text-[11px] font-bold text-white">Print / PDF</div>
            </button>

            <button
              onClick={handleDownloadJson}
              className="p-3 bg-slate-950 border border-slate-800 hover:border-teal-500/50 rounded-xl text-center space-y-1 transition-all"
            >
              <Download className="w-5 h-5 text-emerald-400 mx-auto" />
              <div className="text-[11px] font-bold text-white">Export JSON</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
