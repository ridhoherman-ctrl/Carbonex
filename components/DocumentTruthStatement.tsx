import React from 'react';
import { ShipmentMV } from '../types';
import { X, Printer } from 'lucide-react';

interface Props {
  shipment: ShipmentMV;
  onClose: () => void;
}

const DocumentTruthStatement: React.FC<Props> = ({ shipment, onClose }) => {
  // Hardcoded Director Data to match the context of "PT. NUSANTARA COAL ENERGY"
  const currentDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  
  const directorData = {
      name: "RIDHO HERMAN",
      title: "DIREKTUR",
      notaryAct: "Laurens Gunawan, SH, Mkn No : 9 Tanggal : 12 Desember 2023",
      officeName: "Menara Standard Chartered Lt. 30",
      officeAddress: "Jl. Prof. Dr. Satrio No. 164, Jakarta Selatan 12930, Indonesia"
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center print:hidden">
          <div>
            <h2 className="font-bold">Surat Pernyataan Kebenaran Dokumen</h2>
            <p className="text-xs text-slate-400">Legal Declaration for Surveyor</p>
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
        <div className="p-16 overflow-y-auto custom-scroll text-base font-serif text-black bg-white" id="truth-statement-print">
          
          {/* KOP SURAT */}
          <div className="flex items-center justify-between border-b-4 border-double border-black pb-4 mb-10">
            <div className="flex items-center space-x-5">
               {/* Logo */}
               <svg width="70" height="70" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="#b91c1c" strokeWidth="5" />
                  <path d="M30 70 L50 30 L70 70 Z" fill="#b91c1c" />
                  <text x="50" y="85" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="bold">NCE GROUP</text>
               </svg>
               <h1 className="text-xl font-bold text-slate-900 tracking-wider uppercase">PT. NUSANTARA COAL ENERGY</h1>
            </div>
            <div className="text-right text-xs leading-relaxed text-slate-800">
                <p>Menara Standard Chartered Lt. 30</p>
                <p>Jl. Prof. Dr. Satrio No. 164</p>
                <p>Jakarta Selatan, Indonesia 12930</p>
            </div>
          </div>

          {/* TITLE */}
          <div className="text-center mb-12">
            <h2 className="text-lg font-bold uppercase underline tracking-wide">SURAT PERNYATAAN KEBENARAN DOKUMEN</h2>
          </div>

          {/* BODY */}
          <div className="space-y-6 leading-relaxed text-justify">
            <p>Yang Bertanda tangan dibawah ini :</p>
            
            <table className="w-full">
                <tbody>
                    <tr>
                        <td className="w-40 py-1 font-bold">Nama</td>
                        <td className="w-5 py-1">:</td>
                        <td className="py-1 font-bold">{directorData.name}</td>
                    </tr>
                    <tr>
                        <td className="py-1 font-bold">Jabatan</td>
                        <td className="py-1">:</td>
                        <td className="py-1 font-bold">{directorData.title}</td>
                    </tr>
                    <tr>
                        <td className="py-1 font-bold align-top">Sesuai Akta Notaris</td>
                        <td className="py-1 align-top">:</td>
                        <td className="py-1">{directorData.notaryAct}</td>
                    </tr>
                     <tr>
                        <td className="py-1 font-bold">Nama Kantor</td>
                        <td className="py-1">:</td>
                        <td className="py-1">{directorData.officeName}</td>
                    </tr>
                     <tr>
                        <td className="py-1 font-bold align-top">Alamat Kantor</td>
                        <td className="py-1 align-top">:</td>
                        <td className="py-1">{directorData.officeAddress}</td>
                    </tr>
                </tbody>
            </table>

            <div className="mt-8 space-y-4">
                <p>
                    Menyatakan bahwa semua dokumen yang diberikan kepada surveyor yang di tetapkan oleh peraturan 
                    terkait yaitu <span className="font-bold">PT. NUSANTARA COAL ENERGY</span>
                </p>
                <p>
                    Untuk Penerbitan Laporan Surveyor berdasarkan Permohonan Verifikasi.
                </p>
                <p>
                    Adalah benar sesuai ketentuan perundang undangan yang berlaku.
                </p>
                <p>
                    Apabila terdapat kesalahan yang disengaja, kami siap dituntut dan diberi sangsi sesuai ketentuan berlaku.
                </p>
                <p>
                    Demikian Surat pernyataan ini dibuat dengan sungguh-sungguh untuk dipergunakan sebagaimana mestinya.
                </p>
            </div>
          </div>

          {/* SIGNATURE SECTION */}
          <div className="mt-16 flex justify-end">
            <div className="w-80 text-center">
                <p className="mb-2">Dibuat di Jakarta, {currentDate}</p>
                <p className="font-bold mb-4">Direktur PT. NUSANTARA COAL ENERGY</p>
                
                {/* Visual Simulation of Signature + Materai + Stamp */}
                <div className="relative h-32 w-full flex justify-center items-center my-4">
                    
                    {/* Materai Simulation */}
                    <div className="absolute left-10 w-20 h-10 border-2 border-dashed border-blue-300 bg-blue-50 flex items-center justify-center opacity-80 z-10">
                        <div className="text-[8px] text-blue-800 font-bold text-center leading-tight">
                            METERAI<br/>TEMPEL<br/>10000
                        </div>
                    </div>

                    {/* Stamp */}
                    <svg viewBox="0 0 200 150" className="absolute w-40 h-32 transform -rotate-6 opacity-80 z-20 mix-blend-multiply">
                        <circle cx="100" cy="75" r="60" stroke="#1d4ed8" strokeWidth="3" fill="none" opacity="0.6" />
                        <circle cx="100" cy="75" r="56" stroke="#1d4ed8" strokeWidth="1" fill="none" opacity="0.6" />
                        <path id="curve-truth" d="M 50,75 A 50,50 0 0,1 150,75" fill="none" />
                        <text width="200" fontSize="12" fill="#1d4ed8" fontWeight="bold" letterSpacing="2">
                            <textPath href="#curve-truth" startOffset="50%" textAnchor="middle">PT. NUSANTARA COAL</textPath>
                        </text>
                        <text x="100" y="110" textAnchor="middle" fontSize="10" fill="#1d4ed8" fontWeight="bold">INDONESIA</text>
                    </svg>

                    {/* Signature */}
                    <svg viewBox="0 0 200 100" className="absolute w-40 h-20 z-30">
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

export default DocumentTruthStatement;