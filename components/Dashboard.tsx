import React from 'react';
import { ShipmentMV, ShipmentStatus, ShipmentType } from '../types';
import { calculateRoyaltyAndInvoice, formatCurrency } from '../services/logic';
import { Users, Ship, Anchor, TrendingUp, ChevronRight, Package, AlertCircle } from 'lucide-react';

interface Props {
  shipments: ShipmentMV[];
  onViewShipment: (id: string) => void;
}

const Dashboard: React.FC<Props> = ({ shipments, onViewShipment }) => {
  
  // 1. Calculate Global KPIs
  const totalShipments = shipments.length;
  const activeShipments = shipments.filter(s => s.status !== ShipmentStatus.COMPLETED).length;
  
  let totalTonnage = 0;
  let totalEstRevenue = 0;

  // 2. Group Shipments by Buyer
  const buyerGroups: Record<string, ShipmentMV[]> = {};

  shipments.forEach(s => {
    // KPI Accumulation
    const calc = calculateRoyaltyAndInvoice(s);
    totalTonnage += calc.totalTonnage;
    totalEstRevenue += calc.totalInvoiceAmount;

    // Grouping
    if (!buyerGroups[s.buyerName]) {
      buyerGroups[s.buyerName] = [];
    }
    buyerGroups[s.buyerName].push(s);
  });

  const buyerCount = Object.keys(buyerGroups).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
            <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue (Est)</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(totalEstRevenue, 'USD')}</h3>
                <p className="text-xs text-green-600 mt-1 flex items-center">
                    <TrendingUp size={12} className="mr-1" /> Based on active contracts
                </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                <TrendingUp size={24} />
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
            <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Volume</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{(totalTonnage / 1000).toFixed(1)}k <span className="text-sm font-medium text-slate-500">MT</span></h3>
                <p className="text-xs text-slate-500 mt-1">Across {totalShipments} shipments</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                <Package size={24} />
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
            <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Buyers</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{buyerCount}</h3>
                <p className="text-xs text-slate-500 mt-1">Contracted Partners</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                <Users size={24} />
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
            <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fleet Status</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{activeShipments} <span className="text-sm font-medium text-slate-500">Active</span></h3>
                <p className="text-xs text-slate-500 mt-1">{totalShipments - activeShipments} Completed</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
                <Ship size={24} />
            </div>
        </div>
      </div>

      {/* BUYER GROUP LIST */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-4">Active Buyers & Portfolios</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(buyerGroups).map(([buyer, buyerShipments]) => (
                <div key={buyer} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                    {/* Buyer Header */}
                    <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold shadow-sm">
                                {buyer.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-sm">{buyer}</h3>
                                <p className="text-xs text-slate-500">{buyerShipments.length} Active Shipment(s)</p>
                            </div>
                        </div>
                    </div>

                    {/* Shipment List for this Buyer */}
                    <div className="divide-y divide-slate-100">
                        {buyerShipments.map(s => {
                            const calc = calculateRoyaltyAndInvoice(s);
                            return (
                                <div key={s.id} className="p-4 hover:bg-slate-50 transition-colors group">
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="flex items-center space-x-2">
                                            {s.type === ShipmentType.MOTHER_VESSEL ? (
                                                <Anchor size={16} className="text-indigo-500" />
                                            ) : (
                                                <Ship size={16} className="text-blue-500" />
                                            )}
                                            <span className="font-bold text-slate-700 text-sm">{s.vesselName}</span>
                                            <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                                {s.voyageNumber}
                                            </span>
                                        </div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                            s.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                            s.status === 'LOADING' ? 'bg-amber-100 text-amber-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {s.status}
                                        </span>
                                    </div>
                                    
                                    <div className="flex justify-between items-end">
                                        <div className="text-xs text-slate-500 space-y-1">
                                            <p>PO: {s.customerPO}</p>
                                            <p>Vol: <span className="font-medium text-slate-700">{calc.totalTonnage.toLocaleString()} MT</span> • Val: <span className="font-medium text-slate-700">{formatCurrency(calc.totalInvoiceAmount, 'USD')}</span></p>
                                        </div>
                                        
                                        <button 
                                            onClick={() => onViewShipment(s.id)}
                                            className="text-xs flex items-center space-x-1 text-primary-600 font-medium hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <span>Manage Operation</span>
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;