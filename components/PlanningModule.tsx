
import React, { useState, useEffect } from 'react';
import { ShipmentMV, ShipmentStatus, ShipmentBarge, ShipmentType, PaymentMethod, PaymentMilestone } from '../types';
import { ArrowRight, Save, Plus, Trash2, Ship, Anchor, Briefcase, CheckCircle, LayoutTemplate, Network, FileCheck, ArrowLeft, CreditCard } from 'lucide-react';

interface Props {
  onSave: (shipment: ShipmentMV) => void;
}

const PlanningModule: React.FC<Props> = ({ onSave }) => {
  const [step, setStep] = useState(0); // 0 = Type Selection
  const [selectedType, setSelectedType] = useState<ShipmentType>(ShipmentType.MOTHER_VESSEL);

  // Form State
  const [formData, setFormData] = useState<Partial<ShipmentMV>>({
    id: `SHP-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
    status: ShipmentStatus.NOMINATION,
    barges: [],
    paymentMethod: PaymentMethod.LC, // Default
    paymentMilestones: []
  });

  // Temp State for Barge Input
  const [tempBarges, setTempBarges] = useState<Partial<ShipmentBarge>[]>([]);

  // Update Milestones when Method Changes
  useEffect(() => {
    if (formData.paymentMethod) {
        let newMilestones: PaymentMilestone[] = [];
        switch(formData.paymentMethod) {
            case PaymentMethod.TT:
                newMilestones = [
                    { id: '1', name: 'Down Payment (T/T)', percentage: 20, method: 'TT', dueDateTrigger: 'Upon Contract Signing', isPaid: false },
                    { id: '2', name: 'Balance Payment (T/T)', percentage: 80, method: 'TT', dueDateTrigger: 'Upon Draft B/L or Arrival', isPaid: false }
                ];
                break;
            case PaymentMethod.LC:
                newMilestones = [
                    { id: '1', name: 'Full Payment (L/C)', percentage: 100, method: 'LC', dueDateTrigger: 'At Sight', isPaid: false }
                ];
                break;
            case PaymentMethod.MIX:
                newMilestones = [
                    { id: '1', name: 'Down Payment (T/T)', percentage: 10, method: 'TT', dueDateTrigger: 'Within 3 days of Contract', isPaid: false },
                    { id: '2', name: 'Balance Payment (L/C)', percentage: 90, method: 'LC', dueDateTrigger: 'At Sight', isPaid: false }
                ];
                break;
        }
        setFormData(prev => ({ ...prev, paymentMilestones: newMilestones }));
    }
  }, [formData.paymentMethod]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'basePrice' || name === 'baseGCV' ? parseFloat(value) : value
    }));
  };

  const handleTypeSelect = (type: ShipmentType) => {
      setSelectedType(type);
      setFormData(prev => ({ ...prev, type: type }));
      setStep(1);
  };

  const addBarge = () => {
    setTempBarges([
      ...tempBarges,
      {
        id: `BG-${Date.now()}`,
        bargeName: '',
        tugBoatName: '',
        totalTonnage: 0,
        cargoSources: []
      }
    ]);
  };

  const updateBarge = (index: number, field: string, value: string | number) => {
    const newBarges = [...tempBarges];
    newBarges[index] = { ...newBarges[index], [field]: value };
    setTempBarges(newBarges);
  };

  const removeBarge = (index: number) => {
    const newBarges = [...tempBarges];
    newBarges.splice(index, 1);
    setTempBarges(newBarges);
  };

  // Helper to update milestone percentage
  const updateMilestone = (idx: number, field: keyof PaymentMilestone, value: any) => {
      const updated = [...(formData.paymentMilestones || [])];
      updated[idx] = { ...updated[idx], [field]: value };
      setFormData(prev => ({ ...prev, paymentMilestones: updated }));
  }

  const handleFinalSubmit = () => {
    // Construct final object
    const finalShipment: ShipmentMV = {
      ...formData as ShipmentMV,
      type: selectedType,
      barges: tempBarges.map(b => ({
        ...b,
        draftSurveyTonnage: Number(b.totalTonnage), 
        cargoSources: [
            {
                id: `SRC-${Math.random()}`,
                bargeId: b.id!,
                supplierName: formData.miner || 'General Miner', // Use allocated Miner
                mineLocation: 'Jetty Utama',
                tonnage: Number(b.totalTonnage),
                actualGCV: formData.baseGCV || 4200,
                royaltyRate: 13.5
            }
        ]
      } as ShipmentBarge))
    };

    onSave(finalShipment);
  };

  // --- RENDER HELPERS ---
  const renderWorkflowRoadmap = () => {
      if (selectedType === ShipmentType.BARGE) {
          return (
              <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r-lg">
                      <h4 className="font-bold text-blue-900">1. Prior Loading</h4>
                      <p className="text-sm text-blue-700">FCO → Contract → 10% T/T Payment → SI (Miner/Surveyor/PPJK) → Izin Muat → MOMS/MVP Update</p>
                  </div>
                  <div className="border-l-4 border-amber-500 pl-4 py-2 bg-amber-50 rounded-r-lg">
                      <h4 className="font-bold text-amber-900">2. During Loading</h4>
                      <p className="text-sm text-amber-700">Draft B/L (Agent) → Draft Certs (Surveyor) → Draft COO (PPJK) → Royalty Payment (Miner)</p>
                  </div>
                   <div className="border-l-4 border-emerald-500 pl-4 py-2 bg-emerald-50 rounded-r-lg">
                      <h4 className="font-bold text-emerald-900">3. Completed Loading (Export)</h4>
                      <p className="text-sm text-emerald-700">Final Docs → 50% Inv → LS Proposal (INSW) → PEB/NPE → Barge Clearance</p>
                  </div>
                   <div className="border-l-4 border-purple-500 pl-4 py-2 bg-purple-50 rounded-r-lg">
                      <h4 className="font-bold text-purple-900">4. L/C Presentation</h4>
                      <p className="text-sm text-purple-700">Docs Collation (2 Original + 1 Copy Inv, 3/3 BL, etc) → Bank Presentation</p>
                  </div>
              </div>
          );
      } else {
          return (
             <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r-lg">
                      <h4 className="font-bold text-blue-900">1. Prior Loading (MV)</h4>
                      <p className="text-sm text-blue-700">FCO → Contract → Vessel Nom → SI (Miner/Agent/Stevedore) → SPK Stevedoring → Izin Muat</p>
                  </div>
                  <div className="border-l-4 border-amber-500 pl-4 py-2 bg-amber-50 rounded-r-lg">
                      <h4 className="font-bold text-amber-900">2. During Loading</h4>
                      <p className="text-sm text-amber-700">Draft B/L MV → Draft Certs (Surveyor) → Draft COO → Royalty Payment</p>
                  </div>
                   <div className="border-l-4 border-emerald-500 pl-4 py-2 bg-emerald-50 rounded-r-lg">
                      <h4 className="font-bold text-emerald-900">3. Completed Loading</h4>
                      <p className="text-sm text-emerald-700">Final Docs → LS Proposal (INSW) → PEB/NPE → Vessel Clearance → Original B/L MV</p>
                  </div>
                   <div className="border-l-4 border-purple-500 pl-4 py-2 bg-purple-50 rounded-r-lg">
                      <h4 className="font-bold text-purple-900">4. L/C Presentation</h4>
                      <p className="text-sm text-purple-700">Complex Presentation: (1+3 Copy Inv, 3/3 BL, Cert of Hold Cleanliness, etc) → Bank</p>
                  </div>
              </div>
          );
      }
  }

  // --- STEP 0: SELECTION ---
  if (step === 0) {
      return (
          <div className="max-w-4xl mx-auto py-12">
              <h2 className="text-2xl font-bold text-center mb-8 text-slate-800">Select Shipment Workflow</h2>
              <div className="grid grid-cols-2 gap-8">
                  <button 
                    onClick={() => handleTypeSelect(ShipmentType.BARGE)}
                    className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border-2 border-slate-200 hover:border-primary-500 hover:shadow-xl transition-all group"
                  >
                      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                          <Ship size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">Barge Shipment</h3>
                      <p className="text-center text-slate-500 mt-2 text-sm">
                          Direct Barge export flow. Includes Barge Nomination, PPJK Izin Muat, and 10% T/T triggers.
                      </p>
                  </button>

                  <button 
                    onClick={() => handleTypeSelect(ShipmentType.MOTHER_VESSEL)}
                    className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border-2 border-slate-200 hover:border-primary-500 hover:shadow-xl transition-all group"
                  >
                       <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                          <Anchor size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">Mother Vessel (MV)</h3>
                      <p className="text-center text-slate-500 mt-2 text-sm">
                          Complex export flow. Includes Vessel Nom, Stevedoring SPK, Feeder Barges, and full L/C presentation.
                      </p>
                  </button>
              </div>
          </div>
      )
  }

  // --- MAIN FORM WIZARD ---
  return (
    <div className="max-w-5xl mx-auto">
      {/* Stepper Header */}
      <div className="flex items-center justify-between mb-8 px-4">
        {[
            { n: 1, label: 'Commercial & Contract', icon: <Briefcase size={18} /> },
            { n: 2, label: selectedType === ShipmentType.BARGE ? 'Barge Logistics' : 'Vessel & Stevedoring', icon: <Anchor size={18} /> },
            { n: 3, label: 'Feeder Allocation', icon: <Ship size={18} /> },
            { n: 4, label: 'Review Workflow', icon: <Network size={18} /> }
        ].map((s) => (
            <div key={s.n} className={`flex flex-col items-center flex-1 ${step === s.n ? 'text-primary-600' : 'text-slate-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2 ${
                    step === s.n ? 'border-primary-600 bg-primary-50' : 
                    step > s.n ? 'border-green-500 bg-green-50 text-green-600' : 'border-slate-200'
                }`}>
                    {step > s.n ? <CheckCircle size={20} /> : s.icon}
                </div>
                <span className="text-sm font-medium">{s.label}</span>
                {step === s.n && <div className="h-1 w-full bg-primary-600 mt-2 rounded-full transform scale-x-50 transition-transform"></div>}
            </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8">
            
            {/* STEP 1: Commercial (Shared) */}
            {step === 1 && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between border-b pb-2">
                        <h3 className="text-xl font-bold text-slate-800">Commercial Data ({selectedType === ShipmentType.BARGE ? 'Barge' : 'MV'})</h3>
                        <span className="px-3 py-1 bg-slate-100 rounded text-xs font-bold text-slate-600">Phase: Prior Loading</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Buyer Name</label>
                            <input name="buyerName" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.buyerName || ''} onChange={handleInputChange} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Customer PO</label>
                            <input name="customerPO" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.customerPO || ''} onChange={handleInputChange} />
                        </div>
                        <div className="col-span-2">
                             <label className="block text-sm font-medium text-slate-700 mb-1">Buyer Address</label>
                             <textarea name="buyerAddress" rows={2} className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.buyerAddress || ''} onChange={handleInputChange} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contract No.</label>
                            <input name="contractNumber" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.contractNumber || ''} onChange={handleInputChange} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Base Price (USD)</label>
                            <input type="number" name="basePrice" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.basePrice || ''} onChange={handleInputChange} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Base GCV (Kcal/Kg)</label>
                            <input type="number" name="baseGCV" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" value={formData.baseGCV || ''} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* PAYMENT SECTION */}
                    <div className="mt-8 border-t border-slate-200 pt-6">
                         <h4 className="flex items-center text-lg font-bold text-slate-800 mb-4">
                            <CreditCard size={20} className="mr-2 text-primary-600"/> Payment Terms & Schedule
                         </h4>
                         
                         <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                             <div className="grid grid-cols-2 gap-6 mb-6">
                                 <div>
                                     <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
                                     <select 
                                        name="paymentMethod" 
                                        className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                                        value={formData.paymentMethod}
                                        onChange={handleInputChange}
                                     >
                                         <option value={PaymentMethod.TT}>{PaymentMethod.TT}</option>
                                         <option value={PaymentMethod.LC}>{PaymentMethod.LC}</option>
                                         <option value={PaymentMethod.MIX}>{PaymentMethod.MIX}</option>
                                     </select>
                                 </div>
                                 {(formData.paymentMethod === PaymentMethod.LC || formData.paymentMethod === PaymentMethod.MIX) && (
                                     <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">L/C Number (Draft/Swift)</label>
                                        <input name="lcNumber" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500 bg-white" value={formData.lcNumber || ''} onChange={handleInputChange} />
                                     </div>
                                 )}
                             </div>

                             {/* Milestones Table */}
                             <div className="overflow-hidden rounded-lg border border-slate-300">
                                 <table className="w-full text-sm">
                                     <thead className="bg-slate-200 text-slate-700 font-semibold">
                                         <tr>
                                             <th className="p-3 text-left">Milestone Name</th>
                                             <th className="p-3 text-left">Percentage (%)</th>
                                             <th className="p-3 text-left">Method</th>
                                             <th className="p-3 text-left">Trigger/Condition</th>
                                         </tr>
                                     </thead>
                                     <tbody className="bg-white divide-y divide-slate-100">
                                         {formData.paymentMilestones?.map((milestone, idx) => (
                                             <tr key={milestone.id}>
                                                 <td className="p-2">
                                                     <input 
                                                        className="w-full border-b border-transparent focus:border-primary-500 outline-none px-2 py-1"
                                                        value={milestone.name}
                                                        onChange={(e) => updateMilestone(idx, 'name', e.target.value)}
                                                     />
                                                 </td>
                                                 <td className="p-2">
                                                     <div className="flex items-center">
                                                         <input 
                                                            type="number"
                                                            className="w-16 border border-slate-300 rounded px-2 py-1 mr-2 text-right"
                                                            value={milestone.percentage}
                                                            onChange={(e) => updateMilestone(idx, 'percentage', parseFloat(e.target.value))}
                                                         />
                                                         <span>%</span>
                                                     </div>
                                                 </td>
                                                 <td className="p-2">
                                                     <span className={`px-2 py-1 rounded text-xs font-bold ${milestone.method === 'TT' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                         {milestone.method}
                                                     </span>
                                                 </td>
                                                  <td className="p-2">
                                                     <input 
                                                        className="w-full border-b border-transparent focus:border-primary-500 outline-none px-2 py-1 text-slate-500"
                                                        value={milestone.dueDateTrigger}
                                                        onChange={(e) => updateMilestone(idx, 'dueDateTrigger', e.target.value)}
                                                     />
                                                 </td>
                                             </tr>
                                         ))}
                                     </tbody>
                                     <tfoot className="bg-slate-50">
                                         <tr>
                                             <td colSpan={1} className="p-3 font-bold text-right">Total:</td>
                                             <td className="p-3 font-bold text-primary-700">
                                                 {formData.paymentMilestones?.reduce((acc, m) => acc + m.percentage, 0)}%
                                             </td>
                                             <td colSpan={2}></td>
                                         </tr>
                                     </tfoot>
                                 </table>
                             </div>
                         </div>
                    </div>
                </div>
            )}

            {/* STEP 2: Logistics & Actors (Dynamic) */}
            {step === 2 && (
                <div className="space-y-6 animate-fadeIn">
                     <h3 className="text-xl font-bold text-slate-800 border-b pb-2">
                         {selectedType === ShipmentType.BARGE ? 'Barge Logistics & Agents' : 'Mother Vessel & Stevedoring'}
                     </h3>
                     
                     <div className="grid grid-cols-2 gap-6">
                        {/* Mother Vessel Specifics */}
                        {selectedType === ShipmentType.MOTHER_VESSEL && (
                            <>
                                <div className="col-span-2 bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                    <label className="block text-sm font-bold text-indigo-900 mb-1">Mother Vessel Name</label>
                                    <input name="vesselName" placeholder="MV. NAME" className="w-full border border-indigo-200 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.vesselName || ''} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Vessel Agent</label>
                                    <input name="vesselAgent" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.vesselAgent || ''} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Stevedoring Company (SPK)</label>
                                    <input name="stevedore" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.stevedore || ''} onChange={handleInputChange} />
                                </div>
                            </>
                        )}

                        {/* Barge Specifics (Or Shared) */}
                        <div className="col-span-2">
                             <div className="border-t border-slate-200 my-2"></div>
                             <h4 className="text-sm font-bold text-slate-500 uppercase mb-4">Operational Partners</h4>
                        </div>
                        
                        {selectedType === ShipmentType.BARGE && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Barge Agent</label>
                                <input name="bargeAgent" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.bargeAgent || ''} onChange={handleInputChange} />
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Miner (Supplier)</label>
                            <input name="miner" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.miner || ''} onChange={handleInputChange} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Surveyor</label>
                            <input name="surveyor" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.surveyor || ''} onChange={handleInputChange} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">PPJK (Customs)</label>
                            <input name="ppjk" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.ppjk || ''} onChange={handleInputChange} />
                        </div>

                        {/* Schedule */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Laycan Start (ETA)</label>
                            <input name="eta" type="date" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.eta || ''} onChange={handleInputChange} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Laycan End (ETD)</label>
                            <input name="etd" type="date" className="w-full border border-slate-300 rounded-lg p-2.5 outline-none" value={formData.etd || ''} onChange={handleInputChange} />
                        </div>
                     </div>
                </div>
            )}

            {/* STEP 3: Barges (Feeders or Direct) */}
            {step === 3 && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="flex justify-between items-center border-b pb-2">
                         <h3 className="text-xl font-bold text-slate-800">
                             {selectedType === ShipmentType.MOTHER_VESSEL ? 'Feeder Barge Allocation' : 'Barge Nomination Details'}
                         </h3>
                         <button onClick={addBarge} className="flex items-center text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium">
                            <Plus size={16} className="mr-1"/> Add Barge
                         </button>
                    </div>

                    {tempBarges.length === 0 ? (
                        <div className="text-center py-10 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                            <Ship className="mx-auto text-slate-300 mb-2" size={32} />
                            <p className="text-slate-500">No barges added yet. Click "Add Barge" to start.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tempBarges.map((barge, idx) => (
                                <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative group">
                                    <button 
                                        onClick={() => removeBarge(idx)}
                                        className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-xs text-slate-500 uppercase font-semibold">Barge Name</label>
                                            <input 
                                                className="w-full mt-1 border border-slate-300 rounded p-1.5 text-sm"
                                                placeholder="TB. Name"
                                                value={barge.bargeName || ''}
                                                onChange={(e) => updateBarge(idx, 'bargeName', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 uppercase font-semibold">Tug Boat</label>
                                            <input 
                                                className="w-full mt-1 border border-slate-300 rounded p-1.5 text-sm"
                                                placeholder="BG. Name"
                                                value={barge.tugBoatName || ''}
                                                onChange={(e) => updateBarge(idx, 'tugBoatName', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 uppercase font-semibold">Planned Tonnage</label>
                                            <input 
                                                type="number"
                                                className="w-full mt-1 border border-slate-300 rounded p-1.5 text-sm"
                                                placeholder="0"
                                                value={barge.totalTonnage || ''}
                                                onChange={(e) => updateBarge(idx, 'totalTonnage', parseFloat(e.target.value))}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 4: Review Workflow Roadmap */}
            {step === 4 && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="bg-slate-800 text-white p-6 rounded-lg mb-6">
                        <div className="flex items-center space-x-3 mb-2">
                            <FileCheck size={24} className="text-emerald-400" />
                            <h3 className="text-xl font-bold">Review Operational Plan</h3>
                        </div>
                        <p className="text-slate-300 text-sm">
                            Please confirm the workflow below matches the requirements for 
                            <span className="font-bold text-white ml-1">{selectedType === ShipmentType.BARGE ? 'Barge Shipment' : 'Mother Vessel Shipment'}</span>.
                        </p>
                        <div className="mt-4 border-t border-slate-700 pt-3">
                             <p className="text-sm"><span className="text-slate-400">Payment Scheme:</span> <span className="font-bold">{formData.paymentMethod}</span></p>
                             <ul className="list-disc pl-5 mt-1 text-xs text-slate-400">
                                 {formData.paymentMilestones?.map(m => (
                                     <li key={m.id}>{m.name}: {m.percentage}% via {m.method}</li>
                                 ))}
                             </ul>
                        </div>
                    </div>

                    <h4 className="font-bold text-slate-800 mb-4 border-b pb-2">Generated Workflow Roadmap</h4>
                    {renderWorkflowRoadmap()}
                    
                    <div className="mt-8 bg-slate-50 p-4 rounded text-sm text-slate-600 border border-slate-200">
                        <span className="font-bold">Next Action:</span> Upon creation, the system will generate the Shipping Instruction (SI) templates for {formData.miner}, {formData.surveyor}, and {formData.ppjk}.
                    </div>
                </div>
            )}

        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-200 flex justify-between">
            {step === 0 ? (
                <div></div>
            ) : (
                <button 
                    onClick={() => setStep(step - 1)}
                    className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white font-medium flex items-center"
                >
                   <ArrowLeft size={16} className="mr-2"/> {step === 1 ? 'Change Type' : 'Back'}
                </button>
            )}

            {step < 4 ? (
                <button 
                    onClick={() => setStep(step + 1)}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center font-medium shadow-sm"
                >
                    Next Step <ArrowRight size={16} className="ml-2" />
                </button>
            ) : (
                <button 
                    onClick={handleFinalSubmit}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center font-medium shadow-sm"
                >
                    <Save size={16} className="mr-2" /> Initialize Shipment
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default PlanningModule;
