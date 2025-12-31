import React from 'react';
import { ShipmentMV, ShipmentType } from '../types';
import { calculateRoyaltyAndInvoice, formatCurrency } from '../services/logic';
import { X, Printer } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
}

const LcStatement: React.FC<Props> = ({ shipment, onClose }) => {
  const calculation = calculateRoyaltyAndInvoice(shipment);
  const currentDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const contractDate = "30 May 2024"; // Mock contract date derived from logic or static
  
  // Data Direktur (Hardcoded for Entity Context)
  const directorData = {
      name: "RIDHO HERMAN",
      title: "DIREKTUR",
      company: "PT. NUSANTARA COAL ENERGY",
      npwp: "01.234.567.8-011.000",
      address: "Menara Standard Chartered Lt. 30, Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan 12930",
      phone: "+62 21 555 8888",
      email: "ops@nce-energy.com"
  };

  // Mock Market Price (HBA) - Usually slightly higher or lower than Contract Price
  const marketPrice = shipment.basePrice + 2.5;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden">
          <div>
            <h2 className="font-bold">Surat Pernyataan Penggunaan L/C</h2>
            <p className="text-xs text-slate-400">Compliance: Permendag No. 102 Tahun 2018</p>
          </div>
          <div className="flex space-x-4">
            <button onClick={() => window.print()} className="flex items-center space-x-2 bg-primary-600 px-4 py-2 rounded hover:bg-primary-700">
              <Printer size={16} /> <span>Print</span>
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* DOC CONTENT - PRINTABLE AREA */}
        <div className="p-16 overflow-y-auto custom-scroll text-sm font-sans text-black bg-white leading-relaxed" id="lc-statement-print">
          
          {/* HEADER / KOP SURAT */}
          <div className="flex items-center justify-between border-b-4 border-slate-900 pb-4 mb-10">
            <div className="flex items-center space-x-4">
               {/* Logo */}
               <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="#b91c1c" strokeWidth="5" />
                  <path d="M30 70 L50 30 L70 70 Z" fill="#b91c1c" />
                  <text x="50" y="85" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="bold">NCE</text>
               </svg>
               <h1 className="text-xl font-bold text-slate-900 tracking-wide uppercase">PT. NUSANTARA COAL ENERGY</h1>
            </div>
            <div className="text-right text-[10px] text-slate-600">
                <p>Menara Standard Chartered Lt. 30</p>
                <p>Jl. Prof. Dr. Satrio No. 164</p>
                <p>Jakarta Selatan, Indonesia 12930</p>
            </div>
          </div>

          {/* TITLE */}
          <div className="text-center mb-10">
            <h2 className="text-base font-bold uppercase">SURAT PERNYATAAN</h2>
            <h2 className="text-base font-bold uppercase">PENGGUNAAN L/C UNTUK BARANG EKSPOR TERTENTU</h2>
          </div>

          {/* SIGNATORY DETAILS */}
          <div className="mb-6">
            <p className="mb-4">Yang bertanda tangan di bawah ini :</p>
            <table className="w-full">
                <tbody>
                    <tr>
                        <td className="w-8 py-1">1.</td>
                        <td className="w-40 py-1 font-bold">Nama</td>
                        <td className="py-1 uppercase font-bold">: {directorData.name}</td>
                    </tr>
                    <tr>
                        <td className="py-1">2.</td>
                        <td className="py-1 font-bold">Jabatan</td>
                        <td className="py-1 uppercase">: {directorData.title}</td>
                    </tr>
                    <tr>
                        <td className="py-1">3.</td>
                        <td className="py-1 font-bold">Perusahaan</td>
                        <td className="py-1 uppercase font-bold">: {directorData.company}</td>
                    </tr>
                    <tr>
                        <td className="py-1">4.</td>
                        <td className="py-1 font-bold">NPWP</td>
                        <td className="py-1 font-bold">: {directorData.npwp}</td>
                    </tr>
                     <tr>
                        <td className="py-1 align-top">5.</td>
                        <td className="py-1 font-bold align-top">Alamat Perusahaan</td>
                        <td className="py-1 align-top">: {directorData.address}</td>
                    </tr>
                    <tr>
                        <td className="py-1">6.</td>
                        <td className="py-1 font-bold">Alamat Pabrik</td>
                        <td className="py-1">: -</td>
                    </tr>
                    <tr>
                        <td className="py-1">7.</td>
                        <td className="py-1 font-bold">No. tlp / Email</td>
                        <td className="py-1">: {directorData.phone} &nbsp;&nbsp;&nbsp; Email : {directorData.email}</td>
                    </tr>
                </tbody>
            </table>
          </div>

          {/* BODY DECLARATION */}
          <div className="text-justify mb-6">
            <p>
                Dengan ini menyatakan bahwa ekspor kami berikut ini telah menggunakan cara pembayaran 
                sebagaimana diatur dalam Peraturan Menteri Perdagangan Nomor 102 Tahun 2018 tentang 
                perubahan atas Peraturan Menteri Perdagangan Nomor 94 tahun 2018 tentang ketentuan 
                penggunaan <span className="italic">Letter of Credit</span> untuk Ekspor Barang Tertentu sebagai berikut :
            </p>
          </div>

          {/* DATA POINTS */}
          <div className="pl-4 mb-8">
             <table className="w-full">
                <tbody>
                    <tr>
                        <td className="w-8 py-1">1.</td>
                        <td className="w-64 py-1">Nama Barang</td>
                        <td className="py-1 font-bold">: Batubara (Steam Coal)</td>
                    </tr>
                    <tr>
                        <td className="py-1">2.</td>
                        <td className="py-1">No. Pos Tarif / HS code</td>
                        <td className="py-1 font-bold">: 2701.19.00.00</td>
                    </tr>
                    <tr>
                        <td className="py-1">3.</td>
                        <td className="py-1">Volume ekspor (Ton)</td>
                        <td className="py-1 font-bold">: {calculation.totalTonnage.toLocaleString(undefined, { minimumFractionDigits: 3 })} MT</td>
                    </tr>
                    <tr>
                        <td className="py-1">4.</td>
                        <td className="py-1">Jumlah Nilai ekspor (FOB)</td>
                        <td className="py-1 font-bold">: {formatCurrency(calculation.totalInvoiceAmount, 'USD')}</td>
                    </tr>
                    <tr>
                        <td className="py-1">5.</td>
                        <td className="py-1">Nomor dan Tanggal L/C</td>
                        <td className="py-1 font-bold uppercase">: {shipment.lcNumber} / {new Date().toLocaleDateString('id-ID')}</td>
                    </tr>
                    <tr>
                        <td className="py-1">6.</td>
                        <td className="py-1">Harga dalam L/C</td>
                        <td className="py-1 font-bold">: {formatCurrency(calculation.adjustedPrice, 'USD')} basis FOB {shipment.type === ShipmentType.MOTHER_VESSEL ? 'Vessel' : 'Barge'}</td>
                    </tr>
                     <tr>
                        <td className="py-1">7.</td>
                        <td className="py-1">Harga pasar dunia / harga di Negara tujuan ekspor</td>
                        <td className="py-1 font-bold">: {formatCurrency(marketPrice, 'USD')}</td>
                    </tr>
                    <tr>
                        <td className="py-1">8.</td>
                        <td className="py-1">Bank Devisa/Lembaga pembiayaan ekspor Dalam Negeri</td>
                        <td className="py-1 font-bold uppercase">: PT. BANK MANDIRI (PERSERO) TBK</td>
                    </tr>
                    <tr>
                        <td className="py-1">9.</td>
                        <td className="py-1">Tanggal kesepakatan harga</td>
                        <td className="py-1 font-bold">: {contractDate}</td>
                    </tr>
                </tbody>
            </table>
          </div>

          {/* CLOSING & DISCLAIMER */}
          <div className="text-justify mb-12">
            <p>
                Selanjutnya kami bersedia menerima sanksi sesuai ketentuan peraturan perundangan-undangan 
                apabila dalam menyampaikan data dan informasi dalam surat pernyataan ini terbukti tidak benar.
            </p>
          </div>

          {/* SIGNATURE */}
          <div className="flex justify-end">
            <div className="w-72">
                <p className="mb-2">Dibuat di Jakarta, {currentDate}</p>
                <p className="font-bold mb-4">Direktur PT. NUSANTARA COAL ENERGY</p>
                
                <div className="relative h-32 w-full flex items-center my-4">
                     {/* Materai Simulation */}
                    <div className="absolute left-0 w-20 h-10 border-2 border-dashed border-blue-300 bg-blue-50 flex items-center justify-center opacity-80 z-10">
                        <div className="text-[8px] text-blue-800 font-bold text-center leading-tight">
                            METERAI<br/>TEMPEL<br/>10000
                        </div>
                    </div>

                     {/* Stamp */}
                    <svg viewBox="0 0 200 150" className="absolute left-8 w-40 h-32 transform -rotate-6 opacity-90 z-20 mix-blend-multiply">
                        <circle cx="100" cy="75" r="60" stroke="#1d4ed8" strokeWidth="3" fill="none" opacity="0.6" />
                        <circle cx="100" cy="75" r="56" stroke="#1d4ed8" strokeWidth="1" fill="none" opacity="0.6" />
                        <path id="curve-lc" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                        <text width="200" fontSize="12" fill="#1d4ed8" fontWeight="bold" letterSpacing="2">
                            <textPath href="#curve-lc" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                        </text>
                        <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#1d4ed8" fontWeight="bold">INDONESIA</text>
                    </svg>

                     {/* Signature */}
                    <svg viewBox="0 0 200 100" className="absolute left-8 w-40 h-20 z-30">
                        <path d="M 40 50 Q 70 20 100 60 T 160 40" stroke="black" strokeWidth="2" fill="none" />
                        <path d="M 50 60 L 140 60" stroke="black" strokeWidth="1" />
                    </svg>
                </div>

                <div className="font-bold uppercase">( {directorData.name} )</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LcStatement;