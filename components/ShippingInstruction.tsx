
import React from 'react';
import { ShipmentMV, ShipmentType } from '../types';
import { X, Printer } from 'lucide-react';

export type SIRecipient = 'MINER' | 'SURVEYOR' | 'BARGE_AGENT' | 'PPJK' | 'VESSEL_AGENT';

interface Props {
  shipment: ShipmentMV;
  recipientType: SIRecipient;
  onClose: () => void;
}

const ShippingInstruction: React.FC<Props> = ({ shipment, recipientType, onClose }) => {
  const currentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  
  // Generate distinct SI Number based on Recipient
  const recipientCodeMap: Record<SIRecipient, string> = {
      'MINER': 'MIN',
      'SURVEYOR': 'SURV',
      'BARGE_AGENT': 'B-AGT',
      'PPJK': 'CUST',
      'VESSEL_AGENT': 'V-AGT'
  };
  const siNumber = `SI/${shipment.voyageNumber}/NCE-${recipientCodeMap[recipientType]}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`;

  const isMotherVessel = shipment.type === ShipmentType.MOTHER_VESSEL;

  // Helper: Get realistic dummy data if shipment field is missing
  const getRecipientDetails = () => {
    switch (recipientType) {
      case 'MINER': 
        return { 
          name: shipment.miner || 'PT. BANYAN KOALINDO LESTARI', 
          attn: 'Mr. Ovan / Marketing Dept' 
        };
      case 'SURVEYOR': 
        return { 
          name: shipment.surveyor || 'PT. CARSURIN / SGS INDONESIA', 
          attn: 'Mr. Dion Ngelow / Ops Dept' 
        };
      case 'BARGE_AGENT': 
        return { 
          name: shipment.bargeAgent || 'PT. KARYA LAUTAN SRIWIJAYA', 
          attn: 'Ibu Yeni / Shipping Dept' 
        };
      case 'PPJK': 
        return { 
          name: shipment.ppjk || 'PT. GEMILANG UTAMA INTERNATIONAL', 
          attn: 'Pak Feri & Pak Ical' 
        };
      case 'VESSEL_AGENT': 
        return { 
          name: shipment.vesselAgent || 'PT. SAMUDERA AGENSI INDONESIA', 
          attn: 'Mr. Budi / Agency Dept' 
        };
      default: return { name: 'TBA', attn: 'TBA' };
    }
  };

  // Helper: Get specific document requirements based on stakeholder type AND Shipment Type
  const getRequiredDocuments = () => {
    switch (recipientType) {
      case 'PPJK':
        // PPJK logic is relatively similar, but the PEB context changes slightly
        return [
          "Commercial Invoice & Packing List (Final)",
          "Draft Bill of Lading (B/L)",
          `Instruction for PEB (${isMotherVessel ? 'Mother Vessel' : 'Barge'} Export Declaration)`,
          "Copy of NPWP & NIB Exporter",
          "Shipping Instruction from Buyer",
          "Copy of Sales Contract",
          "Copy of Laporan Surveyor (LS) - Critical for NPE",
          isMotherVessel ? "Vessel Particulars" : "Barge Particulars"
        ];

      case 'BARGE_AGENT':
        if (isMotherVessel) {
            // FEEDER BARGE SCENARIO (Transshipment)
            return [
                "Original SKAB & Surat Kirim (For Local Transport to Anchorage)",
                "Cargo Manifest (Feeder)",
                "Mate's Receipt (Draft for Master Signature) - To be signed by MV Master",
                "Time Sheet / Statement of Fact (SOF) - Loading at Jetty",
                "Barge Particulars & Tug Boat Documents",
                "Spesifikasi Tug & Barge (For MV Mooring)"
            ];
        } else {
            // DIRECT BARGE EXPORT SCENARIO
            return [
                "Full Set (3/3) Original Bill of Lading + 5 NN Copies",
                "Export Cargo Manifest (Original)",
                "SKAB & Surat Kirim (Original for Export Clearance)",
                "Port Clearance Out / SPB (Persetujuan Berlayar)",
                "Time Sheet / Statement of Fact (SOF)",
                "Crew List & Health Book",
                "Inward Manifest (BC 1.1) Clearance"
            ];
        }

      case 'SURVEYOR':
        if (isMotherVessel) {
            // MOTHER VESSEL SCENARIO
            return [
                "Certificate of Sampling and Analysis (COA) - MV Composite",
                "Certificate of Weight (Final Draught Survey Report - MV)",
                "Hold Cleanliness Inspection Certificate",
                "Hatch Sealing Certificate",
                "Barge Draught Survey Reports (For Breakdown)",
                "Statement of Facts (Loading)",
                "Rain Delays Record"
            ];
        } else {
             // BARGE EXPORT SCENARIO
             return [
                "Certificate of Sampling and Analysis (COA) - Load Port",
                "Certificate of Weight (Draught Survey Report - Barge)",
                "Laporan Surveyor (LS) for Export Clearance",
                "Lightship & Loaded Draft Readings",
                "Photographs of Loading Operations"
             ];
        }

      case 'VESSEL_AGENT':
        if (!isMotherVessel) {
             return ["NOT APPLICABLE FOR BARGE SHIPMENT - PLEASE CONTACT OPS"];
        }
        // Only applicable for MV
        return [
            "Ocean Bill of Lading (3/3 Originals)",
            "Cargo Manifest (Outward)",
            "Stowage Plan (Final)",
            "Notice of Readiness (NOR) Accepted",
            "Statement of Facts (SOF)",
            "General Declaration",
            "Port Clearance (SPB)",
            "ISPS Clearance"
        ];

      case 'MINER': 
      default:
        return [
          `SKAB Tambang (1 Original + 3 Copies) - Destination: ${isMotherVessel ? 'Anchorage (Transshipment)' : 'Export'}`,
          "Surat Kirim (1 Original + 3 Copies)",
          "Bukti Bayar Royalty (MOMS/PNBP) - NTPN",
          "Laporan Hasil Verifikasi (LHV) - If applicable",
          "Cargo Origin Certificate (Surat Keterangan Asal Barang)",
          "Quality Certificate (Internal Lab)"
        ];
    }
  };

  // Helper: Specific instructions text based on recipient
  const getSpecialInstructions = () => {
    switch(recipientType) {
        case 'MINER':
            return "Please ensure the cargo is ready at the Jetty and MOMS/Royalty payment has been settled prior to barge arrival to avoid demurrage. Coordinate with Surveyor for quality sampling during loading.";
        case 'SURVEYOR':
            return "You are appointed to conduct Draft Survey and Sampling Analysis during loading operations. Please ensure samples are taken and prepared according to ASTM standards and witness the loading process continuously.";
        case 'BARGE_AGENT':
            return "Please arrange Inward/Outward Manifest and Clearance promptly. Ensure the tug & barge arrive at the loading point on time as per Laycan and coordinate with the Miner for jetty berthing.";
        case 'PPJK':
            return "Please prepare draft PEB immediately upon receiving the final Invoice/Packing List. Ensure the HS Code matches the requirement (2701.19.00.00) and monitor the LS issuance status.";
        case 'VESSEL_AGENT':
            return "Please coordinate with the Master for Notice of Readiness (NOR) tendering upon arrival. Ensure all port dues are settled to avoid sailing delays and assist in obtaining the Port Clearance (SPB) immediately after loading completion.";
        default:
            return "Please proceed with the necessary arrangements for this shipment according to standard operating procedures.";
    }
  };

  const recipient = getRecipientDetails();
  const documents = getRequiredDocuments();
  const specialInstructions = getSpecialInstructions();
  const primaryBarge = shipment.barges[0];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden">
          <div>
            <div className="flex items-center space-x-2">
                <h2 className="font-bold">Shipping Instruction Generator</h2>
                <span className={`text-[10px] px-2 py-0.5 rounded border ${isMotherVessel ? 'bg-indigo-500 border-indigo-400' : 'bg-blue-500 border-blue-400'}`}>
                    {isMotherVessel ? 'MODE: MOTHER VESSEL' : 'MODE: BARGE EXPORT'}
                </span>
            </div>
            <p className="text-xs text-slate-400">Target Stakeholder: {recipientType.replace('_', ' ')}</p>
          </div>
          <div className="flex space-x-4">
            <button onClick={() => window.print()} className="flex items-center space-x-2 bg-primary-600 px-4 py-2 rounded hover:bg-primary-700">
              <Printer size={16} /> <span>Print SI</span>
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* SI CONTENT - PRINTABLE AREA */}
        <div className="p-12 overflow-y-auto custom-scroll text-sm font-sans text-black bg-white" id="invoice-print">
          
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
          
          {/* Header Title */}
          <div className="text-center mb-8">
            <h1 className="text-xl font-bold underline uppercase">SHIPPING INSTRUCTION</h1>
            <p className="font-bold">NO. {siNumber}</p>
          </div>

          {/* To/From Section */}
          <div className="grid grid-cols-[80px_1fr] gap-y-1 mb-8 border-b-2 border-black pb-6">
            <div className="font-bold">To</div>
            <div className="font-bold uppercase">: {recipient.name}</div>
            
            <div className="font-bold">Attn</div>
            <div className="uppercase">: {recipient.attn}</div>
            
            <div className="font-bold">From</div>
            <div className="font-bold">: PT. NUSANTARA COAL ENERGY</div>
            
            <div className="font-bold">Date</div>
            <div>: {currentDate}</div>
          </div>

          <p className="mb-4 text-justify">
            Following to our upcoming shipment, please find below the Shipping Instruction for your reference and perusal. 
            <strong> {specialInstructions}</strong>
          </p>

          {/* Shipment Details Table */}
          <div className="mb-6">
            <table className="w-full border-collapse">
              <tbody className="align-top">
                <tr>
                  <td className="py-1 w-48 font-bold">Vessel / Barge</td>
                  <td className="py-1 uppercase font-bold italic">
                    : {isMotherVessel ? shipment.vesselName : `${primaryBarge?.tugBoatName || 'TBA'} / ${primaryBarge?.bargeName || 'TBA'}`}
                  </td>
                </tr>
                
                {/* For MV, show Feeder Barges if sending to Agent */}
                {isMotherVessel && recipientType === 'BARGE_AGENT' && (
                    <tr>
                        <td className="py-1 font-bold">Feeder Barge</td>
                        <td className="py-1 uppercase">: {primaryBarge ? `${primaryBarge.tugBoatName} / ${primaryBarge.bargeName}` : 'MULTIPLE FEEDERS'}</td>
                    </tr>
                )}

                <tr>
                  <td className="py-1 font-bold">Laycan</td>
                  <td className="py-1">: {shipment.eta} to {shipment.etd}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">ETA at Load Port</td>
                  <td className="py-1">: {shipment.eta} (IAGWWP)</td>
                </tr>
                
                <tr><td className="py-2"></td><td></td></tr> {/* Spacer */}

                <tr>
                  <td className="py-1 font-bold">Shipper</td>
                  <td className="py-1 font-bold uppercase">
                    : PT. NUSANTARA COAL ENERGY<br/>
                    <span className="font-normal text-xs normal-case block mt-1">
                      Menara Standard Chartered Lt. 30<br/>
                      Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan 12930
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Consignee</td>
                  <td className="py-1">: TO ORDER</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Notify Address</td>
                  <td className="py-1 uppercase">
                    : {shipment.buyerName}<br/>
                    <span className="pl-2 block text-xs whitespace-pre-line text-slate-600 uppercase mt-1">
                      {shipment.buyerAddress}
                    </span>
                  </td>
                </tr>
                
                <tr><td className="py-2"></td><td></td></tr> {/* Spacer */}

                <tr>
                  <td className="py-1 font-bold">Port of Loading</td>
                  <td className="py-1 uppercase">: {shipment.portOfLoading}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Port of Discharge</td>
                  <td className="py-1 uppercase">: {shipment.portOfDischarge}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Description of Goods</td>
                  <td className="py-1">: Indonesian Steam Coal in Bulk</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Marks</td>
                  <td className="py-1">
                    : "CLEAN ON BOARD"<br/>
                    <span className="pl-2">"FREIGHT PAYABLE AS PER CHARTER PARTY"</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Cargo Quantity</td>
                  <td className="py-1 font-bold italic">
                    : {shipment.barges.reduce((acc, b) => acc + b.totalTonnage, 0).toLocaleString()} MT (+/- 10%)
                    {isMotherVessel && recipientType === 'BARGE_AGENT' && <span className="block font-normal text-xs not-italic">(Total MV Intake Allocation)</span>}
                  </td>
                </tr>
                
                {/* Additional Note specifically for Barge Agent/Master */}
                <tr>
                  <td className="py-1"></td>
                  <td className="py-1 text-xs italic">(In line with the related Barge/Vessel Master's Instruction)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Documents Required Section */}
          <div className="mb-12 border-t border-black pt-4">
            <h4 className="font-bold underline mb-2">Documents Required from {recipientType === 'PPJK' ? 'Customs Broker' : recipientType.replace('_', ' ')}:</h4>
            <ul className="list-decimal pl-5 space-y-1">
              {documents.map((doc, index) => (
                <li key={index} className="pl-1">{doc}</li>
              ))}
            </ul>
          </div>

          {/* Signature with STAMP */}
          <div className="mt-12">
            <p className="mb-8">Best Regards,</p>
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

          {/* Watermark for context */}
          <div className="absolute bottom-12 right-12 opacity-10 font-bold text-6xl text-slate-400 rotate-[-15deg] pointer-events-none print:hidden">
            {recipientType.replace('_', ' ')}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ShippingInstruction;
