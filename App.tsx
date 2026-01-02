import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import OperationOverview from './components/OperationOverview';
import LcPresentationDashboard from './components/LcPresentationDashboard';
import PlanningModule from './components/PlanningModule';
import SettingsModal from './components/SettingsModal';
import Dashboard from './components/Dashboard'; // Import Dashboard
import { MOCK_SHIPMENT, MOCK_DOCUMENTS } from './constants';
import { ShipmentMV } from './types';
import { Settings, Bell, Search, PlusCircle, RefreshCw } from 'lucide-react';
import { fetchShipments, saveShipment } from './services/firebase';

const App: React.FC = () => {
  const [currentModule, setModule] = useState('dashboard'); // Default to Dashboard now
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // State to hold the list of shipments.
  const [shipments, setShipments] = useState<ShipmentMV[]>([]);
  
  // Currently selected shipment ID to view in Operations
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>('');

  // Initial Data Load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchShipments();
      setShipments(data);
      if (data.length > 0) {
        setSelectedShipmentId(data[0].id);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const activeShipment = shipments.find(s => s.id === selectedShipmentId) || shipments[0];

  const handleCreateShipment = async (newShipment: ShipmentMV) => {
    // Optimistic UI Update
    setShipments(prev => [newShipment, ...prev]);
    setSelectedShipmentId(newShipment.id);
    setModule('operation');
    
    // Persist to Firebase
    await saveShipment(newShipment);
  };

  // Central handler to update a shipment (used by OperationOverview for checklist etc)
  const handleShipmentUpdate = async (updatedShipment: ShipmentMV) => {
    // Optimistic UI Update
    setShipments(prev => prev.map(s => s.id === updatedShipment.id ? updatedShipment : s));
    
    // Persist to Firebase
    await saveShipment(updatedShipment);
  };

  // Handler for dashboard click to view specific shipment
  const handleViewShipmentFromDashboard = (id: string) => {
      setSelectedShipmentId(id);
      setModule('operation');
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full text-slate-400">
          <RefreshCw className="animate-spin mr-2" /> Loading Logistics Data...
        </div>
      );
    }

    if (currentModule === 'dashboard') {
        return <Dashboard shipments={shipments} onViewShipment={handleViewShipmentFromDashboard} />;
    }

    if (!activeShipment && currentModule === 'operation') {
      return <div className="p-8 text-center text-slate-500">No active shipments found. Please create one in Planning module.</div>;
    }

    switch (currentModule) {
      case 'planning':
        return <PlanningModule onSave={handleCreateShipment} />;

      case 'operation':
        return (
          <>
             {/* Simple Shipment Selector if multiple exist */}
             {shipments.length > 1 && (
                <div className="mb-6 flex space-x-2 overflow-x-auto pb-2">
                    {shipments.map(s => (
                        <button 
                            key={s.id}
                            onClick={() => setSelectedShipmentId(s.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                                selectedShipmentId === s.id 
                                ? 'bg-primary-600 text-white shadow-md' 
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            {s.vesselName} ({s.buyerName})
                        </button>
                    ))}
                </div>
             )}
             <OperationOverview 
                shipment={activeShipment} 
                onShipmentUpdate={handleShipmentUpdate}
             />
          </>
        );

      case 'banking':
        return (
          <LcPresentationDashboard 
            documents={MOCK_DOCUMENTS} 
            lcNumber={activeShipment?.lcNumber || '-'} 
            shipment={activeShipment} // Pass active shipment for logic checks
          />
        );
      
      default:
        return (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <p className="text-lg font-medium">Module: {currentModule.toUpperCase()}</p>
            <p className="text-sm">Select 'Operation' or 'Planning' to see features.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar currentModule={currentModule} setModule={setModule} />
      
      {/* CHANGED: Removed 'ml-64', added 'main-content-fallback' class. 
          Sidebar is now sticky, so we use flex-1 to fill remaining space. */}
      <main className="main-content-fallback flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center text-slate-400 bg-slate-100 rounded-lg px-3 py-1.5 w-96">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search Shipment, Vessel, or Contract..." 
              className="bg-transparent border-none focus:outline-none ml-2 w-full text-sm text-slate-700 placeholder-slate-400"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button 
                onClick={() => setModule('planning')}
                className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-sm font-medium"
            >
                <PlusCircle size={16} />
                <span>New Shipment</span>
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2"></div>
            <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-slate-50 rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
              title="Global Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 flex-1 overflow-y-auto custom-scroll">
           {/* Breadcrumb-ish indicator */}
           <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-800 capitalize">{currentModule === 'planning' ? 'Create New Shipment' : currentModule.replace('-', ' ')}</h2>
              {currentModule === 'operation' && activeShipment && currentModule !== 'dashboard' && (
                <div className="flex space-x-2">
                    <span className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-medium text-slate-500">
                        ID: {activeShipment.id}
                    </span>
                    <span className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-medium text-slate-500">
                        {new Date().toLocaleDateString()}
                    </span>
                </div>
              )}
           </div>
           
           {renderContent()}
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};

export default App;