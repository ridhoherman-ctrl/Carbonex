import { GoogleGenAI, Type } from "@google/genai";
import { DocumentRecord, ShipmentMV, DiscrepancyResult } from "../types";
import { calculateRoyaltyAndInvoice, runRuleBasedDiscrepancyCheck } from "./logic";

/**
 * Enhanced Discrepancy Checker using Gemini 2.5
 * Combines hard logic (math) with soft logic (semantic AI analysis).
 */
export const performFullDiscrepancyCheck = async (
    shipment: ShipmentMV, 
    document: DocumentRecord
): Promise<DiscrepancyResult> => {
    
    // 1. Run Rule-Based Logic (Math/Dates)
    const ruleErrors = runRuleBasedDiscrepancyCheck(shipment, document);

    // 2. Prepare Context for AI (Semantic Check)
    const calc = calculateRoyaltyAndInvoice(shipment);
    
    // Simulate retrieving "Document Content" text based on the shipment data
    // In a real app, this would be OCR text from an uploaded PDF.
    const mockDocumentContent = generateMockDocContent(shipment, document, calc);
    
    // Simulate L/C Rules (UCP 600 context)
    const lcContext = `
        L/C Number: ${shipment.lcNumber}
        Applicant: ${shipment.buyerName}
        Latest Shipment Date: ${shipment.etd}
        Port of Loading: ${shipment.portOfLoading}
        Port of Discharge: ${shipment.portOfDischarge}
        Commodity: Indonesian Steam Coal
        Total Amount Limit: USD ${calc.totalInvoiceAmount * 1.1} (10% tolerance)
        Description of Goods must match exactly: "Indonesian Steam Coal in Bulk"
    `;

    // 3. Call AI
    let aiErrors: string[] = [];
    
    if (process.env.API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
            Act as a Senior Trade Finance Officer checking documents under UCP 600 rules.
            Compare the Document Content below against the Letter of Credit (L/C) Terms.
            
            STRICT RULES:
            1. Check for spelling errors in Buyer Name or Ports.
            2. Verify Description of Goods matches exactly.
            3. Check if date format is consistent.
            
            [L/C TERMS]
            ${lcContext}

            [DOCUMENT CONTENT - ${document.docType}]
            ${mockDocumentContent}

            Return a JSON object with a list of discrepancies found (if any).
            `;

            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            issues: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        }
                    }
                }
            });

            const json = JSON.parse(response.text || '{}');
            if (json.issues && Array.isArray(json.issues)) {
                aiErrors = json.issues;
            }
        } catch (error) {
            console.error("AI Check Failed:", error);
            aiErrors.push("AI Service Unavailable for Semantic Check");
        }
    } else {
        // Fallback Mock AI behavior if no key
        if (document.docType === 'BL' && !shipment.blNumber) {
            aiErrors.push("AI Detected: B/L Number missing in document body.");
        }
        if (document.docType === 'INVOICE' && shipment.buyerName.includes("LTD")) {
            // Mocking a sensitive spell check
            // aiErrors.push("AI Warning: Ensure 'LTD' vs 'LIMITED' matches L/C exactly.");
        }
    }

    return {
        docId: document.id,
        hasError: ruleErrors.length > 0 || aiErrors.length > 0,
        ruleBasedErrors: ruleErrors,
        aiAnalysisErrors: aiErrors,
        checkedAt: new Date().toISOString()
    };
};

// Helper to simulate OCR text from the system data
const generateMockDocContent = (shipment: ShipmentMV, doc: DocumentRecord, calc: any): string => {
    switch(doc.docType) {
        case 'INVOICE':
            return `
                COMMERCIAL INVOICE
                Inv No: ${shipment.voyageNumber}/INV/001
                Buyer: ${shipment.buyerName}
                Amount: USD ${calc.totalInvoiceAmount}
                Description: Indonesian Steam Coal in Bulk
            `;
        case 'BL':
            return `
                BILL OF LADING
                Shipper: PT. NUSANTARA COAL ENERGY
                Consignee: TO ORDER
                Notify: ${shipment.buyerName}
                Port of Loading: ${shipment.portOfLoading}
                Port of Discharge: ${shipment.portOfDischarge}
                Date: ${shipment.blDate || 'TBA'}
            `;
        default:
            return `Generic Document Content for ${doc.docType}`;
    }
}