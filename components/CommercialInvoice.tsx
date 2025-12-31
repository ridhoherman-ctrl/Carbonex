import React, { useState } from 'react';
import { ShipmentMV, ShipmentType, PaymentMethod } from '../types';
import { calculateRoyaltyAndInvoice, amountToWords, formatCurrency } from '../services/logic';
import { X, Printer, RefreshCw, Pencil, Save } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
}

const CommercialInvoice: React.FC<Props> = ({ shipment, onClose }) => {
  const calculation = calculateRoyaltyAndInvoice(shipment);
  const [format, setFormat] = useState<'BUYER' | 'STANDARD'>('BUYER');
  const [showEditForm, setShowEditForm] = useState(false);
  
  // Editable State for Dynamic Fields
  const [directorName, setDirectorName] = useState("AGUS SANTOSO");
  const [bankingDetails, setBankingDetails] = useState({
      accountName: 'PT. NUSANTARA COAL ENERGY',
      bankName: 'PT. BANK MANDIRI (PERSERO) TBK',
      branch: 'Sudirman Park, Jakarta, Indonesia',
      accountNo: '123.456.789.001',
      swiftCode: 'B M R I I D J A'
  });

  const handleBankingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBankingDetails(prev => ({
        ...prev,
        [name]: value
    }));
  };
  
  const invoiceDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const invoiceNo = `${shipment.voyageNumber}/NCE/INV/${new Date().getMonth() + 1}/${new Date().getFullYear()}`;

  // Helper to get Balance Payment Name
  const balanceMilestone = shipment.paymentMilestones.find(m => m.percentage > 50) || { name: 'Balance Payment', percentage: 80 };
  const dpMilestone = shipment.paymentMilestones.find(m => m.percentage < 50);

  // Determine Vessel/Barge String
  const tugName = shipment.type === ShipmentType.MOTHER_VESSEL ? 'N/A (Mother Vessel)' : shipment.barges[0]?.tugBoatName || '-';
  const bargeName = shipment.type === ShipmentType.MOTHER_VESSEL ? shipment.vesselName : shipment.barges[0]?.bargeName || '-';

  // --- MOCK DATA FOR GENERIC / DUMMY PURPOSES ---
  const shipperDetails = {
      name: 'PT. NUSANTARA COAL ENERGY',
      address: 'Menara Standard Chartered Lt. 30, Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan, Indonesia 12930'
  };

  const consigneeDetails = {
      name: shipment.buyerName || 'KEDAH CEMENT SDN BHD',
      address: shipment.buyerAddress || 'LANGKAWI PLANT, Teluk Ewa, Mukim Air Hangat\n07000 Langkawi, Kedah, Malaysia'
  };

  const notifyPartyDetails = {
      name: 'BULK TRADING FAR EAST PTE.LTD',
      address: '8 Marina Boulevard, Level 11, Marina Bay Financial Centre\nTower 1, Singapore 018981'
  };

  // Mock Quality Data to match Reference Image visual
  const qualitySpecs = [
    { name: 'Total Moisture', basis: 'ARB', typical: '37%', rejection: '>', actual: '35.38%' },
    { name: 'Inherent Moisture', basis: 'ADB', typical: '15%', rejection: '-', actual: '16.49%' },
    { name: 'Ash Content', basis: 'ADB', typical: '6%', rejection: 'Above 10%', actual: '6.26%' },
    { name: 'Total Sulphur', basis: 'ADB', typical: '0.8%', rejection: 'Above 1.0%', actual: '0.25%' },
    { name: 'Volatile Matter', basis: 'ADB', typical: '42%', rejection: '-', actual: '40.45%' },
    { name: 'Fixed Carbon', basis: 'ADB', typical: 'By Difference', rejection: '-', actual: '38.70%' },
    { name: 'Gross Calorific Value', basis: 'ARB', typical: `${shipment.baseGCV} KCAL/KG`, rejection: `Below ${shipment.baseGCV - 200}`, actual: `${calculation.weightedAvgGCV} KCAL/KG` },
    { name: 'HGI', basis: '-', typical: '45-60', rejection: '-', actual: '53' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh] relative">
        
        {/* EDIT FORM OVERLAY */}
        {showEditForm && (
            <div className="absolute inset-0 bg-white/95 z-20 flex items-center justify-center p-8 animate-fadeIn">
                <div className="bg-white border border-slate-200 shadow-xl rounded-xl p-6 w-full max-w-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">Edit Invoice Details</h3>
                        <button onClick={() => setShowEditForm(false)} className="text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Director Name</label>
                            <input 
                                type="text"
                                value={directorName}
                                onChange={(e) => setDirectorName(e.target.value)}
                                className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        
                        <div className="border-t border-slate-100 pt-4 mt-4">
                            <h4 className="font-bold text-sm text-slate-700 mb-3">Beneficiary Banking Details</h4>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Account Name</label>
                                    <input 
                                        name="accountName"
                                        value={bankingDetails.accountName}
                                        onChange={handleBankingChange}
                                        className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bank Name</label>
                                    <input 
                                        name="bankName"
                                        value={bankingDetails.bankName}
                                        onChange={handleBankingChange}
                                        className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Branch Address</label>
                                    <input 
                                        name="branch"
                                        value={bankingDetails.branch}
                                        onChange={handleBankingChange}
                                        className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Account Number</label>
                                        <input 
                                            name="accountNo"
                                            value={bankingDetails.accountNo}
                                            onChange={handleBankingChange}
                                            className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SWIFT Code</label>
                                        <input 
                                            name="swiftCode"
                                            value={bankingDetails.swiftCode}
                                            onChange={handleBankingChange}
                                            className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
                        <button 
                            onClick={() => setShowEditForm(false)}
                            className="flex items-center space-x-2 bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            <Save size={16} />
                            <span>Save Changes</span>
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden z-10 relative">
          <div>
            <h2 className="font-bold">Commercial Invoice</h2>
            <p className="text-xs text-slate-400">Current Format: <span className="font-bold text-primary-400">{format === 'BUYER' ? 'Buyer Detailed (Banking)' : 'Standard (Customs/Stakeholder)'}</span></p>
          </div>
          <div className="flex space-x-3">
             <button 
                onClick={() => setShowEditForm(true)}
                className="flex items-center space-x-2 bg-slate-700 px-4 py-2 rounded hover:bg-slate-600 border border-slate-600 text-amber-400 border-amber-500/30"
             >
              <Pencil size={16} /> <span>Edit Details</span>
            </button>
             <button 
                onClick={() => setFormat(format === 'BUYER' ? 'STANDARD' : 'BUYER')}
                className="flex items-center space-x-2 bg-slate-700 px-4 py-2 rounded hover:bg-slate-600 border border-slate-600"
             >
              <RefreshCw size={16} /> <span>Switch Format</span>
            </button>
            <button onClick={() => window.print()} className="flex items-center space-x-2 bg-primary-600 px-4 py-2 rounded hover:bg-primary-700">
              <Printer size={16} /> <span>Print</span>
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* INVOICE DOCUMENT CONTAINER */}
        <div className="p-10 overflow-y-auto custom-scroll text-black bg-white relative font-sans leading-tight" id="invoice-print">
          
          {/* ================================================================================== */}
          {/* LAYOUT A: BUYER DETAILED (Previous Implementation) */}
          {/* ================================================================================== */}
          {format === 'BUYER' && (
             <div className="text-xs">
                {/* HEADER */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                        <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="50" cy="50" r="45" stroke="#b91c1c" strokeWidth="5" />
                            <path d="M30 70 L50 30 L70 70 Z" fill="#b91c1c" />
                            <text x="50" y="85" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="bold">NCE</text>
                        </svg>
                        <div>
                            <h1 className="text-xl font-bold uppercase tracking-wide">{shipperDetails.name}</h1>
                            <p className="text-[10px] w-64 mt-1 text-slate-600">
                                {shipperDetails.address}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="font-bold">Invoice No.</div>
                        <div>{invoiceNo}</div>
                        <div className="font-bold mt-2">Date</div>
                        <div>{invoiceDate}</div>
                    </div>
                </div>

                <h2 className="text-center text-lg font-bold uppercase mb-4 tracking-wider">COMMERCIAL INVOICE</h2>

                {/* BOXES: BUYER & SHIPMENT DETAILS */}
                <div className="flex border-2 border-black mb-1">
                    {/* LEFT BOX */}
                    <div className="w-1/2 border-r-2 border-black p-2">
                        <div className="bg-black text-white px-2 py-0.5 font-bold mb-2 inline-block text-[10px]">Buyer Details</div>
                        <div className="font-bold uppercase text-sm mb-1">{shipment.buyerName}</div>
                        <div className="whitespace-pre-line uppercase text-xs mb-2">
                            {shipment.buyerAddress}
                        </div>
                        <div className="mt-4">
                            <span className="font-bold">Phone:</span> +65 6653 4531 (Mock)
                        </div>
                    </div>
                    {/* RIGHT BOX */}
                    <div className="w-1/2 p-2">
                        <div className="bg-black text-white px-2 py-0.5 font-bold mb-2 inline-block text-[10px]">Shipment Details</div>
                        <table className="w-full text-xs">
                            <tbody>
                                <tr>
                                    <td className="font-bold w-28">Tug Boat</td>
                                    <td>: {tugName}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">Barge / Vessel</td>
                                    <td>: {bargeName}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">Port of Loading</td>
                                    <td>: {shipment.portOfLoading?.split(',')[0]}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">Port of Discharge</td>
                                    <td>: {shipment.portOfDischarge?.split(',')[0]}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">L/C Number</td>
                                    <td>: {shipment.lcNumber}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">B/L Number</td>
                                    <td>: {shipment.blNumber || 'TBA'}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">B/L Date</td>
                                    <td>: {shipment.blDate || 'TBA'}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">Payment Terms</td>
                                    <td>: {balanceMilestone.name} ({balanceMilestone.percentage}%)</td>
                                </tr>
                                <tr>
                                    <td className="font-bold">Agreement Number</td>
                                    <td>: {shipment.contractNumber}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* MAIN TABLE */}
                <div className="border-2 border-black border-t-0 mb-1">
                    {/* TABLE HEADER */}
                    <div className="flex bg-black text-white font-bold text-center py-1 text-[11px]">
                        <div className="w-1/2 border-r border-white">DESCRIPTIONS OF GOODS</div>
                        <div className="w-20 border-r border-white">QUANTITY<br/>(MT)</div>
                        <div className="w-24 border-r border-white">UNIT PRICE</div>
                        <div className="flex-1">AMOUNT</div>
                    </div>

                    {/* TABLE BODY */}
                    <div className="flex text-[11px]">
                        {/* LEFT COL: Description & Specs */}
                        <div className="w-1/2 border-r-2 border-black p-2">
                            <p className="font-bold mb-1">
                                {calculation.totalTonnage.toLocaleString()} MT (+/- 10%) of Indonesian Steam Coal in Bulk
                            </p>
                            <p className="font-bold mb-4">
                                Stage: {balanceMilestone.percentage}% of The Respective Shipment Value
                            </p>

                            <div className="font-bold underline mb-1 text-[10px]">SPECIFICATION IN ACCORDANCE WITH ASTM STANDARDS</div>
                            <table className="w-full text-[9px] border-collapse">
                                <thead>
                                    <tr className="border-b border-black">
                                        <th className="text-left py-1">NO</th>
                                        <th className="text-left py-1">SPECIFICATION</th>
                                        <th className="text-center py-1">BASIS</th>
                                        <th className="text-center py-1">TYPICAL</th>
                                        <th className="text-center py-1">REJECTION</th>
                                        <th className="text-right py-1">ACTUAL</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {qualitySpecs.map((spec, idx) => (
                                        <tr key={idx}>
                                            <td className="py-0.5">{idx + 1}</td>
                                            <td className="py-0.5 font-medium">{spec.name}</td>
                                            <td className="py-0.5 text-center">{spec.basis}</td>
                                            <td className="py-0.5 text-center">{spec.typical}</td>
                                            <td className="py-0.5 text-center">{spec.rejection}</td>
                                            <td className="py-0.5 text-right font-bold">{spec.actual}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* RIGHT COLS: Figures */}
                        <div className="flex-1 flex flex-col">
                            <div className="flex-1 flex">
                                <div className="w-20 border-r border-black p-2 text-right font-bold">{calculation.totalTonnage.toLocaleString()}</div>
                                <div className="w-24 border-r border-black p-2 text-right">USD {calculation.adjustedPrice.toFixed(2)}</div>
                                <div className="flex-1 p-2 text-right font-bold">
                                    USD {formatCurrency(calculation.totalInvoiceAmount, 'USD').replace('$', '')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* TOTALS SECTION */}
                <div className="border-2 border-black border-t-0 flex text-xs font-bold">
                    <div className="flex-1 text-right p-1 pr-4 border-r border-black">Sub Total</div>
                    <div className="w-32 text-right p-1 bg-slate-50 border-l border-black">
                        {formatCurrency(calculation.totalInvoiceAmount, 'USD').replace('$', '')}
                    </div>
                </div>
                {dpMilestone && (
                    <div className="border-2 border-black border-t-0 flex text-xs">
                        <div className="flex-1 text-right p-1 pr-4 border-r border-black">
                            Less {dpMilestone.name} ({dpMilestone.percentage}%) (Paid via {dpMilestone.method})
                        </div>
                        <div className="w-32 text-right p-1 border-l border-black text-red-600">
                            ({formatCurrency(calculation.downPaymentAmount, 'USD').replace('$', '')})
                        </div>
                    </div>
                )}
                <div className="border-2 border-black border-t-0 flex text-sm font-bold bg-slate-100">
                    <div className="flex-1 text-right p-2 pr-4 border-r border-black">GRAND TOTAL TO BE PAID</div>
                    <div className="w-32 text-right p-2 border-l border-black">
                        {formatCurrency(calculation.balanceAmount, 'USD').replace('$', '')}
                    </div>
                </div>

                {/* PRICE ADJUSTMENT BOX */}
                <div className="border-2 border-black border-t-0 p-2 text-[10px]">
                    <div className="bg-black text-white px-2 py-0.5 font-bold mb-2 inline-block">PRICE ADJUSTMENT</div>
                    <div className="grid grid-cols-[20px_1fr] gap-1">
                        <div>1</div>
                        <div>Adjusted FOB Price = Price x Actual Calorific Value / {shipment.baseGCV} Kcal/kg GAR</div>
                        
                        <div>2</div>
                        <div>
                            FOB Base Price = USD {shipment.basePrice.toFixed(2)} / MT
                            <br/>Actual GAR : {calculation.weightedAvgGCV}
                        </div>
                        
                        <div>3</div>
                        <div className="font-bold">
                            Adjusted FOB Price : {shipment.basePrice.toFixed(2)} x {calculation.weightedAvgGCV} / {shipment.baseGCV} = $ {calculation.adjustedPrice.toFixed(2)}
                        </div>
                    </div>
                </div>

                {/* AMOUNT IN WORDS */}
                <div className="border-2 border-black border-t-0 p-2 text-xs font-bold uppercase italic bg-slate-50">
                    AMOUNT IN WORDS: {amountToWords(calculation.balanceAmount)}
                </div>

                {/* FOOTER: BANKING & SIGNATURE */}
                <div className="flex mt-8 gap-8">
                    {/* Banking Details */}
                    <div className="w-1/2 border-2 border-black p-2">
                        <div className="font-bold underline mb-2 text-sm">Beneficiary Banking Details</div>
                        <table className="w-full text-xs">
                            <tbody>
                                <tr>
                                    <td className="font-bold w-32 py-1">Account Name</td>
                                    <td>: {bankingDetails.accountName}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold py-1">Banker</td>
                                    <td>: {bankingDetails.bankName}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold py-1">Branch</td>
                                    <td>: {bankingDetails.branch}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold py-1">Account No. (USD)</td>
                                    <td>: {bankingDetails.accountNo}</td>
                                </tr>
                                <tr>
                                    <td className="font-bold py-1">SWIFT Code</td>
                                    <td>: {bankingDetails.swiftCode}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Signature */}
                    <div className="w-1/2 text-right flex flex-col items-end">
                        <div className="font-bold mb-4 uppercase text-sm">{shipperDetails.name}</div>
                        <div className="relative w-48 h-24 mb-2 mr-4">
                            {/* Stamp & Sig */}
                                <svg viewBox="0 0 200 150" className="absolute top-0 left-0 w-full h-full transform -rotate-6 opacity-90">
                                    <circle cx="100" cy="75" r="60" stroke="#b91c1c" strokeWidth="3" fill="none" opacity="0.6" />
                                    <circle cx="100" cy="75" r="56" stroke="#b91c1c" strokeWidth="1" fill="none" opacity="0.6" />
                                    <path id="curve-inv-buyer" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                                    <text width="200" fontSize="12" fill="#b91c1c" fontWeight="bold" letterSpacing="2">
                                        <textPath href="#curve-inv-buyer" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                                    </text>
                                    <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#b91c1c" fontWeight="bold">INDONESIA</text>
                                    <path d="M 60 80 Q 80 60 100 90 T 140 70" stroke="black" strokeWidth="2" fill="none" />
                                    <path d="M 70 85 L 130 85" stroke="black" strokeWidth="1" />
                                </svg>
                        </div>
                        <div className="font-bold underline mr-8">{directorName}</div>
                        <div className="mr-14 text-xs font-bold">Director</div>
                    </div>
                </div>
             </div>
          )}


          {/* ================================================================================== */}
          {/* LAYOUT B: STANDARD / STAKEHOLDER (Simple Clean Layout) */}
          {/* ================================================================================== */}
          {format === 'STANDARD' && (
             <div className="text-sm">
                 {/* HEADER */}
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-8">
                    <div className="flex items-center space-x-3">
                        <svg width="50" height="50" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="50" cy="50" r="45" stroke="#b91c1c" strokeWidth="5" />
                            <path d="M30 70 L50 30 L70 70 Z" fill="#b91c1c" />
                            <text x="50" y="85" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="bold">NCE</text>
                        </svg>
                        <h1 className="text-lg font-bold uppercase">{shipperDetails.name}</h1>
                    </div>
                    <div className="text-right text-[10px] text-slate-600 w-64">
                         {shipperDetails.address}
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-xl font-bold uppercase underline">COMMERCIAL INVOICE</h2>
                </div>

                {/* DETAILS GRID */}
                <div className="grid grid-cols-[160px_1fr] gap-y-3 mb-8 px-4">
                    <div className="font-semibold text-slate-700">No.</div>
                    <div>: {invoiceNo}</div>

                    <div className="font-semibold text-slate-700">Tanggal</div>
                    <div>: {invoiceDate.toUpperCase()}</div>

                    <div className="font-semibold text-slate-700">Shipper</div>
                    <div>
                         <div className="font-bold mb-1">: {shipperDetails.name}</div>
                         <div className="pl-3 w-3/4 text-xs">{shipperDetails.address}</div>
                    </div>

                    <div className="font-semibold text-slate-700">Consignee</div>
                    <div>
                         <div className="font-bold mb-1">: {consigneeDetails.name}</div>
                         <div className="pl-3 w-3/4 text-xs whitespace-pre-line">{consigneeDetails.address}</div>
                    </div>

                    <div className="font-semibold text-slate-700">Notify Party</div>
                    <div>
                         <div className="font-bold mb-1">: {notifyPartyDetails.name}</div>
                         <div className="pl-3 w-3/4 text-xs whitespace-pre-line">{notifyPartyDetails.address}</div>
                    </div>

                    <div className="font-semibold text-slate-700">Port of Loading</div>
                    <div className="uppercase">: {shipment.portOfLoading}</div>

                    <div className="font-semibold text-slate-700">Port of Discharge</div>
                    <div className="uppercase">: {shipment.portOfDischarge}</div>

                    <div className="font-semibold text-slate-700">Vessel Name</div>
                    <div className="uppercase">: {shipment.vesselName || tugName + ' / ' + bargeName}</div>
                </div>

                {/* SIMPLE TABLE */}
                <div className="border-2 border-black mb-8">
                    <div className="grid grid-cols-[150px_1fr_120px_150px] font-bold text-center border-b-2 border-black bg-slate-50 text-xs">
                        <div className="py-2 border-r-2 border-black">QTY</div>
                        <div className="py-2 border-r-2 border-black">DESCRIPTION OF GOODS</div>
                        <div className="py-2 border-r-2 border-black">PRICE FOB /<br/>BARGE (USD)</div>
                        <div className="py-2">TOTAL FOB<br/>(USD)</div>
                    </div>
                    <div className="grid grid-cols-[150px_1fr_120px_150px] text-center min-h-[100px]">
                         <div className="py-4 border-r-2 border-black font-medium">
                            {calculation.totalTonnage.toLocaleString()} MT
                         </div>
                         <div className="py-4 border-r-2 border-black px-4 text-left">
                            INDONESIAN STEAM COAL IN BULK
                         </div>
                         <div className="py-4 border-r-2 border-black">
                            {calculation.adjustedPrice.toFixed(2)}
                         </div>
                         <div className="py-4 font-bold">
                            {formatCurrency(calculation.totalInvoiceAmount, 'USD').replace('$', '')}
                         </div>
                    </div>
                    {/* Bottom border of content row already exists via outer div, but let's ensure closure if needed */}
                </div>

                {/* FOOTER SIGNATURE */}
                 <div className="mt-12">
                    <p className="mb-2 text-sm text-slate-600">Signed by</p>
                    <p className="font-bold uppercase mb-4">{shipperDetails.name}</p>
                    
                    <div className="relative h-32 w-48 mb-2">
                         {/* Stamp & Sig */}
                        <svg viewBox="0 0 200 150" className="absolute top-0 left-0 w-full h-full transform -rotate-6 opacity-90">
                            <circle cx="100" cy="75" r="60" stroke="#b91c1c" strokeWidth="3" fill="none" opacity="0.6" />
                            <circle cx="100" cy="75" r="56" stroke="#b91c1c" strokeWidth="1" fill="none" opacity="0.6" />
                            <path id="curve-inv-std" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                            <text width="200" fontSize="12" fill="#b91c1c" fontWeight="bold" letterSpacing="2">
                                <textPath href="#curve-inv-std" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                            </text>
                            <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#b91c1c" fontWeight="bold">INDONESIA</text>
                            <path d="M 60 80 Q 80 60 100 90 T 140 70" stroke="black" strokeWidth="2" fill="none" />
                            <path d="M 70 85 L 130 85" stroke="black" strokeWidth="1" />
                        </svg>
                    </div>

                    <div className="font-bold underline">{directorName}</div>
                    <div className="font-bold text-sm">Director</div>
                </div>

             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CommercialInvoice;