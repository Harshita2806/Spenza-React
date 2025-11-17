// === FILE: src/components/Stock.ProductDetailModal.jsx ===
import React, { useMemo } from 'react';
import GeneralModal from './Shared/GeneralModal';
import DetailBox from './Stock.DetailBox';
import { calculatePriceWithGST, calculateItemCostTotal } from './Shared/utils';

export default function ProductDetailModal({ product, onClose, getSupplierDetails }) {
    // Calculate derived values
    const sellingPriceWthGST = calculatePriceWithGST(product.sellingPrice, product.gst).toFixed(2);
    const costPriceWthGST = calculatePriceWithGST(product.costPrice, product.gst).toFixed(2);
    const totalCostValue = calculateItemCostTotal(product.costPrice, product.gst, product.quantity).toFixed(2);
    const totalSellingValue = (sellingPriceWthGST * product.quantity).toFixed(2);
    const totalProfit = (totalSellingValue - totalCostValue).toFixed(2);
    const isPaidStatus = product.isPaid ? 'Fully Paid' : `Partial (₹${product.paidAmount.toFixed(2)})`;

    // Fetch supplier details
    const supplier = useMemo(() => {
        const details = getSupplierDetails(product);
        return details.length > 0 ? details[0] : null;
    }, [product, getSupplierDetails]);

    return (
        <GeneralModal
            isOpen={!!product}
            onClose={onClose}
            title="Product Details"
            size="4xl" // <-- MODIFIED: Size increased from 2xl to 4xl
        >
            <div className="text-gray-200">
                {/* Product Info */}
                <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <h3 className="text-xl font-semibold mb-3 text-cyan-400">{product.name}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <DetailBox label="Category" value={product.category || 'N/A'} />
                        <DetailBox label="Current Stock" value={`${product.quantity} ${product.unit}`} highlight />
                        <DetailBox label="Last Updated" value={product.date || 'N/A'} />
                        <DetailBox label="Description" value={product.description || 'No description.'} colSpan="col-span-full" />
                    </div>
                </div>

                {/* Financials */}
                <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <h3 className="text-lg font-semibold mb-3 text-gray-300">Financials</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <DetailBox label="Cost Price (w/ GST)" value={`₹${costPriceWthGST}`} />
                        <DetailBox label="Selling Price (w/ GST)" value={`₹${sellingPriceWthGST}`} />
                        <DetailBox label="GST Rate" value={`${product.gst}%`} />
                        <DetailBox label="Payment Status" value={isPaidStatus} />

                        <DetailBox label="Total Stock Value (Cost)" value={`₹${totalCostValue}`} bgColor="bg-gray-700/50" highlight />
                        <DetailBox label="Total Stock Value (Sell)" value={`₹${totalSellingValue}`} bgColor="bg-gray-700/50" highlight />
                        <DetailBox label="Total Potential Profit" value={`₹${totalProfit}`} bgColor={totalProfit >= 0 ? 'bg-green-800/40' : 'bg-red-800/40'} highlight />
                    </div>
                </div>

                {/* Supplier Info */}
                <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                    <h3 className="text-lg font-semibold mb-3 text-gray-300">Supplier Information</h3>
                    {supplier ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <DetailBox label="Supplier Name" value={supplier.name} />
                            <DetailBox label="Contact" value={supplier.contact || 'N/A'} />
                            <DetailBox label="Email" value={supplier.email || 'N/A'} />
                            <DetailBox label="GSTIN" value={supplier.gst || 'N/A'} colSpan="col-span-2" />
                        </div>
                    ) : (
                        <p className="text-gray-400">No supplier details found for {product.supplierName}.</p>
                    )}
                </div>

                {/* Close Button */}
                <div className="mt-6 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition"
                    >
                        Close
                    </button>
                </div>
            </div>
        </GeneralModal>
    );
}