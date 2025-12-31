import React, { useState } from 'react';
import { X, Save, Building, User, FileText, Bell } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  // Mock State for Settings - In a real app, this would come from a Context or API
  const [companyProfile, setCompanyProfile] = useState({
    name: "PT. NUSANTARA COAL ENERGY",
    address: "Menara Standard Chartered Lt. 30, Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan 12930",
    director: "RIDHO HERMAN",
    phone: "+62 21 555 8888",
    email: "ops@nce-energy.com"
  });

  const [preferences, setPreferences] = useState({
      emailNotifications: true,
      autoGenerateNumbers: true
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-800 p-4 flex justify-between items-center text-white shrink-0">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
               <Building size={20} className="text-primary-400" /> Global Settings
            </h2>
            <p className="text-xs text-slate-400">Application Configuration & Master Data</p>
          </div>
          <button onClick={onClose} className="hover:bg-slate-700 p-1 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scroll">
           
           {/* Section 1: Company Profile */}
           <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
                <FileText size={16} /> Document Header Data (Kop Surat)
              </h3>
              <div className="space-y-4">
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name</label>
                      <input 
                        value={companyProfile.name}
                        onChange={e => setCompanyProfile({...companyProfile, name: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                      />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Office Address</label>
                      <textarea 
                        value={companyProfile.address}
                        onChange={e => setCompanyProfile({...companyProfile, address: e.target.value})}
                        rows={3}
                        className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                      />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Director Name</label>
                        <div className="relative">
                            <User size={16} className="absolute left-3 top-2.5 text-slate-400" />
                            <input 
                                value={companyProfile.director}
                                onChange={e => setCompanyProfile({...companyProfile, director: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg py-2.5 pl-9 pr-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone / Contact</label>
                        <input 
                            value={companyProfile.phone}
                            onChange={e => setCompanyProfile({...companyProfile, phone: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                  </div>
              </div>
           </div>

           {/* Section 2: Preferences */}
           <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
                <Bell size={16} /> System Preferences
              </h3>
              <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div>
                          <p className="font-medium text-slate-700 text-sm">Auto-numbering Documents</p>
                          <p className="text-xs text-slate-400">Generate Invoice/SI numbers automatically based on Voyage.</p>
                      </div>
                      <div 
                        onClick={() => setPreferences({...preferences, autoGenerateNumbers: !preferences.autoGenerateNumbers})}
                        className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${preferences.autoGenerateNumbers ? 'bg-primary-600' : 'bg-slate-300'}`}
                      >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${preferences.autoGenerateNumbers ? 'left-6' : 'left-1'}`}></div>
                      </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div>
                          <p className="font-medium text-slate-700 text-sm">Email Notifications</p>
                          <p className="text-xs text-slate-400">Receive alerts for INSW/MOMS status updates.</p>
                      </div>
                      <div 
                        onClick={() => setPreferences({...preferences, emailNotifications: !preferences.emailNotifications})}
                        className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${preferences.emailNotifications ? 'bg-primary-600' : 'bg-slate-300'}`}
                      >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${preferences.emailNotifications ? 'left-6' : 'left-1'}`}></div>
                      </div>
                  </div>
              </div>
           </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
           <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg text-sm font-medium transition-colors">
             Cancel
           </button>
           <button 
             onClick={() => { 
                // In reality, this would save to backend/context
                alert('Configuration Saved Successfully!'); 
                onClose(); 
             }} 
             className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium shadow-sm flex items-center gap-2 transition-transform active:scale-95"
           >
              <Save size={16} /> Save Changes
           </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;