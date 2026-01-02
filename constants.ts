
import { ShipmentMV, ShipmentStatus, DocumentStatus, DocumentRecord, ShipmentType, PaymentMethod, ProcessStage } from './types';

export const MOCK_SHIPMENT: ShipmentMV = {
  id: 'SHP-2024-999',
  type: ShipmentType.MOTHER_VESSEL,
  vesselName: 'MV. PACIFIC STAR',
  voyageNumber: 'V.102',
  buyerName: 'PACIFIC ENERGY TRADING LTD',
  buyerAddress: 'Unit 5, Harbour Front Centre\n1 Maritime Square\nSINGAPORE 099253',
  lcNumber: 'LC-9988776655',
  contractNumber: 'CTR-PET-NCE-SEP24',
  customerPO: 'PO-PET-055',
  status: ShipmentStatus.LOADING,
  eta: '2024-09-10',
  etd: '2024-09-15',
  basePrice: 72.00, 
  baseGCV: 5800,    
  
  // New Payment Fields
  paymentMethod: PaymentMethod.MIX,
  paymentMilestones: [
    {
      id: 'PM-1',
      name: 'Down Payment',
      percentage: 20,
      method: 'TT',
      dueDateTrigger: 'Upon Contract Signing',
      isPaid: true
    },
    {
      id: 'PM-2',
      name: 'Balance Payment',
      percentage: 80,
      method: 'LC',
      dueDateTrigger: 'At Sight upon Presentation of Documents',
      isPaid: false
    }
  ],

  portOfLoading: 'Taboneo Anchorage, South Kalimantan, Indonesia',
  portOfDischarge: 'Shanghai Port, China',
  blDate: '15 SEPTEMBER 2024',
  blNumber: 'BL/NCE/055/IX/24',
  vesselAgent: 'Ocean Line Agencies',
  stevedore: 'Borneo Stevedoring Co.',
  miner: 'Borneo Coal Mining',
  ppjk: 'Nusantara Customs Services',
  surveyor: 'Global Surveyor Inc.',
  barges: [
    {
      id: 'BG-001',
      mvId: 'SHP-2024-999',
      bargeName: 'BG. OCEAN HAULER 300',
      tugBoatName: 'TB. POWER PULL 55',
      laycanStart: '2024-09-08',
      laycanEnd: '2024-09-10',
      totalTonnage: 8200.500,
      draftSurveyTonnage: 8200.500, 
      cargoSources: [
        {
          id: 'SRC-001',
          bargeId: 'BG-001',
          supplierName: 'MINER BRAVO',
          mineLocation: 'JETTY B',
          tonnage: 8200.500,
          actualGCV: 5750,
          royaltyRate: 13.5
        }
      ]
    }
  ],
  checklistStatuses: {
    'pre-1': 'UPLOADED'
  }
};

export const MOCK_DOCUMENTS: DocumentRecord[] = [
  { id: 'D1', shipmentId: 'SHP-2024-999', docType: 'BL', status: DocumentStatus.DRAFT_UPLOADED, lastUpdated: '2024-09-11', isRequiredForLC: true, discrepancyNotes: 'Gross weight mismatch' },
  { id: 'D2', shipmentId: 'SHP-2024-999', docType: 'COA', status: DocumentStatus.ISSUED, lastUpdated: '2024-09-12', isRequiredForLC: true },
  { id: 'D3', shipmentId: 'SHP-2024-999', docType: 'COO', status: DocumentStatus.PENDING, lastUpdated: '2024-09-11', isRequiredForLC: true },
  { id: 'D4', shipmentId: 'SHP-2024-999', docType: 'INVOICE', status: DocumentStatus.REVIEW_REQUIRED, lastUpdated: '2024-09-12', isRequiredForLC: true },
  { id: 'D5', shipmentId: 'SHP-2024-999', docType: 'PACKING_LIST', status: DocumentStatus.APPROVED, lastUpdated: '2024-09-12', isRequiredForLC: true },
  { id: 'D6', shipmentId: 'SHP-2024-999', docType: 'PEB', status: DocumentStatus.ISSUED, lastUpdated: '2024-09-10', isRequiredForLC: false },
  { id: 'D7', shipmentId: 'SHP-2024-999', docType: 'LS', status: DocumentStatus.ISSUED, lastUpdated: '2024-09-09', isRequiredForLC: false },
];

// --- CENTRALIZED CHECKLIST CONFIGURATION ---
export const CHECKLIST_STAGES: ProcessStage[] = [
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