import React from 'react';
import { ShipmentMV } from '../types';
import { X, Printer } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
}

const StevedoringAppointment: React.FC<Props> = ({ shipment, onClose }) => {
  // Date Formatting for Indonesia
  const currentDate = new Date();
  const dateString = currentDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const startLoadingDate = new Date(new Date(shipment.eta).getTime() + (2 * 24 * 60 * 60 * 1000)).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const etaDate = new Date(shipment.eta).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // Calculate total tonnage
  const totalQty = shipment.barges.reduce((acc, b) => acc + b.totalTonnage, 0).toLocaleString();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden">
          <div>
            <h2 className="font-bold">Surat Penunjukan PBM Preview</h2>
            <p className="text-xs text-slate-400">Stevedoring Appointment Letter</p>
          </div>
          <div className="flex space-x-4">
            <button onClick={() => window.print()} className="flex items-center space-x-2 bg-primary-600 px-4 py-2 rounded hover:bg-primary-700">
              <Printer size={16} /> <span>Print</span>
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* LETTER CONTENT - PRINTABLE AREA */}
        <div className="p-12 overflow-y-auto custom-scroll text-sm font-serif text-black bg-white" id="letter-print">
          
          {/* OFFICIAL LETTERHEAD (KOP SURAT) */}
          <div className="flex items-center justify-between border-b-4 border-double border-black pb-4 mb-8">
            <div className="flex items-center space-x-4">
               {/* Dummy Logo SVG */}
               <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="#b91c1c" strokeWidth="5" />
                  <path d="M30 70 L50 30 L70 70 Z" fill="#b91c1c" />
                  <text x="50" y="85" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="bold">NCE GROUP</text>
               </svg>
               <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-wide">PT. NUSANTARA COAL ENERGY</h1>
                  <p className="text-sm font-bold text-slate-600">Global Energy & Logistics Solution</p>
               </div>
            </div>
            <div className="text-right text-xs text-slate-600">
                <p>Menara Standard Chartered Lt. 30</p>
                <p>Jl. Prof. Dr. Satrio No. 164</p>
                <p>Jakarta Selatan 12930, Indonesia</p>
                <p>Phone: +62 21 555 8888 | Email: ops@nce-energy.com</p>
            </div>
          </div>

          {/* Letter Metadata */}
          <div className="mb-6">
            <p className="mb-6">Jakarta, {dateString}</p>

            <div className="mb-6">
                <p>Kepada Yth.</p>
                <p className="font-bold uppercase">{shipment.stevedore || 'PT. GAJAH UNGGUL INFRA SEJAHTERA'}</p>
                <p>Di</p>
                <p className="pl-4">Tempat</p>
            </div>

            <div className="font-bold underline mb-6">
                Hal: Surat Penunjukan Perusahaan Bongkar Muat (PBM)
            </div>
          </div>

          {/* Body */}
          <div className="space-y-4 text-justify leading-relaxed">
            <p>Dengan hormat,</p>
            
            <p>
                Sehubungan dengan rencana pemuatan Batubara kami di {shipment.portOfLoading}, 
                bersama ini kami menunjuk perusahaan Bapak/Ibu untuk melakukan pekerjaan Muat Barang Ekspor 
                dengan data sebagai berikut:
            </p>

            <div className="pl-4 py-2">
                <table className="w-full max-w-2xl">
                    <tbody>
                        <tr>
                            <td className="py-1 w-8">1.</td>
                            <td className="py-1 w-40 font-bold">Vessel</td>
                            <td className="py-1 font-bold uppercase">: {shipment.vesselName}</td>
                        </tr>
                        <tr>
                            <td className="py-1">2.</td>
                            <td className="py-1 font-bold">ETA</td>
                            <td className="py-1">: {etaDate}</td>
                        </tr>
                        <tr>
                            <td className="py-1">3.</td>
                            <td className="py-1 font-bold">Rencana Mulai Muat</td>
                            <td className="py-1">: {startLoadingDate} (Subject to Readiness)</td>
                        </tr>
                        <tr>
                            <td className="py-1">4.</td>
                            <td className="py-1 font-bold">Pelabuhan Muat</td>
                            <td className="py-1">: {shipment.portOfLoading}</td>
                        </tr>
                         <tr>
                            <td className="py-1">5.</td>
                            <td className="py-1 font-bold">Pelabuhan Tujuan</td>
                            <td className="py-1">: {shipment.portOfDischarge}</td>
                        </tr>
                         <tr>
                            <td className="py-1">6.</td>
                            <td className="py-1 font-bold">Quantity</td>
                            <td className="py-1 font-bold">: {totalQty} MT (as per MV Stowage Plan)</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p>
                Demikian yang dapat kami sampaikan dan Shipping Instruction kami lampirkan. 
                Atas perhatian Bapak/Ibu kami ucapkan terima kasih.
            </p>
          </div>

          {/* Footer & Signature with Stamp */}
          <div className="mt-16">
            <p className="mb-4">Sincerely yours,</p>
            <p className="font-bold">PT. NUSANTARA COAL ENERGY</p>
            
            <div className="relative h-32 w-48 my-2">
                {/* Dummy Stamp & Signature */}
                <svg viewBox="0 0 200 150" className="absolute top-0 left-0 w-full h-full transform -rotate-6 opacity-90">
                    {/* Stamp Circle */}
                    <circle cx="100" cy="75" r="60" stroke="#1d4ed8" strokeWidth="3" fill="none" opacity="0.6" />
                    <circle cx="100" cy="75" r="56" stroke="#1d4ed8" strokeWidth="1" fill="none" opacity="0.6" />
                    <path id="curve" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                    <text width="200" fontSize="12" fill="#1d4ed8" fontWeight="bold" letterSpacing="2">
                        <textPath href="#curve" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                    </text>
                    <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#1d4ed8" fontWeight="bold">INDONESIA</text>
                    
                    {/* Signature Scribble */}
                    <path d="M 60 80 Q 80 60 100 90 T 140 70" stroke="black" strokeWidth="2" fill="none" />
                    <path d="M 70 85 L 130 85" stroke="black" strokeWidth="1" />
                </svg>
            </div>

            <div className="font-bold underline">RIDHO HERMAN</div>
            <div>Head of Logistics</div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StevedoringAppointment;