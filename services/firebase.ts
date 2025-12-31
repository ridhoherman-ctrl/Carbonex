import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { ShipmentMV } from '../types';
import { MOCK_SHIPMENT } from '../constants';

// --- CONFIGURATION ---
// Replace these values with your actual Firebase Project keys from the Console
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: process.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase only if config is valid, otherwise use Mock mode
let db: any = null;
let isFirebaseReady = false;

try {
  if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    isFirebaseReady = true;
    console.log("Firebase initialized successfully");
  } else {
    console.warn("Firebase Config missing. Running in MOCK MODE (Data will not persist).");
  }
} catch (error) {
  console.error("Firebase initialization failed:", error);
}

const SHIPMENT_COLLECTION = 'shipments';

// --- SERVICE FUNCTIONS ---

/**
 * Fetch all shipments from Firestore
 */
export const fetchShipments = async (): Promise<ShipmentMV[]> => {
  if (!isFirebaseReady) return [MOCK_SHIPMENT];

  try {
    const q = query(collection(db, SHIPMENT_COLLECTION)); // You can add orderBy here
    const querySnapshot = await getDocs(q);
    const shipments: ShipmentMV[] = [];
    
    querySnapshot.forEach((doc) => {
      shipments.push(doc.data() as ShipmentMV);
    });

    return shipments.length > 0 ? shipments : [MOCK_SHIPMENT];
  } catch (error) {
    console.error("Error fetching shipments:", error);
    return [MOCK_SHIPMENT];
  }
};

/**
 * Create or Overwrite a shipment
 */
export const saveShipment = async (shipment: ShipmentMV): Promise<void> => {
  if (!isFirebaseReady) {
    console.log("Mock Save:", shipment);
    return;
  }

  try {
    await setDoc(doc(db, SHIPMENT_COLLECTION, shipment.id), shipment);
  } catch (error) {
    console.error("Error saving shipment:", error);
    throw error;
  }
};

/**
 * Update specific fields of a shipment
 */
export const updateShipmentFields = async (id: string, fields: Partial<ShipmentMV>): Promise<void> => {
  if (!isFirebaseReady) return;

  try {
    const shipmentRef = doc(db, SHIPMENT_COLLECTION, id);
    await updateDoc(shipmentRef, fields);
  } catch (error) {
    console.error("Error updating shipment:", error);
    throw error;
  }
};