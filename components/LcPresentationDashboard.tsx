import React, { useState } from 'react';
import { DocumentRecord, DocumentStatus, ShipmentMV, DiscrepancyResult } from '../types';
import { FileCheck, AlertTriangle, Loader2, CheckCircle2, XCircle, Eye, Banknote, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';
import { performFullDiscrepancyCheck } from '../services/aiService';

interface Props {
  documents: DocumentRecord[];
  lcNumber: string;
  // We need the full shipment object now to do real checks
  shipment?: ShipmentMV; 
}

const LcPresentationDashboard: React.FC<Props> = ({ documents, lcNumber, shipment }) => {
  const [analyzingMap, setAnalyzingMap] = useState<Record<string, boolean>>({});
  const [resultsMap, setResultsMap] = useState<Record<string, DiscrepancyResult>>({});
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  // Filter only documents required for L/C
  const requiredDocs = documents.filter(d => d.isRequiredForLC);
  const readyDocs = requiredDocs.filter(d => d.status === DocumentStatus.APPROVED || d.status === DocumentStatus.ISSUED);
  
  // Calculate readiness based on Clean Status (No Errors)
  const cleanDocsCount = Object.values(resultsMap).filter((r: DiscrepancyResult) => !r.hasError).length;
  // Simple progress: (Ready Docs + Clean Docs Check) / (Total * 2) -> just conceptual
  const progress = Math.round((readyDocs.length / requiredDocs.length) * 100);

  const handleAnalyze = async (doc: DocumentRecord) => {
    if (!shipment) return;

    setAnalyzingMap(prev => ({ ...prev, [doc.id]: true }));
    
    // Call the Hybrid Service
    const result = await performFullDiscrepancyCheck(shipment, doc);
    
    setResultsMap(prev => ({ ...prev, [doc.id]: result }));
    setAnalyzingMap(prev => ({ ...prev, [doc.id]: false }));
    setExpandedDoc(doc.id); // Auto expand to show results
  };

  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ISSUED:
      case DocumentStatus.APPROVED:
        return 'bg-green-100 text-green-700 border-green-200';
      case DocumentStatus.REVIEW_REQUIRED:
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case DocumentStatus.DRAFT_UPLOADED:
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">L/C Presentation Readiness</h2>
          <p className="text-sm text-slate-500 mt-1">L/C Ref: <span className="font-mono font-medium text-slate-700">{lcNumber}</span></p>
          <div className="mt-2 text-xs text-slate-400 flex items-center">
             <ShieldAlert size={12} className="mr-1 text-primary-500" />
             <span>AI Discrepancy Checker Active (UCP 600 Rules)</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary-600">{progress}%</div>
          <p className="text-xs text-slate-500">Document Collated</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-2 mb-8">
        <div 
          className="bg-primary-600 h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Document Checklist */}
      <div className="space-y-3">
        {requiredDocs.map(doc => {
          const result = resultsMap[doc.id];
          const isAnalyzing = analyzingMap[doc.id];
          const isExpanded = expandedDoc === doc.id;

          return (
            <div key={doc.id} className="border border-slate-200 rounded-lg overflow-hidden transition-all">
                {/* Header Row */}
                <div className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 cursor-pointer" onClick={() => setExpandedDoc(isExpanded ? null : doc.id)}>
                    <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-lg ${
                        doc.status === DocumentStatus.ISSUED ? 'bg-green-50' : 'bg-slate-100'
                    }`}>
                        <FileCheck size={20} className={
                        doc.status === DocumentStatus.ISSUED ? 'text-green-600' : 'text-slate-400'
                        } />
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-800 text-sm">{doc.docType.replace('_', ' ')}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getStatusColor(doc.status)}`}>
                            {doc.status.replace('_', ' ')}
                        </span>
                        
                        {/* Discrepancy Status Tag */}
                        {result && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold flex items-center ${
                                result.hasError 
                                ? 'bg-red-100 text-red-700 border-red-200' 
                                : 'bg-emerald-100 text-emerald-700 border-emerald-200'
                            }`}>
                                {result.hasError ? <XCircle size={10} className="mr-1"/> : <CheckCircle2 size={10} className="mr-1"/>}
                                {result.hasError ? 'DISCREPANT' : 'CLEAN'}
                            </span>
                        )}
                        </div>
                    </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleAnalyze(doc); }}
                            disabled={isAnalyzing}
                            className={`flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                                result 
                                ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                : 'bg-primary-50 text-primary-700 border-primary-100 hover:bg-primary-100'
                            }`}
                        >
                            {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <ShieldAlert size={14} />}
                            <span>{isAnalyzing ? 'Scanning...' : result ? 'Re-Scan' : 'Check Discrepancy'}</span>
                        </button>
                        {isExpanded ? <ChevronUp size={16} className="text-slate-400"/> : <ChevronDown size={16} className="text-slate-400"/>}
                    </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                    <div className="bg-slate-50 p-4 border-t border-slate-200 text-sm">
                        {!result && (
                            <p className="text-slate-500 italic text-center py-2">No analysis performed yet. Click "Check Discrepancy" to start.</p>
                        )}

                        {result && (
                            <div className="space-y-4">
                                {/* Rule Based Results */}
                                <div>
                                    <h5 className="font-bold text-slate-700 mb-2 flex items-center text-xs uppercase tracking-wider">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                        System Logic Checks
                                    </h5>
                                    {result.ruleBasedErrors.length > 0 ? (
                                        <ul className="space-y-1">
                                            {result.ruleBasedErrors.map((err, i) => (
                                                <li key={i} className="flex items-start text-red-600 bg-red-50 p-2 rounded border border-red-100">
                                                    <XCircle size={14} className="mr-2 mt-0.5 shrink-0" />
                                                    <span>{err}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="flex items-center text-green-700 bg-green-50 p-2 rounded border border-green-100">
                                            <CheckCircle2 size={14} className="mr-2" />
                                            <span>Math & Data Validation Passed</span>
                                        </div>
                                    )}
                                </div>

                                {/* AI Results */}
                                <div>
                                    <h5 className="font-bold text-slate-700 mb-2 flex items-center text-xs uppercase tracking-wider">
                                        <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                                        Gemini AI Semantic Analysis
                                    </h5>
                                    {result.aiAnalysisErrors.length > 0 ? (
                                        <ul className="space-y-1">
                                            {result.aiAnalysisErrors.map((err, i) => (
                                                <li key={i} className="flex items-start text-amber-700 bg-amber-50 p-2 rounded border border-amber-100">
                                                    <AlertTriangle size={14} className="mr-2 mt-0.5 shrink-0" />
                                                    <span>{err}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="flex items-center text-green-700 bg-green-50 p-2 rounded border border-green-100">
                                            <CheckCircle2 size={14} className="mr-2" />
                                            <span>No Semantic Issues Found by AI</span>
                                        </div>
                                    )}
                                </div>

                                <div className="text-xs text-slate-400 text-right pt-2 border-t border-slate-200">
                                    Last Checked: {new Date(result.checkedAt).toLocaleString()}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end space-x-3">
        <button className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 border border-slate-300 rounded-lg">
          Generate Covering Letter
        </button>
        <button 
            disabled={progress < 100}
            className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center space-x-2 ${
                progress < 100 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200'
            }`}
        >
          <Banknote size={16} />
          <span>Submit to Bank</span>
        </button>
      </div>
    </div>
  );
};

export default LcPresentationDashboard;