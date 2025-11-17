import React, { useEffect, useState } from 'react';

const SavedInvoices = () => {
  const [pdfs, setPdfs] = useState([]);

  useEffect(() => {
    const request = indexedDB.open("spenzaDB", 1);
    request.onsuccess = e => {
      const db = e.target.result;
      const transaction = db.transaction("pdfs", "readonly");
      const store = transaction.objectStore("pdfs");

      const items = [];
      store.openCursor().onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          items.push(cursor.value);
          cursor.continue();
        } else {
          setPdfs(items);
        }
      };
    };
  }, []);

  const downloadPdf = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name || "invoice.pdf";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-900 rounded-lg shadow-lg text-white">
      <h1 className="text-3xl font-bold mb-6">Saved Invoices</h1>
      {pdfs.length === 0 ? (
        <p className="text-gray-400 italic">No saved invoices found.</p>
      ) : (
        <ul className="space-y-4">
          {pdfs.map((pdf) => (
            <li key={pdf.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-md">
              <div>
                <div className="font-semibold">{pdf.name}</div>
                <div className="text-sm text-gray-400">Date: {pdf.date}</div>
                <div className="text-sm text-gray-400">Invoice #: {pdf.invoiceNumber || '-'}</div>
                <div className="text-sm text-green-400">Total: ₹{pdf.totalAmount}</div>
              </div>
              <button
                onClick={() => downloadPdf(pdf.blob, `Invoice_${pdf.invoiceNumber || pdf.name || 'Invoice'}.pdf`)}
                className="px-4 py-2 bg-cyan-500 rounded-md font-semibold hover:bg-cyan-400 transition"
              >
                Download
              </button>
    
            </li>
          ))}
        </ul>
      )}
     
 
    </div>
  );
};

export default SavedInvoices;
