import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { HandoverBarcode } from "@/components/ui/barcode";
import { Package, Printer } from "lucide-react";
import { AutoPrint } from "./auto-print";

export default async function PrintManifestPage({ params }: { params: { handoverCode: string } }) {
  const { handoverCode } = await params;
  
  const manifest = await prisma.handoverBatch.findUnique({
    where: { handoverCode },
    include: {
      warehouse: true,
      vendor: true,
      dispatcher: true,
      items: {
        include: { awb: true }
      }
    }
  });

  if (!manifest) {
    return notFound();
  }

  const printDate = new Date().toLocaleDateString("id-ID", {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="bg-white text-black min-h-screen p-8 max-w-4xl mx-auto font-sans">
      {/* Tombol Print (Sembunyi saat dicetak) */}
      <div className="print:hidden flex justify-end mb-8">
        <button 
          id="print-btn"
          className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-zinc-800 transition-colors"
        >
          <Printer className="w-4 h-4" /> Cetak Dokumen
        </button>
      </div>

      {/* Header Dokumen */}
      <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest mb-1">Surat Jalan / Manifest</h1>
          <p className="text-zinc-600 font-medium">Stasiun: <span className="text-black font-bold">{manifest.warehouse.name} ({manifest.warehouse.code})</span></p>
          <p className="text-sm text-zinc-500 mt-1">{manifest.warehouse.address}</p>
        </div>
        <div className="flex flex-col items-end">
          <HandoverBarcode value={manifest.handoverCode} />
          <p className="text-xs text-zinc-500 mt-2">Dicetak pada: {printDate}</p>
        </div>
      </div>

      {/* Info Kurir & Vendor */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="p-4 border border-zinc-200 rounded-lg">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Informasi Ekspedisi</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-zinc-500">Vendor:</span>
              <span className="font-bold">{manifest.vendor.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Nama Kurir:</span>
              <span className="font-bold">{manifest.courierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Plat Kendaraan:</span>
              <span className="font-bold uppercase">{manifest.vehiclePlate}</span>
            </div>
          </div>
        </div>

        <div className="p-4 border border-zinc-200 rounded-lg">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Informasi Serah Terima</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-zinc-500">Total Paket:</span>
              <span className="font-bold flex items-center gap-1"><Package className="w-4 h-4"/> {manifest.items.length} Resi</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Diserahkan Oleh:</span>
              <span className="font-bold">{manifest.dispatcher.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Tanggal:</span>
              <span className="font-bold">
                {manifest.handedOverAt.toLocaleDateString("id-ID", { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Resi */}
      <div className="mb-12">
        <h3 className="text-sm font-bold uppercase tracking-wider mb-3 border-l-4 border-black pl-2">Daftar Paket / Resi</h3>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-100">
              <th className="border border-zinc-300 p-2 text-sm w-12 text-center">No.</th>
              <th className="border border-zinc-300 p-2 text-sm">Nomor Resi (AWB)</th>
              <th className="border border-zinc-300 p-2 text-sm">Status</th>
            </tr>
          </thead>
          <tbody>
            {manifest.items.map((item, index) => (
              <tr key={item.id} className="odd:bg-white even:bg-zinc-50">
                <td className="border border-zinc-300 p-2 text-sm text-center">{index + 1}</td>
                <td className="border border-zinc-300 p-2 text-sm font-mono font-bold">{item.awb.awbNumber}</td>
                <td className="border border-zinc-300 p-2 text-sm text-emerald-600 font-semibold">{item.awb.status.replace(/_/g, ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Catatan (Jika ada) */}
      {manifest.notes && (
        <div className="mb-12 p-4 bg-zinc-50 border border-zinc-200 rounded-lg">
          <p className="text-xs font-bold text-zinc-500 uppercase mb-1">Catatan Tambahan:</p>
          <p className="text-sm font-medium">{manifest.notes}</p>
        </div>
      )}

      {/* Tanda Tangan */}
      <div className="grid grid-cols-2 gap-8 text-center mt-16 break-inside-avoid">
        <div>
          <p className="text-sm text-zinc-500 mb-20">Yang Menyerahkan (Gudang),</p>
          <p className="font-bold underline">{manifest.dispatcher.name}</p>
          <p className="text-xs text-zinc-500">Admin / Dispatcher</p>
        </div>
        <div>
          <p className="text-sm text-zinc-500 mb-20">Yang Menerima (Kurir Vendor),</p>
          <p className="font-bold underline">{manifest.courierName}</p>
          <p className="text-xs text-zinc-500">{manifest.vendor.name} - {manifest.vehiclePlate}</p>
        </div>
      </div>
      
      {/* Script otomatis print */}
      <AutoPrint />
    </div>
  );
}
