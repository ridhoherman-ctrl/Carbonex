
import { ShipmentMV, CommercialCalculation, ShipmentBarge, CargoSource, DocumentRecord, DiscrepancyResult } from '../types';

/**
 * Requirement #3: Key Backend Logic
 * Calculates Final Invoice Amount and Royalty Liability.
 * Validates discrepancies between Draft Survey and loaded cargo.
 */
export const calculateRoyaltyAndInvoice = (shipment: ShipmentMV): CommercialCalculation => {
  let totalTonnage = 0;
  let weightedGCVProduct = 0;
  let totalRoyaltyIDR = 0;
  
  // Iterate through barges (Feeders)
  shipment.barges.forEach((barge: ShipmentBarge) => {
    // Sum official draft survey tonnage
    // In a real scenario, we might use the lower of Draft Survey vs Shore Scale, but usually Draft Survey governs for export.
    totalTonnage += barge.draftSurveyTonnage;

    // Check for discrepancy within the barge (Source Sum vs Draft Survey)
    const sourceSum = barge.cargoSources.reduce((sum, src) => sum + src.tonnage, 0);
    // Tolerance of 0.5%
    const diff = Math.abs(sourceSum - barge.draftSurveyTonnage);
    if (diff > (barge.draftSurveyTonnage * 0.005)) {
        console.warn(`Discrepancy detected in Barge ${barge.bargeName}: Sources sum ${sourceSum} vs Draft Survey ${barge.draftSurveyTonnage}`);
    }

    // Weighted Average GCV Calculation
    barge.cargoSources.forEach((source: CargoSource) => {
        // We use the source tonnage contribution to weight the GCV
        weightedGCVProduct += (source.actualGCV * source.tonnage);
        
        // Mock Royalty Calculation: (Coal Price Estimate * Tonnage * Rate)
        // Simplified: Assuming a fixed government benchmark price (HBA) for royalty calc, say $80 converted to IDR
        const mockHBAPriceIDR = 1200000; 
        totalRoyaltyIDR += (mockHBAPriceIDR * source.tonnage * (source.royaltyRate / 100));
    });
  });

  const weightedAvgGCV = totalTonnage > 0 ? weightedGCVProduct / totalTonnage : 0;

  // Price Adjustment Formula: Base Price x Actual GCV / Base GCV (usually 4200 or 6322 arb)
  // Context says Base is 4200.
  const adjustedPrice = (shipment.basePrice * weightedAvgGCV) / shipment.baseGCV;

  const totalInvoiceAmount = totalTonnage * adjustedPrice;

  // Payment Milestone Calculation
  // Find "Down Payment" or first TT payment for deduction logic
  const downPaymentMilestone = shipment.paymentMilestones.find(
    m => m.name.toLowerCase().includes('down') || (m.method === 'TT' && m.percentage < 100)
  );

  const dpPercentage = downPaymentMilestone ? downPaymentMilestone.percentage : 0;
  const downPaymentAmount = totalInvoiceAmount * (dpPercentage / 100);
  const balanceAmount = totalInvoiceAmount - downPaymentAmount;

  // Discrepancy Logic: Compare LSE (Laporan Surveyor Ekspor) vs Draft Survey
  // For this mock, we assume LSE is essentially the final validated Draft Survey.
  // We check if the total tonnage matches the sum of barges.
  const discrepancyFound = false; // Logic would compare against a stored LSE record if it existed

  return {
    totalTonnage: parseFloat(totalTonnage.toFixed(3)),
    weightedAvgGCV: Math.round(weightedAvgGCV),
    adjustedPrice: parseFloat(adjustedPrice.toFixed(2)),
    totalInvoiceAmount: parseFloat(totalInvoiceAmount.toFixed(2)),
    royaltyLiabilityIDR: Math.round(totalRoyaltyIDR),
    discrepancyFound,
    discrepancyMessage: discrepancyFound ? "LSE Tonnage differs from Draft Survey Sum" : undefined,
    downPaymentAmount,
    balanceAmount
  };
};

// --- LOGIC: RULE-BASED DISCREPANCY CHECKER ---
// This runs synchronous logic checks before asking AI for semantic checks
export const runRuleBasedDiscrepancyCheck = (shipment: ShipmentMV, doc: DocumentRecord): string[] => {
  const errors: string[] = [];
  const calc = calculateRoyaltyAndInvoice(shipment);

  // 1. Bill of Lading Logic Checks
  if (doc.docType === 'BL') {
    if (!shipment.blNumber) errors.push("B/L Number is missing in system.");
    if (!shipment.blDate) errors.push("B/L Date is missing in system.");
    if (!shipment.portOfLoading) errors.push("Port of Loading is missing.");
    if (!shipment.portOfDischarge) errors.push("Port of Discharge is missing.");
  }

  // 2. Invoice Logic Checks
  if (doc.docType === 'INVOICE') {
     // Check if shipment total tonnage is > 0
     if (calc.totalTonnage <= 0) errors.push("Invoice cannot be generated: Total Tonnage is 0.");
     if (calc.adjustedPrice <= 0) errors.push("Price calculation error: Adjusted Price is 0 or negative.");
  }

  // 3. COA (Certificate of Analysis) Checks
  if (doc.docType === 'COA') {
     // Rule: Actual GCV should not deviate too much from Base (e.g., rejection limit)
     // This is a business rule, but acts as a discrepancy pre-check
     const rejectionLimit = shipment.baseGCV - 500; // Arbitrary rule
     if (calc.weightedAvgGCV < rejectionLimit) {
        errors.push(`Quality Discrepancy: Avg GCV (${calc.weightedAvgGCV}) is below typical rejection limit (${rejectionLimit}).`);
     }
  }

  // 4. L/C specific checks (if L/C number exists)
  if (shipment.lcNumber && shipment.lcNumber.length < 5) {
      errors.push("L/C Number format seems invalid (too short).");
  }

  return errors;
};

// Helper to format currency
export const formatCurrency = (amount: number, currency: 'USD' | 'IDR') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
    }).format(amount);
};

// --- NUMBER TO WORDS CONVERTER (USD) ---
export const amountToWords = (amount: number): string => {
  const ones = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const teens = ['TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];

  const convertLessThanOneThousand = (n: number): string => {
    let current = '';
    if (n % 100 < 20) {
      if (n % 100 < 10) current = ones[n % 100];
      else current = teens[n % 100 - 10];
      n = Math.floor(n / 100);
    } else {
      current = ones[n % 10];
      n = Math.floor(n / 10);
      current = tens[n % 10] + (current ? '-' + current : '');
      n = Math.floor(n / 10);
    }
    if (n === 0) return current;
    return ones[n] + ' HUNDRED' + (current ? ' ' + current : '');
  };

  if (amount === 0) return 'ZERO US DOLLARS ONLY';

  const amountStr = amount.toFixed(2);
  const [dollarsStr, centsStr] = amountStr.split('.');
  let dollars = parseInt(dollarsStr);
  const cents = parseInt(centsStr);

  let result = '';
  let i = 0;
  const units = ['', 'THOUSAND', 'MILLION', 'BILLION'];

  while (dollars > 0) {
    const chunk = dollars % 1000;
    if (chunk > 0) {
      const chunkStr = convertLessThanOneThousand(chunk);
      result = chunkStr + (units[i] ? ' ' + units[i] : '') + (result ? ' ' + result : '');
    }
    dollars = Math.floor(dollars / 1000);
    i++;
  }

  result = result + ' US DOLLARS';

  if (cents > 0) {
    const centsWords = convertLessThanOneThousand(cents);
    result = result + ' AND ' + centsWords + ' CENTS ONLY';
  } else {
    result = result + ' ONLY';
  }

  return result;
};
