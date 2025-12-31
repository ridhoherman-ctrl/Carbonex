
import { ShipmentMV, ShipmentStatus, DocumentStatus, DocumentRecord, ShipmentType, PaymentMethod } from './types';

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
