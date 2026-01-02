import React from 'react';
import { Ship, Anchor, FileText, CheckSquare, Banknote, BarChart3, LayoutDashboard, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  currentModule: string;
  setModule: (module: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentModule, setModule }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'pre-op', label: 'Pre-Operation', icon: <FileText size={20} /> },
    { id: 'planning', label: 'Planning', icon: <Anchor size={20} /> },
    { id: 'operation', label: 'Operation', icon: <Ship size={20} /> },
    { id: 'compliance', label: 'Export Gate (INSW)', icon: <ShieldCheck size={20} /> },
    { id: 'banking', label: 'L/C Presentation', icon: <CheckSquare size={20} /> },
    { id: 'finance', label: 'Finance & P/L', icon: <Banknote size={20} /> },
  ];

  return (
    // CHANGED: Removed 'fixed left-0 top-0', added 'sticky top-0 h-screen shrink-0'
    // Added 'sidebar-fallback' class for safety
    <div className="sidebar-fallback w-64 bg-slate-850 text-white h-screen flex flex-col shadow-xl sticky top-0 shrink-0 z-50 overflow-y-auto custom-scroll">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold tracking-wider text-primary-500">CARBON<span className="text-white">EX</span></h1>
        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">Global Coal Trading ERP</p>
      </div>

      <nav className="flex-1 mt-6 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setModule(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentModule === item.id 
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' 
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700 mt-auto">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-emerald-500 flex items-center justify-center text-xs font-bold text-white shadow-md">AD</div>
          <div>
            <p className="text-sm font-medium text-white">Admin</p>
            <p className="text-xs text-slate-400">Head of Logistics</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;