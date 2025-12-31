
import React, { useState } from 'react';
import { ShipmentMV, ShipmentBarge, ShipmentType, ChecklistStatus } from '../types';
import { calculateRoyaltyAndInvoice, formatCurrency } from '../services/logic';
import CommercialInvoice from './CommercialInvoice';
import ShippingInstruction, { SIRecipient } from './ShippingInstruction';
import StevedoringAppointment from './StevedoringAppointment';
import PackingList from './PackingList';
import DocumentTruthStatement from './DocumentTruthStatement';
import ComplianceChecklist from './ComplianceChecklist';
import LcStatement from './LcStatement';
import { Anchor, Fuel, FileText, ChevronDown, FileOutput, Briefcase, Package, ShieldCheck, ListChecks } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onShipmentUpdate: (shipment: ShipmentMV) => void;
}

const OperationOverview: React.FC<Props> = ({ shipment, onShipmentUpdate }) => {
  const calculation = calculateRoyaltyAndInvoice(shipment);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showPbmLetter, setShowPbmLetter] = useState(false);
  const [showPackingList, setShowPackingList] = useState(false);
  const [showTruthStatement, setShowTruthStatement] = useState(false);
  const [showLcStatement, setShowLcStatement] = useState(false); 
  const [showChecklist, setShowChecklist] = useState(false);
  
  // State for SI Generation
  const [siRecipient, setSiRecipient] = useState<SIRecipient | null>(null);
  const [showSiDropdown, setShowSiDropdown] = useState(false);

  // Helper to trigger SI from Checklist (default to Surveyor for generic checklist action)
  const handleGenericSI = () => {
     setSiRecipient('SURVEYOR');
  }

  // Handle Checklist Status Updates
  const handleChecklistStatusChange = (itemId: string, status: ChecklistStatus) => {
    const currentStatuses = shipment.checklistStatuses || {};
    const updatedShipment = {
        ...shipment,
        checklistStatuses: {
            ...currentStatuses,
            [itemId]: status
        }
    };
    onShipmentUpdate(updatedShipment);
  };

  return (
    <div className="space-y-6">
      {showInvoice && (
        <CommercialInvoice shipment={shipment} onClose={() => setShowInvoice(false)} />
      )}

      {showPackingList && (
        <PackingList shipment={shipment} onClose={() => setShowPackingList(false)} />
      )}

      {showTruthStatement && (
        <DocumentTruthStatement shipment={shipment} onClose={() => setShowTruthStatement(false)} />
      )}

      {showLcStatement && (
        <LcStatement shipment={shipment} onClose={() => setShowLcStatement(false)} />
      )}

      {siRecipient && (
        <ShippingInstruction 
          shipment={shipment} 
          recipientType={siRecipient} 
          onClose={() => setSiRecipient(null)} 
        />
      )}

      {showPbmLetter && (
        <StevedoringAppointment 
            shipment={shipment}
            onClose={() => setShowPbmLetter(false)}
        />
      )}

      {/* Compliance Checklist Modal */}
      {showChecklist && (
        <ComplianceChecklist 
            shipment={shipment}
            onClose={() => setShowChecklist(false)}
            onStatusChange={handleChecklistStatusChange}
            actions={{
                openInvoice: () => setShowInvoice(true),
                openPackingList: () => setShowPackingList(true),
                openTruthStatement: () => setShowTruthStatement(true),
                openLcStatement: () => setShowLcStatement(true),
                openSI: handleGenericSI,
                openPbmLetter: () => setShowPbmLetter(true)
            }}
        />
      )}

      {/* Shipment Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center space-x-2 text-primary-600 mb-1">
                <Anchor size={18} />
                <span className="text-xs font-bold uppercase tracking-wide">
                    {shipment.type === ShipmentType.MOTHER_VESSEL ? 'Mother Vessel' : 'Barge Shipment'}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{shipment.vesselName}</h1>
              <p className="text-slate-500 text-sm">Voyage: {shipment.voyageNumber}</p>
            </div>
            
            <div className="text-right flex flex-col items-end space-y-2">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-sm font-semibold">
                    {shipment.status}
                </div>
                
                {/* Main Action Bar */}
                <div className="flex flex-wrap gap-2 justify-end">
                   
                   {/* COMPLIANCE CHECKLIST BUTTON (PRIMARY) */}
                   <button 
                    onClick={() => setShowChecklist(true)}
                    className="flex items-center space-x-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors shadow-lg ring-2 ring-offset-2 ring-slate-800 animate-pulse-slow"
                  >
                    <ListChecks size={16} />
                    <span>Compliance Checklist</span>
                  </button>
                   
                   <div className="h-8 w-px bg-slate-300 mx-1"></div>

                   {/* PBM Letter Button (Only for MV) */}
                   {shipment.type === ShipmentType.MOTHER_VESSEL && (
                       <button 
                        onClick={() => setShowPbmLetter(true)}
                        className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors shadow-sm"
                        title="Surat Penunjukan PBM"
                      >
                        <Briefcase size={16} />
                        <span className="hidden xl:inline">PBM Letter</span>
                      </button>
                   )}

                   {/* SI Generation Dropdown */}
                   <div className="relative">
                      <button 
                        onClick={() => setShowSiDropdown(!showSiDropdown)}
                        className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        <FileOutput size={16} />
                        <span className="hidden xl:inline">Generate SI</span>
                        <ChevronDown size={14} />
                      </button>
                      
                      {showSiDropdown && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 z-20 py-1">
                          <button onClick={() => { setSiRecipient('MINER'); setShowSiDropdown(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600">To Miner</button>
                          <button onClick={() => { setSiRecipient('SURVEYOR'); setShowSiDropdown(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600">To Surveyor</button>
                          <button onClick={() => { setSiRecipient('BARGE_AGENT'); setShowSiDropdown(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600">To Barge Agent</button>
                          <button onClick={() => { setSiRecipient('PPJK'); setShowSiDropdown(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600">To PPJK</button>
                          <button onClick={() => { setSiRecipient('VESSEL_AGENT'); setShowSiDropdown(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600">To Vessel Agent</button>
                        </div>
                      )}
                   </div>

                   {/* Legal Truth Statement Button */}
                   <button 
                    onClick={() => setShowTruthStatement(true)}
                    className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors shadow-sm"
                    title="Surat Pernyataan Kebenaran Dokumen"
                  >
                    <ShieldCheck size={16} />
                    <span className="hidden xl:inline">Legal</span>
                  </button>

                   {/* Packing List Button */}
                   <button 
                    onClick={() => setShowPackingList(true)}
                    className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    <Package size={16} />
                    <span className="hidden xl:inline">Packing List</span>
                  </button>

                   {/* Invoice Button */}
                   <button 
                    onClick={() => setShowInvoice(true)}
                    className="flex items-center space-x-2 bg-primary-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-primary-700 transition-colors shadow-sm"
                  >
                    <FileText size={16} />
                    <span className="hidden xl:inline">Invoice</span>
                  </button>
                </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase">Buyer</p>
                <p className="font-semibold text-slate-700 truncate">{shipment.buyerName}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase">Contract Base Price</p>
                <p className="font-semibold text-slate-700">{formatCurrency(shipment.basePrice, 'USD')}</p>
            </div>
             <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase">Total Tonnage</p>
                <p className="font-semibold text-slate-700">{calculation.totalTonnage.toLocaleString()} MT</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase">Est. Invoice</p>
                <p className="font-semibold text-emerald-600">{formatCurrency(calculation.totalInvoiceAmount, 'USD')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Feeder / Barge List */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            Feeder Operations
            <span className="ml-2 bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">{shipment.barges.length} Barges</span>
        </h3>
        <div className="grid gap-4">
            {shipment.barges.map((barge: ShipmentBarge) => (
                <div key={barge.id} className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-indigo-50 rounded text-indigo-600">
                                <ShipIcon />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">{barge.bargeName}</h4>
                                <p className="text-xs text-slate-500">Tug: {barge.tugBoatName}</p>
                            </div>
                        </div>
                        <div className="text-right">
                             <p className="text-xs text-slate-400">Draft Survey</p>
                             <p className="font-mono font-bold text-slate-700">{barge.draftSurveyTonnage.toLocaleString()} MT</p>
                        </div>
                    </div>
                    
                    {/* Cargo Sources (Split Cargo Logic) */}
                    <div className="bg-slate-50 rounded p-3 space-y-2">
                        <p className="text-xs font-semibold text-slate-500 uppercase flex items-center">
                            <Fuel size={12} className="mr-1" /> Cargo Sources
                        </p>
                        {barge.cargoSources.map(source => (
                            <div key={source.id} className="flex justify-between text-sm items-center border-l-2 border-slate-300 pl-3">
                                <div>
                                    <span className="text-slate-700 font-medium">{source.supplierName}</span>
                                    <span className="text-xs text-slate-400 mx-1">•</span>
                                    <span className="text-slate-500 text-xs">{source.mineLocation}</span>
                                </div>
                                <div className="text-right flex items-center space-x-4">
                                    <span className="text-slate-600">{source.tonnage.toLocaleString()} MT</span>
                                    <span className="text-xs px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded border border-amber-200">
                                        GCV {source.actualGCV}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

// Simple Icon SVG component
const ShipIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.9 5.8 2.8 8"/><path d="M10 10V4a2 2 0 0 1 2-2a2 2 0 0 1 2 2v6"/><path d="M12 10a2.5 2.5 0 0 1 0 5a2.5 2.5 0 0 1 0-5Z"/></svg>
)

export default OperationOverview;
