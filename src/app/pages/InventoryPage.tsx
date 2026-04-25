import { useState } from "react";
import { Plus, Search, Edit2, Trash2, X, Package, AlertTriangle, CheckCircle2, ChevronUp, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  reserved: number;
  price: number;
  status: "in-stock" | "low-stock" | "out-of-stock";
}

const initialProducts: Product[] = [
  { id: "1", name: "Organic Whole Milk 1L", sku: "DAI-001", category: "Dairy", stock: 240, reserved: 18, price: 3.49, status: "in-stock" },
  { id: "2", name: "Sourdough Bread Loaf", sku: "BAK-014", category: "Bakery", stock: 12, reserved: 4, price: 5.99, status: "low-stock" },
  { id: "3", name: "Sparkling Water 6-Pack", sku: "BEV-033", category: "Beverages", stock: 0, reserved: 0, price: 6.49, status: "out-of-stock" },
  { id: "4", name: "Free-Range Eggs 12pk", sku: "DAI-002", category: "Dairy", stock: 88, reserved: 12, price: 4.99, status: "in-stock" },
  { id: "5", name: "Greek Yogurt 500g", sku: "DAI-009", category: "Dairy", stock: 9, reserved: 6, price: 3.29, status: "low-stock" },
  { id: "6", name: "Chicken Breast 500g", sku: "MEA-022", category: "Meat", stock: 45, reserved: 8, price: 8.99, status: "in-stock" },
  { id: "7", name: "Baby Spinach 200g", sku: "PRO-011", category: "Produce", stock: 3, reserved: 2, price: 2.99, status: "low-stock" },
  { id: "8", name: "Cheddar Cheese 400g", sku: "DAI-008", category: "Dairy", stock: 120, reserved: 20, price: 7.49, status: "in-stock" },
];

const categories = ["All", "Dairy", "Bakery", "Beverages", "Meat", "Produce"];

const statusConfig = {
  "in-stock": { label: "In Stock", color: "#22c55e", bg: "rgba(34,197,94,0.1)", icon: <CheckCircle2 className="w-3 h-3" /> },
  "low-stock": { label: "Low Stock", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", icon: <AlertTriangle className="w-3 h-3" /> },
  "out-of-stock": { label: "Out of Stock", color: "#ef4444", bg: "rgba(239,68,68,0.1)", icon: <X className="w-3 h-3" /> },
};

function deriveStatus(stock: number): Product["status"] {
  if (stock === 0) return "out-of-stock";
  if (stock < 15) return "low-stock";
  return "in-stock";
}

const emptyProduct: Omit<Product, "id" | "status"> = {
  name: "", sku: "", category: "Dairy", stock: 0, reserved: 0, price: 0,
};

export function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<keyof Product>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const openCreate = () => {
    setEditProduct(null);
    setForm(emptyProduct);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ name: p.name, sku: p.sku, category: p.category, stock: p.stock, reserved: p.reserved, price: p.price });
    setModalOpen(true);
  };

  const handleSave = () => {
    const status = deriveStatus(form.stock);
    if (editProduct) {
      setProducts((prev) => prev.map((p) => p.id === editProduct.id ? { ...p, ...form, status } : p));
    } else {
      const newProduct: Product = { ...form, id: Date.now().toString(), status };
      setProducts((prev) => [...prev, newProduct]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
  };

  const toggleSort = (key: keyof Product) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = products
    .filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === "All" || p.category === categoryFilter;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return sortDir === "asc" ? cmp : -cmp;
    });

  const SortIcon = ({ col }: { col: keyof Product }) =>
    sortKey === col ? (
      sortDir === "asc" ? <ChevronUp className="w-3 h-3 inline ml-1" /> : <ChevronDown className="w-3 h-3 inline ml-1" />
    ) : null;

  const summaryStats = [
    { label: "Total Products", value: products.length, color: "#3b82f6" },
    { label: "Low Stock", value: products.filter((p) => p.status === "low-stock").length, color: "#f59e0b" },
    { label: "Out of Stock", value: products.filter((p) => p.status === "out-of-stock").length, color: "#ef4444" },
    { label: "Total Reserved", value: products.reduce((s, p) => s + p.reserved, 0), color: "#8b5cf6" },
  ];

  return (
    <div className="space-y-5">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {summaryStats.map((s) => (
          <div key={s.label} className="rounded-xl p-4" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
            <div style={{ fontSize: "11px", color: "#6b7280" }}>{s.label}</div>
            <div style={{ fontSize: "24px", fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48 rounded-lg px-3 py-2.5" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "#6b7280" }} />
          <input
            type="text"
            placeholder="Search products or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none flex-1 text-white placeholder-gray-600"
            style={{ fontSize: "13px" }}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className="px-3 py-1.5 rounded-lg transition-all"
              style={{
                fontSize: "12px",
                fontWeight: 600,
                background: categoryFilter === cat ? "#3b82f6" : "#1a1c23",
                color: categoryFilter === cat ? "#fff" : "#6b7280",
                border: `1px solid ${categoryFilter === cat ? "#3b82f6" : "#2d3143"}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white transition-opacity hover:opacity-90 ml-auto"
          style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", fontSize: "13px", fontWeight: 600 }}
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #2d3143" }}>
                {[
                  { label: "Product", key: "name" },
                  { label: "SKU", key: "sku" },
                  { label: "Category", key: "category" },
                  { label: "Stock", key: "stock" },
                  { label: "Reserved", key: "reserved" },
                  { label: "Available", key: null },
                  { label: "Price", key: "price" },
                  { label: "Status", key: "status" },
                  { label: "Actions", key: null },
                ].map((col) => (
                  <th
                    key={col.label}
                    className="text-left px-5 py-3"
                    style={{ fontSize: "11px", color: "#6b7280", fontWeight: 600, letterSpacing: "0.05em", cursor: col.key ? "pointer" : "default", whiteSpace: "nowrap" }}
                    onClick={() => col.key && toggleSort(col.key as keyof Product)}
                  >
                    {col.label}
                    {col.key && <SortIcon col={col.key as keyof Product} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const sc = statusConfig[product.status];
                const available = product.stock - product.reserved;
                return (
                  <tr key={product.id} className="border-b transition-colors" style={{ borderColor: "#1e2130" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1e2130")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#12141a" }}>
                          <Package className="w-4 h-4" style={{ color: "#3b82f6" }} />
                        </div>
                        <span className="text-white" style={{ fontSize: "13px", fontWeight: 500 }}>{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-blue-400" style={{ fontSize: "12px", fontFamily: "monospace" }}>{product.sku}</td>
                    <td className="px-5 py-3 text-gray-400" style={{ fontSize: "13px" }}>{product.category}</td>
                    <td className="px-5 py-3 text-white" style={{ fontSize: "13px", fontWeight: 600 }}>{product.stock}</td>
                    <td className="px-5 py-3" style={{ fontSize: "13px", color: "#f59e0b", fontWeight: 600 }}>{product.reserved}</td>
                    <td className="px-5 py-3" style={{ fontSize: "13px", color: available < 5 ? "#ef4444" : "#22c55e", fontWeight: 600 }}>{available}</td>
                    <td className="px-5 py-3 text-white" style={{ fontSize: "13px", fontWeight: 600 }}>${product.price.toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1 px-2 py-1 rounded-full w-fit" style={{ fontSize: "11px", fontWeight: 600, color: sc.color, background: sc.bg }}>
                        {sc.icon}{sc.label}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:text-blue-400"
                          style={{ background: "#12141a", color: "#6b7280", border: "1px solid #2d3143" }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:text-red-400"
                          style={{ background: "#12141a", color: "#6b7280", border: "1px solid #2d3143" }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12" style={{ color: "#6b7280", fontSize: "13px" }}>
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t" style={{ borderColor: "#2d3143" }}>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>Showing {filtered.length} of {products.length} products</span>
        </div>
      </div>

      {/* CRUD Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg rounded-2xl p-6"
              style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white" style={{ fontSize: "16px" }}>{editProduct ? "Edit Product" : "Add Product"}</h2>
                <button onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors" style={{ background: "#12141a" }}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>PRODUCT NAME</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                      style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                      placeholder="Product name"
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>SKU</label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                      style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px", fontFamily: "monospace" }}
                      placeholder="SKU-000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>CATEGORY</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                    style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                  >
                    {categories.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>STOCK</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm((f) => ({ ...f, stock: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                      style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>RESERVED</label>
                    <input
                      type="number"
                      value={form.reserved}
                      onChange={(e) => setForm((f) => ({ ...f, reserved: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                      style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-gray-400" style={{ fontSize: "11px", letterSpacing: "0.05em" }}>PRICE ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2.5 rounded-lg text-white outline-none"
                      style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                    />
                  </div>
                </div>

                {/* Status preview */}
                <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: "#12141a" }}>
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Status preview:</span>
                  {(() => {
                    const s = deriveStatus(form.stock);
                    const sc = statusConfig[s];
                    return (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ fontSize: "11px", color: sc.color, background: sc.bg }}>
                        {sc.icon} {sc.label}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-lg text-gray-400 transition-colors hover:text-white"
                  style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!form.name || !form.sku}
                  className="flex-1 py-2.5 rounded-lg text-white transition-opacity disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", fontSize: "13px", fontWeight: 600 }}
                >
                  {editProduct ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-sm rounded-2xl p-6 text-center"
              style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
            >
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(239,68,68,0.1)" }}>
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-white mb-2">Delete Product?</h3>
              <p style={{ fontSize: "13px", color: "#6b7280" }}>This action cannot be undone.</p>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-lg text-gray-400" style={{ background: "#12141a", border: "1px solid #2d3143", fontSize: "13px" }}>Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 rounded-lg text-white" style={{ background: "#ef4444", fontSize: "13px", fontWeight: 600 }}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
