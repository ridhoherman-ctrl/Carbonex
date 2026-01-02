
// Enums for Status Tracking
export enum ShipmentStatus {
  NOMINATION = 'NOMINATION',
  LOADING = 'LOADING',
  SAILING = 'SAILING',
  DISCHARGED = 'DISCHARGED',
  COMPLETED = 'COMPLETED'
}

export enum ShipmentType {
  BARGE = 'BARGE',
  MOTHER_VESSEL = 'MOTHER_VESSEL'
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  DRAFT_UPLOADED = 'DRAFT_UPLOADED',
  REVIEW_REQUIRED = 'REVIEW_REQUIRED',
  APPROVED = 'APPROVED',
  ISSUED = 'ISSUED',
  SUBMITTED_BANK = 'SUBMITTED_BANK'
}

export enum Currency {
  IDR = 'IDR',
  USD = 'USD'
}

export type ChecklistStatus = 'PENDING' | 'UPLOADED' | 'GENERATED' | 'VERIFIED';

// Payment Specifics
export enum PaymentMethod {
  TT = 'Telegraphic Transfer (T/T)',
  LC = 'Letter of Credit (L/C)',
  MIX = 'Mix (T/T + L/C)'
}

export interface PaymentMilestone {
  id: string;
  name: string; // e.g., "Down Payment", "Balance Payment"
  percentage: number; // e.g., 20, 80
  method: 'TT' | 'LC';
  dueDateTrigger: string; // e.g., "Upon Signing Contract", "Upon BL Issuance"
  isPaid: boolean;
}

// Entity: Cargo Source (Split Cargo)
export interface CargoSource {
  id: string;
  bargeId: string;
  supplierName: string;
  mineLocation: string;
  tonnage: number;
  actualGCV: number; // Gross Calorific Value
  royaltyRate: number; // Percentage or fixed amount
}

// Entity: Feeder (Barge)
export interface ShipmentBarge {
  id: string;
  mvId: string;
  bargeName: string;
  tugBoatName: string;
  laycanStart: string;
  laycanEnd: string;
  cargoSources: CargoSource[];
  totalTonnage: number; // Sum of sources
  draftSurveyTonnage: number; // Measured at loading
}

// Entity: Shipment (Mother Vessel or Barge Shipment) - Parent
export interface ShipmentMV {
  id: string;
  type: ShipmentType; // Added to distinguish workflows
  vesselName: string; // If Barge type, this acts as primary ID or N/A
  voyageNumber: string;
  buyerName: string;
  buyerAddress?: string;
  lcNumber: string;
  contractNumber: string;
  customerPO?: string;
  status: ShipmentStatus;
  eta: string;
  etd: string;
  barges: ShipmentBarge[];
  basePrice: number; 
  baseGCV: number;
  
  // Payment Details
  paymentMethod: PaymentMethod;
  paymentMilestones: PaymentMilestone[];
  
  portOfLoading?: string;
  portOfDischarge?: string;
  blDate?: string;
  blNumber?: string;
  
  // Operational Actors
  vesselAgent?: string;
  bargeAgent?: string;
  miner?: string;
  surveyor?: string;
  ppjk?: string;
  stevedore?: string; // Specific to MV flow

  // Compliance Checklist State
  checklistStatuses?: Record<string, ChecklistStatus>;
}

// Entity: Document Registry
export interface DocumentRecord {
  id: string;
  shipmentId: string;
  docType: 'BL' | 'COO' | 'COA' | 'INVOICE' | 'PACKING_LIST' | 'INSURANCE' | 'PEB' | 'LS' | 'LHV';
  status: DocumentStatus;
  lastUpdated: string;
  url?: string;
  discrepancyNotes?: string;
  isRequiredForLC: boolean;
}

// Calculation Result Interface
export interface CommercialCalculation {
  totalTonnage: number;
  weightedAvgGCV: number;
  adjustedPrice: number;
  totalInvoiceAmount: number;
  royaltyLiabilityIDR: number;
  discrepancyFound: boolean;
  discrepancyMessage?: string;
  downPaymentAmount: number;
  balanceAmount: number;
}

// Discrepancy Check Result
export interface DiscrepancyResult {
  docId: string;
  hasError: boolean;
  ruleBasedErrors: string[]; // Math/Logic errors
  aiAnalysisErrors: string[]; // Semantic/Text errors
  checkedAt: string;
}

// --- CENTRALIZED CHECKLIST TYPES ---

export type ChecklistAction = 'openInvoice' | 'openPackingList' | 'openTruthStatement' | 'openLcStatement' | 'openSI' | 'openPbmLetter';

export interface ChecklistItem {
  id: string;
  label: string;
  requiredFor: 'MV' | 'BARGE' | 'BOTH';
  isSystemGenerated: boolean;
  actionKey?: ChecklistAction;
  defaultStatus: ChecklistStatus;
}

export interface ProcessStage {
  id: string;
  title: string;
  description: string;
  items: ChecklistItem[];
}