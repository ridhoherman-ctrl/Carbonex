
import React, { useState, useRef } from 'react';
import { ShipmentMV, ShipmentType, ChecklistStatus, ChecklistItem, ChecklistAction } from '../types';
import { CHECKLIST_STAGES } from '../constants'; // Imported centralized config
import { CheckCircle2, Circle, FileText, Upload, ChevronDown, ChevronUp, AlertCircle, PlayCircle, X, FileCheck, RefreshCw } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
  onStatusChange: (id: string, status: ChecklistStatus) => void;
  // Typed actions based on centralized definition
  actions: Record<ChecklistAction, () => void>;
}

const ComplianceChecklist: React.FC<Props> = ({ shipment, onClose, onStatusChange, actions }) => {
  const [expandedStage, setExpandedStage] = useState<string | null>('stage-ls');
  
  // File Upload State Handling
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);

  const toggleVerify = (item: ChecklistItem, currentStatus: ChecklistStatus) => {
    // Toggle Logic: If Verified, go back to Pending. If not, go to Verified.
    const newStatus: ChecklistStatus = currentStatus === 'VERIFIED' ? 'PENDING' : 'VERIFIED';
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
            
            {/* Render items from centralized CHECKLIST_STAGES */}
            {CHECKLIST_STAGES.map((stage) => {
                // Filter items based on Shipment Type
                // Map status from shipment.checklistStatuses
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
                                                onClick={() => toggleVerify(item, currentStatus)}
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