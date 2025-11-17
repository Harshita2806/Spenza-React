// === FILE: src/pages/Supplier.jsx ===
import React, { useState, useCallback, useMemo } from 'react';
import SupplierForm from '../components/Shared/SupplierForm';
import GeneralModal from '../components/Shared/GeneralModal';
import ProductForm from '../components/Shared/ProductForm';
import SupplierCard from '../components/Supplier.Card';
import { PlusIcon } from '../components/Shared/Icons';
import { Link } from 'react-router-dom';
import './SupplierPage.css';
import HeroImg from '../assets/image.jpg';
import LogoImg from '../assets/logoSpenza.png';
import { NavigationButtons } from "../components/Navigation";

export default function SupplierPage({
    suppliers = [], // ✅ default empty array prevents crash
    products = [],
    createNewSupplier,
    updateSupplier,
    deleteSupplier,
    handleProductSync
}) {
    // --- State Management (from Code 1 & 2) ---
    const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [editSupplier, setEditSupplier] = useState(null);

    // 🔹 Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterMode, setFilterMode] = useState('all'); // 'all' | 'hasProducts' | 'noProducts'

    // --- Memoized Handlers (from Code 1 & 2) ---

    // Function to get products linked to a supplier
    const getLinkedProducts = useCallback(
        (supplierId) => {
            if (!Array.isArray(products) || !Array.isArray(suppliers)) return [];
            return products.filter(
                (p) => p.supplierName === suppliers.find((s) => s.id === supplierId)?.name
            );
        },
        [products, suppliers]
    );

    // Modal Handlers
    const openCreationModal = (supplier = null) => {
        setEditSupplier(supplier);
        setShowAddSupplierModal(true);
    };

    const openProductModal = (supplier) => {
        setSelectedSupplier(supplier);
        setShowProductModal(true);
    };

    const closeProductModal = () => {
        setSelectedSupplier(null);
        setShowProductModal(false);
    };

    // --- Filtered Supplier List (from Code 1 & 2) ---
    const filtered = useMemo(() => {
        let list = Array.isArray(suppliers) ? [...suppliers] : [];

        if (filterMode === 'hasProducts')
            list = list.filter((s) => getLinkedProducts(s.id).length > 0);
        if (filterMode === 'noProducts')
            list = list.filter((s) => getLinkedProducts(s.id).length === 0);

        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            list = list.filter(
                (s) =>
                    // MODIFIED: Added .toLowerCase() to make search case-insensitive
                    s.name?.toLowerCase().includes(q) ||
                    s.contact?.toLowerCase().includes(q)
            );
        }
        return list;
    }, [suppliers, searchTerm, filterMode, getLinkedProducts]);

    // --- Component JSX (Combined) ---
    return (
        <div className="min-h-screen bg-black text-white font-sans scroll-smooth">
            {/* Navbar (from Code 1) */}
            <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
                <img src={LogoImg} alt="Logo" className="h-14 w-32 object-contain" />
                <div className="flex items-center space-x-6">
                    <Link
                        to="/home"
                        className="px-6 py-2 rounded-full border-2 border-cyan-400 font-semibold text-cyan-400 hover:bg-cyan-400 hover:text-white transition duration-300"
                    >
                        Home
                    </Link>
                  
                </div>
            </nav>

            {/* Hero Section (from Code 1) */}
            <section className="flex flex-col md:flex-row items-center justify-between min-h-screen max-w-7xl mx-auto px-6 md:space-x-32 pt-32 pb-16">
                <div className="md:w-1/2">
                    <h1 className="text-5xl md:text-6xl font-extrabold text-cyan-400 mb-12 leading-tight">
                        <span className="block">
                            {['Streamline', 'Your'].map((word, index) => (
                                <span
                                    key={index}
                                    className="inline-block opacity-0 animate-wordFade mr-3"
                                    style={{ animationDelay: `${index * 0.3}s` }}
                                >
                                    {word}
                                </span>
                            ))}
                        </span>
                        <span className="block mt-2">
                            {['Supply', 'Network'].map((word, index) => (
                                <span
                                    key={index}
                                    className="inline-block opacity-0 animate-wordFade mr-3"
                                    style={{
                                        animationDelay: `${(index + 2) * 0.3}s`,
                                        transform: 'translateY(5px)'
                                    }}
                                >
                                    {word}
                                </span>
                            ))}
                        </span>
                    </h1>


                    <p className="text-gray-300 text-lg mb-16">
                        Connect, manage, and track your vendors and purchases in a professional,
                        centralized dashboard. Modern tools for modern businesses.
                    </p>

                    <a
                        href="#suppliers"
                        className="bg-gradient-to-r from-cyan-400 to-blue-500 text-black px-8 py-3 rounded-full font-semibold shadow-lg hover:scale-105 transition-transform"
                    >
                        Start Managing
                    </a>

                </div>


                <div className="w-full md:w-1/2 flex justify-center mt-12 md:mt-0 animate-fadeInUp">
                    <img src={HeroImg} alt="Suppliers" className="object-contain w-full max-h-[600px]" />
                </div>
            </section>

            {/* Supplier Management Section (from Code 2 - adjusted styling) */}
            <div id="suppliers" className="p-6 md:p-10 max-w-7xl mx-auto">
                <h2 className="text-4xl font-extrabold text-cyan-200 mb-8 pt-8 glowing-heading">
                    Supplier Management
                </h2>

                {/* Search, Filter, and Add Button */}
                <section className="mb-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3 w-full md:w-1/2">
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search suppliers by name or contact..."
                                className="w-full p-3 pl-4 bg-gray-800 text-white rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                            <select
                                value={filterMode}
                                onChange={(e) => setFilterMode(e.target.value)}
                                className="p-3 bg-gray-800 text-white rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            >
                                <option value="all">All Suppliers</option>
                                <option value="hasProducts">Has Products</option>
                                <option value="noProducts">No Products</option>
                            </select>
                        </div>

                        <button
                            onClick={() => openCreationModal()}
                            className="inline-flex items-center space-x-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg transition duration-300 w-full md:w-auto justify-center"
                        >
                            <PlusIcon className="w-5 h-5" />
                            <span>Add New Supplier</span>
                        </button>
                    </div>
                </section>

                {/* Supplier Cards Grid */}
                <section>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.length > 0 ? (
                            filtered.map(supplier => (
                                <SupplierCard
                                    key={supplier.id}
                                    supplier={supplier}
                                    linkedProducts={getLinkedProducts(supplier.id)}
                                    onOpenProductModal={openProductModal}
                                    onEditSupplier={openCreationModal}
                                    onDeleteSupplier={deleteSupplier}
                                />
                            ))
                        ) : (
                            <div className="col-span-full text-center p-10 bg-gray-900 rounded-xl shadow-2xl border border-gray-800">
                                <p className="text-xl text-gray-400">No suppliers found matching the criteria.</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Modals (from Code 2) */}
            <GeneralModal
                isOpen={showAddSupplierModal}
                title={editSupplier ? 'Edit Supplier Details' : 'Add New Supplier'}
                onClose={() => setShowAddSupplierModal(false)}
            >
                <SupplierForm
                    onSubmit={editSupplier ? updateSupplier : createNewSupplier}
                    onClose={() => setShowAddSupplierModal(false)}
                    initialSupplier={editSupplier}
                    // MODIFIED: This prop is now passed, enabling duplicate checks
                    suppliers={suppliers}
                />
            </GeneralModal>

            <GeneralModal
                isOpen={showProductModal}
                title={`Add Product for ${selectedSupplier?.name || 'Supplier'}`}
                onClose={closeProductModal}
                size="xl"
            >
                {selectedSupplier && (
                    <ProductForm
                        onSubmit={handleProductSync}
                        suppliers={suppliers}
                        defaultSupplier={selectedSupplier}
                        onClose={closeProductModal}
                        // This component also needs the list of products for its duplicate check
                        products={products}
                    />
                )}
            </GeneralModal>
            <NavigationButtons />
        </div>
    );
}