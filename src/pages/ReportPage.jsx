import React, { useMemo } from 'react';
import { calculateItemCostTotal, calculatePriceWithGST } from '../components/Shared/utils';
import { Link } from 'react-router-dom';
import LogoImg from '../assets/logoSpenza.png';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { NavigationButtons } from "../components/Navigation";

// Custom Tooltip for Recharts to display formatted currency
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-3 bg-gray-700/90 border border-gray-600 rounded-lg shadow-xl text-white text-sm">
                <p className="font-bold mb-1">{label}</p>
                <p className="text-cyan-400">{`Total Cost: ₹${payload[0].value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}</p>
            </div>
        );
    }
    return null;
};

// Custom YAxis Tick Formatter
const currencyFormatter = (value) => {
    // Abbreviates large numbers for the axis, e.g., 100000 -> 1 L
    if (value >= 10000000) {
        return (value / 10000000).toFixed(1) + ' Cr';
    }
    if (value >= 100000) {
        return (value / 100000).toFixed(1) + ' L';
    }
    if (value >= 1000) {
        return (value / 1000).toFixed(1) + ' K';
    }
    return value;
};


export default function ReportPage({ products = [] }) {
    // 1. Report Metrics Calculation
    const reportMetrics = useMemo(() => {
        const totalCost = products.reduce((sum, p) => sum + calculateItemCostTotal(p.costPrice, p.gst, p.quantity), 0);
        const totalSellingValue = products.reduce((sum, p) => sum + (calculatePriceWithGST(p.sellingPrice, p.gst) * p.quantity), 0);
        const totalQuantity = products.reduce((sum, p) => sum + p.quantity, 0);
        const totalProfitMargin = totalSellingValue - totalCost;

        // 2. Data for Category Table & Chart (Grouping)
        const categoryDataMap = products.reduce((acc, p) => {
            const categoryKey = p.category.trim() || 'Uncategorized';
            const cost = calculateItemCostTotal(p.costPrice, p.gst, p.quantity);
            const revenue = calculatePriceWithGST(p.sellingPrice, p.gst) * p.quantity;

            acc.set(categoryKey, {
                count: (acc.get(categoryKey)?.count || 0) + 1,
                totalQuantity: (acc.get(categoryKey)?.totalQuantity || 0) + p.quantity,
                totalCost: (acc.get(categoryKey)?.totalCost || 0) + cost,
                totalRevenue: (acc.get(categoryKey)?.totalRevenue || 0) + revenue,
            });
            return acc;
        }, new Map());

        // Sort categories by totalCost descending for better chart visualization
        const categoryData = Array.from(categoryDataMap, ([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.totalCost - a.totalCost);

        return {
            totalProducts: products.length,
            totalQuantity: totalQuantity,
            totalCost: totalCost,
            totalSellingValue: totalSellingValue,
            totalProfitMargin: totalProfitMargin,
            categoryData: categoryData,
        };
    }, [products]);


    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white font-sans scroll-smooth">

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
                <div className="flex items-center space-x-3">
                    <img src={LogoImg} alt="Logo" className="h-16 w-36 object-contain" />
                </div>

                <ul className="hidden md:flex items-center space-x-10 text-white text-lg font-medium">
                    <li><Link to="/home" className="relative group">Home<span className="absolute left-0 bottom-0 w-0 h-[2px] bg-cyan-400 transition-all duration-300 group-hover:w-full"></span></Link></li>
                </ul>
            </nav>

            <div className="p-6 md:p-10 max-w-7xl mx-auto pt-32">
                <h1 className="text-5xl font-bold text-gray-200 mb-12 text-center drop-shadow-[0_0_10px_green]">
                    Inventory Valuation Report 📈
                </h1>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-900 p-6 rounded-xl shadow-2xl border border-gray-700 mb-12">
                    <div className="bg-[#1a2e35] p-6 rounded-lg border border-cyan-500/50 text-center">
                        <p className="text-sm uppercase text-gray-400 font-semibold mb-2">Total Unique Products</p>
                        <p className="text-5xl font-extrabold text-cyan-400">{reportMetrics.totalProducts}</p>
                    </div>
                    <div className="bg-[#1a2e35] p-6 rounded-lg border border-green-500/50 text-center">
                        <p className="text-sm uppercase text-gray-400 font-semibold mb-2">Total Stock Quantity</p>
                        <p className="text-5xl font-extrabold text-green-400">{reportMetrics.totalQuantity}</p>
                    </div>
                    <div className="bg-[#1a2e35] p-6 rounded-lg border border-red-500/50 text-center">
                        <p className="text-sm uppercase text-gray-400 font-semibold mb-2">Total Inventory Cost (₹)</p>
                        <p className="text-3xl font-extrabold text-red-400">₹{reportMetrics.totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                    </div>
                    <div className="bg-[#1a2e35] p-6 rounded-lg border border-yellow-500/50 text-center">
                        <p className="text-sm uppercase text-gray-400 font-semibold mb-2">Potential Total Revenue (₹)</p>
                        <p className="text-3xl font-extrabold text-yellow-400">₹{reportMetrics.totalSellingValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                    </div>
                    <div className="bg-[#1a2e35] p-6 rounded-lg border border-purple-500/50 text-center col-span-2">
                        <p className="text-sm uppercase text-gray-400 font-semibold mb-2">Potential Total Profit (Revenue - Cost) (₹)</p>
                        <p className="text-3xl font-extrabold text-purple-400">₹{reportMetrics.totalProfitMargin.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                    </div>
                </div>

                {/* Category Breakdown Chart */}
                <h2 className="text-3xl font-bold text-gray-200 mb-6 border-b border-gray-700 pb-2">Inventory Cost by Category</h2>
                <div className="bg-gray-900 p-4 rounded-xl shadow-2xl border border-gray-700 mb-12 h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={reportMetrics.categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" tickFormatter={currencyFormatter} label={{ value: 'Cost (₹)', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff1a' }} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                            <Bar dataKey="totalCost" fill="#1e81b0" name="Total Inventory Cost" />
                        </BarChart>
                    </ResponsiveContainer>
                    {reportMetrics.categoryData.length === 0 && (
                        <div className="flex items-center justify-center h-full text-gray-400 text-lg">
                            No category data available to display the chart.
                        </div>
                    )}
                </div>


                {/* Category Breakdown Table */}
                <h2 className="text-3xl font-bold text-gray-200 mb-6 border-b border-gray-700 pb-2">Category Breakdown Table</h2>
                <div className="overflow-x-auto shadow-2xl rounded-xl border border-gray-700">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Product Count</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Total Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Total Cost Value (₹)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Total Revenue Value (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-900 divide-y divide-gray-700">
                            {reportMetrics.categoryData.map((data, idx) => (
                                <tr key={data.name} className="hover:bg-gray-800 transition">
                                    <td className="px-6 py-4 font-semibold text-cyan-400">{data.name}</td>
                                    <td className="px-6 py-4">{data.count}</td>
                                    <td className="px-6 py-4">{data.totalQuantity}</td>
                                    <td className="px-6 py-4 text-red-400">₹{data.totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                                    <td className="px-6 py-4 text-yellow-400">₹{data.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-800 border-t border-cyan-500">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-bold text-gray-200 uppercase">TOTAL INVENTORY</th>
                                <th className="px-6 py-3 text-left text-sm font-bold text-gray-200 uppercase">{reportMetrics.totalProducts}</th>
                                <th className="px-6 py-3 text-left text-sm font-bold text-gray-200 uppercase">{reportMetrics.totalQuantity}</th>
                                <th className="px-6 py-3 text-left text-sm font-bold text-red-300 uppercase">₹{reportMetrics.totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</th>
                                <th className="px-6 py-3 text-left text-sm font-bold text-yellow-300 uppercase">₹{reportMetrics.totalSellingValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
            <NavigationButtons />
        </div>
    );
}