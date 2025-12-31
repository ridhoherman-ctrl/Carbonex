import React, { useState, useRef } from 'react';
import { ShipmentMV, ShipmentType, ChecklistStatus } from '../types';
import { CheckCircle2, Circle, FileText, Upload, ChevronDown, ChevronUp, AlertCircle, PlayCircle, X, FileCheck, RefreshCw } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
  onStatusChange: (id: string, status: ChecklistStatus) => void;
  // Actions to trigger generators defined in parent
  actions: {
    openInvoice: () => void;
    openPackingList: () => void;
    openTruthStatement: () => void;
    openLcStatement: () => void; 
    openSI: () => void;
    openPbmLetter: () => void;
  }
}

interface ChecklistItem {
  id: string;
  label: string;
  requiredFor: 'MV' | 'BARGE' | 'BOTH';
  isSystemGenerated: boolean;
  actionKey?: keyof Props['actions']; // Map to the actions prop
  defaultStatus: ChecklistStatus;
  status?: ChecklistStatus; // New field to hold current status
}

interface ProcessStage {
  id: string;
  title: string;
  description: string;
  items: ChecklistItem[];
}

const ComplianceChecklist: React.FC<Props> = ({ shipment, onClose, onStatusChange, actions }) => {
  const [expandedStage, setExpandedStage] = useState<string | null>('stage-ls');
  
  // File Upload State Handling
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);

  // --- BUSINESS LOGIC: DEFINING THE COMPLIANCE FLOW ---
  const stages: ProcessStage[] = [
    {
      id: 'stage-pre',
      title: '1. Pre-Shipment & Royalty (MOMS)',
      description: 'Persyaratan sebelum muat & Pembayaran PNBP',
      items: [
        { id: 'pre-1', label: 'Sales Contract (Signed)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'UPLOADED' },
        { id: 'pre-2', label: 'Shipping Instruction (SI) to Miner', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openSI', defaultStatus: 'PENDING' },
        { id: 'pre-3', label: 'Bukti Bayar Royalty (Billing PNBP/MOMS)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'pre-4', label: 'SKAB (Surat Keterangan Asal Barang) - Asli', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'pre-5', label: 'Surat Kirim Miner - Asli', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'pre-6', label: 'Laporan Hasil Verifikasi (LHV) - If Required', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
      ]
    },
    {
      id: 'stage-ls',
      title: '2. Penerbitan Laporan Surveyor (LS)',
      description: 'Syarat wajib Ekspor (INSW/Kemendag)',
      items: [
        { id: 'ls-1', label: 'Surat Pernyataan Kebenaran Dokumen (Legal)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openTruthStatement', defaultStatus: 'PENDING' },
        { id: 'ls-0', label: 'Surat Pernyataan Penggunaan L/C (Permendag 102)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openLcStatement', defaultStatus: 'PENDING' },
        { id: 'ls-2', label: 'Shipping Instruction (SI) to Surveyor', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openSI', defaultStatus: 'PENDING' },
        { id: 'ls-3', label: 'Commercial Invoice (Proforma/Final)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openInvoice', defaultStatus: 'PENDING' },
        { id: 'ls-4', label: 'Packing List (Proforma/Final)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openPackingList', defaultStatus: 'PENDING' },
        { id: 'ls-5', label: 'Draft Bill of Lading (Konsep B/L)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'ls-6', label: 'Stowage Plan (Rencana Muat)', requiredFor: 'MV', isSystemGenerated: false, defaultStatus: 'PENDING' },
      ]
    },
    {
      id: 'stage-customs',
      title: '3. Customs Clearance (PEB & NPE)',
      description: 'Pemberitahuan Ekspor Barang ke Bea Cukai',
      items: [
        { id: 'cus-1', label: 'Draft LS (Laporan Surveyor)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'cus-2', label: 'Commercial Invoice (Final)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openInvoice', defaultStatus: 'PENDING' },
        { id: 'cus-3', label: 'Packing List (Final)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openPackingList', defaultStatus: 'PENDING' },
        { id: 'cus-4', label: 'Polis Asuransi (Marine Cargo Insurance)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'cus-5', label: 'Bukti Setor Pajak Ekspor (Billing Bea Keluar)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'cus-6', label: 'Surat Penunjukan PPJK (Instruction)', requiredFor: 'BOTH', isSystemGenerated: true, actionKey: 'openSI', defaultStatus: 'PENDING' },
      ]
    },
    {
      id: 'stage-ops',
      title: '4. Port Operations & Clearance',
      description: 'Syarat Berlayar (Harbour Master)',
      items: [
        { id: 'ops-1', label: 'Surat Penunjukan PBM (Stevedoring)', requiredFor: 'MV', isSystemGenerated: true, actionKey: 'openPbmLetter', defaultStatus: 'PENDING' },
        { id: 'ops-2', label: 'Mate\'s Receipt (Resi Mualim)', requiredFor: 'MV', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'ops-3', label: 'Manifest Cargo', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'ops-4', label: 'SPB (Surat Persetujuan Berlayar)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
      ]
    },
    {
      id: 'stage-bank',
      title: '5. Banking & L/C Negotiation',
      description: 'Penyerahan dokumen ke Bank (Discrepancy Check)',
      items: [
        { id: 'bnk-1', label: 'Full Set Original Clean on Board B/L (3/3)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'bnk-2', label: 'Certificate of Analysis (COA)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'bnk-3', label: 'Certificate of Weight (COW)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'bnk-4', label: 'Certificate of Origin (COO / SKA)', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
        { id: 'bnk-5', label: 'Beneficiary Certificate', requiredFor: 'BOTH', isSystemGenerated: false, defaultStatus: 'PENDING' },
      ]
    }
  ];

  const toggleVerify = (item: ChecklistItem) => {
    // Current status is now available directly on the item due to mapping
    const current = item.status || 'PENDING';
    // Toggle Logic: If Verified, go back to Pending. If not, go to Verified.
    const newStatus: ChecklistStatus = current === 'VERIFIED' ? 'PENDING' : 'VERIFIED';
    onStatusChange(item.id, newStatus);
  };

  const toggleAccordion = (id: string) => {
    setExpandedStage(expandedStage === id ? null : id);
  };

  // --- FILE UPLOAD HANDLERS ---
  const handleUploadClick = (itemId: string) => {
    setActiveUploadId(itemId);
    if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset input to allow re-uploading same file
        fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUploadId) {
        // Here we would typically upload the file to a server (e.g., S3)
        console.log(`Uploading file: ${file.name} for Item ID: ${activeUploadId}`);
        onStatusChange(activeUploadId, 'UPLOADED');
    }
    setActiveUploadId(null);
  };

  const getStatusIcon = (status: ChecklistStatus) => {
      switch (status) {
          case 'VERIFIED': return <CheckCircle2 size={18} className="text-green-600" />;
          case 'GENERATED': return <FileText size={18} className="text-blue-600" />;
          case 'UPLOADED': return <FileCheck size={18} className="text-amber-600" />;
          default: return <Circle size={18} className="text-slate-300" />;
      }
  };

  const getStatusLabelStyle = (status: ChecklistStatus) => {
      switch (status) {
          case 'VERIFIED': return 'text-green-700 font-medium line-through decoration-green-500/30';
          case 'GENERATED': return 'text-blue-700 font-medium';
          case 'UPLOADED': return 'text-amber-700 font-medium';
          default: return 'text-slate-700';
      }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-slideLeft">
        
        {/* Hidden File Input */}
        <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
        />

        {/* Header */}
        <div className="p-6 bg-slate-800 text-white flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-2 mb-1">
                 <h2 className="text-xl font-bold">Compliance Checklist</h2>
                 <span className={`text-[10px] px-2 py-0.5 rounded border ${shipment.type === ShipmentType.MOTHER_VESSEL ? 'bg-indigo-500 border-indigo-400' : 'bg-blue-500 border-blue-400'}`}>
                    {shipment.type === ShipmentType.MOTHER_VESSEL ? 'MODE: MOTHER VESSEL' : 'MODE: BARGE'}
                 </span>
            </div>
            <p className="text-sm text-slate-400">Buyer: {shipment.buyerName}</p>
            <p className="text-xs text-slate-500 mt-1">Voyage: {shipment.voyageNumber}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content - Accordion List */}
        <div className="flex-1 overflow-y-auto custom-scroll bg-slate-50 p-6 space-y-4">
            
            {stages.map((stage) => {
                // Filter items based on Shipment Type
                // Map status from props to item.status
                const relevantItems = stage.items
                    .filter(i => i.requiredFor === 'BOTH' || (shipment.type === ShipmentType.MOTHER_VESSEL ? i.requiredFor === 'MV' : i.requiredFor === 'BARGE'))
                    .map(item => ({
                        ...item,
                        status: shipment.checklistStatuses?.[item.id] || item.defaultStatus || 'PENDING'
                    }));

                const completedCount = relevantItems.filter(i => i.status === 'VERIFIED').length;
                const totalCount = relevantItems.length;
                const isComplete = completedCount === totalCount && totalCount > 0;

                return (
                    <div key={stage.id} className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                        <button 
                            onClick={() => toggleAccordion(stage.id)}
                            className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-full ${isComplete ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                    {isComplete ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                                </div>
                                <div className="text-left">
                                    <h3 className="font-bold text-slate-800">{stage.title}</h3>
                                    <p className="text-xs text-slate-500">{stage.description}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className="text-xs font-semibold text-slate-400">{completedCount}/{totalCount} Verified</span>
                                {expandedStage === stage.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </div>
                        </button>

                        {/* Items List */}
                        {expandedStage === stage.id && (
                            <div className="border-t border-slate-100 divide-y divide-slate-50 bg-slate-50/50">
                                {relevantItems.map((item) => {
                                    const currentStatus = item.status || 'PENDING';
                                    
                                    return (
                                        <div key={item.id} className="p-3 pl-14 pr-4 flex items-center justify-between hover:bg-white transition-colors">
                                            
                                            {/* Status Icon & Label */}
                                            <div 
                                                className="flex items-center space-x-3 cursor-pointer flex-1"
                                                onClick={() => toggleVerify(item)}
                                            >
                                                <div className="transition-colors">
                                                    {getStatusIcon(currentStatus)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className={`text-sm ${getStatusLabelStyle(currentStatus)}`}>
                                                        {item.label}
                                                    </span>
                                                    {currentStatus !== 'PENDING' && currentStatus !== 'VERIFIED' && (
                                                        <span className="text-[10px] uppercase font-bold text-slate-400">
                                                            Status: {currentStatus}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center space-x-2">
                                                {item.isSystemGenerated && item.actionKey ? (
                                                    <button 
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            actions[item.actionKey!](); 
                                                            onStatusChange(item.id, 'GENERATED');
                                                        }}
                                                        className={`flex items-center space-x-1 px-3 py-1 text-xs rounded transition-colors shadow-sm ${
                                                            currentStatus === 'GENERATED' || currentStatus === 'VERIFIED'
                                                            ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                                            : 'bg-primary-600 text-white hover:bg-primary-700'
                                                        }`}
                                                    >
                                                        {currentStatus === 'GENERATED' || currentStatus === 'VERIFIED' ? <RefreshCw size={12} /> : <PlayCircle size={12} />}
                                                        <span>{currentStatus === 'GENERATED' || currentStatus === 'VERIFIED' ? 'Regenerate' : 'Generate'}</span>
                                                    </button>
                                                ) : (
                                                    <button 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleUploadClick(item.id);
                                                        }}
                                                        className={`flex items-center space-x-1 px-3 py-1 border text-xs rounded transition-colors ${
                                                            currentStatus === 'UPLOADED' || currentStatus === 'VERIFIED'
                                                            ? 'bg-amber-50 text-amber-600 border-amber-200'
                                                            : 'bg-white border-slate-300 text-slate-500 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        <Upload size={12} />
                                                        <span>{currentStatus === 'UPLOADED' || currentStatus === 'VERIFIED' ? 'Re-upload' : 'Upload'}</span>
                                                    </button>
                                                )}
                                            </div>

                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white">
            <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500">
                    *Checklist adapts to Export Regulation No. 12/2024
                </p>
                <div className="flex space-x-2">
                    <button className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Save Draft</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm bg-slate-800 text-white rounded-lg hover:bg-slate-900">Done</button>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default ComplianceChecklist;