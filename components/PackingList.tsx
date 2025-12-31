import React from 'react';
import { ShipmentMV, ShipmentType } from '../types';
import { calculateRoyaltyAndInvoice } from '../services/logic';
import { X, Printer } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
}

const PackingList: React.FC<Props> = ({ shipment, onClose }) => {
  const calculation = calculateRoyaltyAndInvoice(shipment);
  const currentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const docNumber = `PL/${shipment.voyageNumber}/NCE/${new Date().getMonth() + 1}/${new Date().getFullYear()}`;

  // Determine Vessel Name display based on type
  const vesselDisplay = shipment.type === ShipmentType.MOTHER_VESSEL 
    ? shipment.vesselName 
    : `${shipment.barges[0]?.tugBoatName || 'TBA'} / ${shipment.barges[0]?.bargeName || 'TBA'}`;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden">
          <div>
            <h2 className="font-bold">Packing List Preview</h2>
            <p className="text-xs text-slate-400">Export Document</p>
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

        {/* DOC CONTENT - PRINTABLE AREA */}
        <div className="p-12 overflow-y-auto custom-scroll text-sm font-sans text-black bg-white relative" id="packing-list-print">
          
          {/* OFFICIAL LETTERHEAD (KOP SURAT) */}
          <div className="flex items-center justify-between border-b-4 border-double border-black pb-4 mb-12">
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
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-10">
            <h1 className="text-xl font-bold underline uppercase tracking-widest">PACKING LIST</h1>
          </div>

          {/* Main Details Grid */}
          <div className="grid grid-cols-[220px_1fr] gap-y-6 text-sm leading-relaxed">
            
            <div className="font-bold text-slate-700">No.</div>
            <div className="font-semibold uppercase">: {docNumber}</div>

            <div className="font-bold text-slate-700">Tanggal</div>
            <div className="uppercase">: {currentDate.toUpperCase()}</div>

            <div className="font-bold text-slate-700">Shipper</div>
            <div>
                <span className="font-bold uppercase block mb-1">: PT. NUSANTARA COAL ENERGY</span>
                <span className="block pl-3 w-3/4">
                    Menara Standard Chartered Lt. 30, Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan 12930, Indonesia
                </span>
            </div>

            <div className="font-bold text-slate-700">Consignee</div>
            <div>
                <span className="font-bold uppercase block mb-1">: {shipment.buyerName}</span>
                <span className="block pl-3 w-3/4 whitespace-pre-line uppercase">
                    {shipment.buyerAddress}
                </span>
            </div>

            <div className="font-bold text-slate-700">Notify Party</div>
            <div>
                <span className="font-bold uppercase block mb-1">: {shipment.buyerName}</span>
                <span className="block pl-3 w-3/4 uppercase">
                    (SAME AS CONSIGNEE)
                </span>
            </div>

            <div className="font-bold text-slate-700">Port of Loading</div>
            <div className="uppercase">: {shipment.portOfLoading}</div>

            <div className="font-bold text-slate-700">Port of Discharge</div>
            <div className="uppercase">: {shipment.portOfDischarge}</div>

            <div className="font-bold text-slate-700">Vessel Name</div>
            <div className="uppercase">: {vesselDisplay}</div>

            <div className="font-bold text-slate-700">Quantity</div>
            <div className="font-bold uppercase">: {calculation.totalTonnage.toLocaleString(undefined, { minimumFractionDigits: 3 })} MT</div>
          </div>

          {/* Footer / Signature */}
          <div className="mt-20">
            <p className="mb-4 text-sm">Signed by</p>
            <p className="font-bold">PT. NUSANTARA COAL ENERGY</p>
            
            <div className="relative h-32 w-48 my-2">
                {/* Dummy Stamp & Signature */}
                <svg viewBox="0 0 200 150" className="absolute top-0 left-0 w-full h-full transform -rotate-6 opacity-90">
                    {/* Stamp Circle */}
                    <circle cx="100" cy="75" r="60" stroke="#1d4ed8" strokeWidth="3" fill="none" opacity="0.6" />
                    <circle cx="100" cy="75" r="56" stroke="#1d4ed8" strokeWidth="1" fill="none" opacity="0.6" />
                    <path id="curve-pl" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                    <text width="200" fontSize="12" fill="#1d4ed8" fontWeight="bold" letterSpacing="2">
                        <textPath href="#curve-pl" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                    </text>
                    <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#1d4ed8" fontWeight="bold">INDONESIA</text>
                    
                    {/* Signature Scribble */}
                    <path d="M 60 80 Q 80 60 100 90 T 140 70" stroke="black" strokeWidth="2" fill="none" />
                    <path d="M 70 85 L 130 85" stroke="black" strokeWidth="1" />
                </svg>
            </div>

            <div className="font-bold underline uppercase">RIDHO HERMAN</div>
            <div className="font-bold text-sm">Head of Logistics</div>
          </div>

          {/* Footer Bottom Bar */}
          <div className="absolute bottom-0 left-0 w-full p-8 flex justify-between items-end">
             <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span>www.nce-energy.com</span>
                <span>|</span>
                <span>info@nce-energy.com</span>
             </div>
             <div className="h-2 w-24 bg-red-700"></div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PackingList;