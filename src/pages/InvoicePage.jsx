import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { NavigationButtons } from "../components/Navigation";

const InvoicePage = () => {
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const dbRef = useRef(null);

  useEffect(() => {
    const request = indexedDB.open("spenzaDB", 1);
    request.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('pdfs')) {
        db.createObjectStore("pdfs", { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = e => {
      dbRef.current = e.target.result;
      console.log("IndexedDB connection successful for Invoices.");
    };
    request.onerror = e => {
      console.error("IndexedDB error:", e.target.error);
      showToastMessage(`⚠️ Database error: ${e.target.error.message}. PDFs might not save.`, 'bg-red-500');
    };
  }, []);

  useEffect(() => {
    const newTotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = () => {
    const newItem = { id: Date.now(), name: '', qty: 1, price: 0, total: 0 };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleItemChange = (id, field, value) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'qty' || field === 'price') {
          const qty = parseFloat(updatedItem.qty) || 0;
          const price = parseFloat(updatedItem.price) || 0;
          updatedItem.total = qty * price;
        }
        return updatedItem;
      }
      return item;
    }));
  };

  const showToastMessage = useCallback((message, bgColorClass = 'bg-green-500') => {
    setToastMessage(message);
    setToastVisible(bgColorClass);
    setTimeout(() => setToastVisible(false), 3000);
  }, []);

  const handleDownloadPDF = async () => {
    if (items.length === 0) {
      showToastMessage("⚠️ Cannot generate PDF: No items added.", 'bg-orange-500');
      return;
    }
    if (!clientName.trim()) {
      showToastMessage("⚠️ Please enter Client Name before generating PDF.", 'bg-orange-500');
      return;
    }
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });


doc.setFont("times", "normal"); 


      doc.setFontSize(20);
      doc.setTextColor(34, 211, 238);
      doc.text("Spenza Invoice", 297.5, 40, { align: "center" });

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Invoice No:", 40, 80);
      doc.text("Date:", 40, 95);
      doc.setTextColor(51, 65, 85);
      doc.text(invoiceNo || "-", 100, 80);
      doc.text(invoiceDate || "-", 100, 95);

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Bill To:", 550, 80, { align: "right" });
      doc.setFontSize(12);
      doc.setTextColor(51, 65, 85);
      doc.setFont(undefined, 'bold');
      doc.text(clientName, 550, 95, { align: "right" });
      doc.setFont(undefined, 'normal');
      doc.text(clientEmail || "-", 550, 110, { align: "right" });

     const tableRows = items.map(item => [
  String(item.name || "-"),
  String(item.qty || 0),
  "Rs. " + String((parseFloat(item.price) || 0).toFixed(2)),
  "Rs. " + String((item.total || 0).toFixed(2))
]);


      autoTable(doc, {
        startY: 140,
        head: [['Item Description', 'Quantity', 'Unit Price', 'Total']],
        body: tableRows,
        theme: "grid",
        headStyles: { fillColor: [34, 211, 238], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 8, overflow: 'linebreak' },
        columnStyles: {
          0: { cellWidth: 200 },
          1: { halign: 'center', cellWidth: 60 },
          2: { halign: 'right', cellWidth: 80 },
          3: { halign: 'right', cellWidth: 80 }
        },
        margin: { top: 70, right: 30, bottom: 40, left: 30 },
        didDrawPage: (data) => {
          doc.setFontSize(9);
          doc.setTextColor(150);
          doc.text('Page ' + doc.internal.getNumberOfPages(), data.settings.margin.left, doc.internal.pageSize.height - 15);
        }
      });
let finalY = doc.lastAutoTable.finalY + 30;
if (finalY > doc.internal.pageSize.height - 50) {
  doc.addPage();
  finalY = 40;
}

// ✅ Fix: reset font encoding before drawing total (prevents spaced-out or junk chars)
doc.setFont("times", "bold");
doc.setFontSize(14);
doc.setTextColor(51, 65, 85);
doc.text(`Grand Total: Rs. ${total.toFixed(2)}`, doc.internal.pageSize.width - 30, finalY, { align: "right" });

      

      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text("Thank you for your business!", doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 30, { align: "center" });

      const fileName = `Invoice_${invoiceNo || clientName.replace(/\s+/g, '_') || 'Spenza'}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      const pdfBlob = doc.output("blob");
      if (dbRef.current) {
        const transaction = dbRef.current.transaction("pdfs", "readwrite");
        const store = transaction.objectStore("pdfs");
        const requestAdd = store.add({
          name: clientName || "Unknown Client",
          blob: pdfBlob,
          date: new Date().toLocaleDateString(),
          invoiceNumber: invoiceNo || "-",
          totalAmount: total.toFixed(2)
        });
        requestAdd.onsuccess = () => {
          console.log("PDF added to IndexedDB successfully.");
          showToastMessage("✅ PDF Downloaded & Saved!", 'bg-green-500');
        };
        requestAdd.onerror = (e) => {
          console.error("Error adding PDF to IndexedDB:", e.target.error);
          showToastMessage(`⚠️ PDF Downloaded. Save failed: ${e.target.error.message}`, 'bg-red-500');
        };
      } else {
        console.error("IndexedDB connection not available for saving.");
        showToastMessage("⚠️ PDF Downloaded. Could not save to local storage (DB connection lost).", 'bg-orange-500');
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
      showToastMessage(`❌ Error generating PDF: ${error.message}`, 'bg-red-500');
    }
  };

  return (
    <>
      <style>{`
        body {
          background: linear-gradient(to bottom, #000000, #021b21, #000000);
          color: white;
          min-height: 100vh;
        }
      `}</style>

      <div className="flex items-center justify-center min-h-screen font-sans relative p-4">
        <div className="bg-gray-900/70 backdrop-blur-md border border-gray-700/50 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-cyan-500/10 w-full max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-cyan-400">Spenza Invoice Builder</h2>
            <span className="text-sm text-gray-400 italic hidden sm:block">Professional Edition</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <input id="invoiceNo" type="text" placeholder="Invoice No" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)}
              className="border border-gray-600 rounded-lg p-3 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 w-full" />
            <input id="invoiceDate" type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)}
              className="border border-gray-600 rounded-lg p-3 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 [color-scheme:dark] w-full" />
            <input id="clientName" type="text" placeholder="Client Name" value={clientName} onChange={(e) => setClientName(e.target.value)}
              className="border border-gray-600 rounded-lg p-3 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 w-full" />
            <input id="clientEmail" type="email" placeholder="Client Email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)}
              className="border border-gray-600 rounded-lg p-3 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 w-full" />
          </div>

          <button id="addItemBtn" onClick={handleAddItem}
            className="px-5 py-2 rounded-lg font-semibold bg-cyan-400 text-black hover:bg-cyan-300 transition shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 mb-6">
            + Add Item
          </button>

          <div className="w-full overflow-x-auto rounded-lg border border-gray-700/50 mb-6">
            <table id="invoiceTable" className="w-full min-w-[600px]">
              <thead className="bg-gray-800/60">
                <tr className="text-left text-cyan-400">
                  <th className="p-3 font-semibold">Item</th>
                  <th className="p-3 font-semibold w-24 text-center">Qty</th>
                  <th className="p-3 font-semibold w-32 text-right">Price (₹)</th>
                  <th className="p-3 font-semibold w-32 text-right">Total (₹)</th>
                  <th className="p-3 font-semibold w-20 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {items.length === 0 && (
                  <tr><td colSpan="5" className="p-4 text-center text-gray-400 italic">No items added yet</td></tr>
                )}
                {items.map(item => (
                  <tr key={item.id} className="bg-gray-900/50 hover:bg-gray-800/50 text-sm">
                    <td className="p-1"><input type="text" placeholder="Item name" value={item.name} onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                      className="bg-transparent w-full outline-none p-2 rounded focus:bg-gray-700 text-white placeholder-gray-500" /></td>
                    <td className="p-1"><input type="number" min="0" value={item.qty} onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                      className="bg-transparent w-full outline-none p-2 rounded focus:bg-gray-700 text-white placeholder-gray-500 text-center" /></td>
                    <td className="p-1"><input type="number" min="0" step="0.01" value={item.price} onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                      className="bg-transparent w-full outline-none p-2 rounded focus:bg-gray-700 text-white placeholder-gray-500 text-right" /></td>
                    <td className="p-3 text-gray-300 text-right">₹{item.total.toFixed(2)}</td>
                    <td className="p-2 text-center"><button onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-400 font-bold text-xl">&times;</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
            <p id="totalAmount" className="text-2xl font-bold text-green-400">Total: ₹{total.toFixed(2)}</p>
            <button id="downloadBtn" onClick={handleDownloadPDF}
              className="px-6 py-3 rounded-lg font-semibold bg-green-500 text-black hover:bg-green-400 transition shadow-lg shadow-green-500/30 flex items-center justify-center gap-2 w-full sm:w-auto">
              Download PDF
            </button>
          </div>
        </div>

        <Link to="/saved"
          className="fixed bottom-6 right-36 sm:right-40 px-4 py-2 rounded-lg bg-cyan-500 text-black font-semibold hover:bg-cyan-400 transition shadow-lg shadow-cyan-400/40 text-sm sm:text-base flex items-center gap-1">
          📂 View Saved
        </Link>
        <Link to="/home"
          className="fixed bottom-6 right-6 px-4 py-2 rounded-lg bg-cyan-500 text-black font-semibold hover:bg-cyan-400 transition shadow-lg shadow-cyan-400/40 text-sm sm:text-base flex items-center gap-1">
          🏠 Home
        </Link>

        <div className={`fixed bottom-6 left-6 px-5 py-3 rounded-lg shadow-lg text-black transition-all duration-300 ${toastVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'} ${toastVisible || 'bg-green-500'}`}>
          {toastMessage}
        </div>

        <NavigationButtons />
      </div>
    </>
  );
};

export default InvoicePage;




