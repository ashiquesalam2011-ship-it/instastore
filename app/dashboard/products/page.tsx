'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState, useRef } from 'react';
import {
  getProducts, addProduct, updateProduct, deleteProduct, uploadFile,
  ProductData
} from '@/lib/store-operations';
import {
  Plus, Package, Edit3, Trash2, X, Upload, Loader2, Star,
  Image as ImageIcon, Search, LayoutGrid, List
} from 'lucide-react';
import toast from 'react-hot-toast';

const availableColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
  '#3b82f6', '#8b5cf6', '#ec4899', '#000000', '#ffffff',
];
const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

interface ProductForm {
  name: string;
  price: string;
  discountPrice: string;
  description: string;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: string;
  featured: boolean;
}

const defaultForm: ProductForm = {
  name: '',
  price: '',
  discountPrice: '',
  description: '',
  images: [],
  colors: [],
  sizes: [],
  stock: '',
  featured: false,
};

export default function ProductsPage() {
  const { userData } = useAuth();
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductForm>(defaultForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const storeId = userData?.storeId;
  const currentPlan = userData?.plan || 'none';

  const productLimits: Record<string, number> = {
    none: 25,
    basic: 25,
    growth: 999999,
    pro: 999999,
  };
  const limit = productLimits[currentPlan] || 25;
  const isUnlimited = limit > 1000;
  const canAddProduct = isUnlimited || products.length < limit;

  useEffect(() => {
    if (storeId) fetchProducts();
  }, [storeId]);

  const fetchProducts = async () => {
    if (!storeId) return;
    try {
      const data = await getProducts(storeId);
      setProducts(data);
    } catch {
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  const handleImageUpload = async (files: FileList) => {
    if (!storeId) return;
    setUploadingImage(true);
    const urls: string[] = [...form.images];
    for (const file of Array.from(files)) {
      try {
        const url = await uploadFile(`stores/${storeId}/products/${Date.now()}-${file.name}`, file);
        urls.push(url);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    setForm(prev => ({ ...prev, images: urls }));
    setUploadingImage(false);
  };

  const removeImage = (index: number) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const toggleColor = (color: string) => {
    setForm(prev => ({
      ...prev,
      colors: prev.colors.includes(color)
        ? prev.colors.filter(c => c !== color)
        : [...prev.colors, color],
    }));
  };

  const toggleSize = (size: string) => {
    setForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const openAddModal = () => {
    if (!canAddProduct) {
      toast.error(`Plan limit reached. Upgrade to add more than ${limit} products.`);
      return;
    }
    setForm(defaultForm);
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (product: ProductData) => {
    setForm({
      name: product.name,
      price: String(product.price),
      discountPrice: String(product.discountPrice || ''),
      description: product.description,
      images: product.images || [],
      colors: product.colors || [],
      sizes: product.sizes || [],
      stock: String(product.stock || ''),
      featured: product.featured || false,
    });
    setEditingId(product.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!storeId || !form.name || !form.price) {
      toast.error('Product name and price are required');
      return;
    }
    if (!editingId && products.length >= limit) {
      toast.error(`Plan limit reached. Upgrade to add more than ${limit} products.`);
      return;
    }
    setSaving(true);
    try {
      const productData = {
        name: form.name,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice) || 0,
        description: form.description,
        images: form.images,
        colors: form.colors,
        sizes: form.sizes,
        stock: Number(form.stock) || 0,
        featured: form.featured,
      };
      if (editingId) {
        await updateProduct(storeId, editingId, productData);
        toast.success('Product updated!');
      } else {
        await addProduct(storeId, productData);
        toast.success('Product added!');
      }
      setShowModal(false);
      fetchProducts();
    } catch {
      toast.error('Failed to save product');
    }
    setSaving(false);
  };

  const handleDelete = async (productId: string) => {
    if (!storeId || !confirm('Delete this product?')) return;
    try {
      await deleteProduct(storeId, productId);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!storeId) {
    return (
      <div className="card p-8 md:p-12 text-center max-w-lg mx-auto mt-10 md:mt-20 bg-white">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center mx-auto mb-6 md:mb-8 border border-[var(--border-color)]">
          <Package size={28} className="text-[var(--fg-muted)]" />
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-[var(--fg-primary)] mb-3">Setup Your Store First</h2>
        <p className="text-xs md:text-sm text-[var(--fg-secondary)] mb-8">You need to create a store before adding products.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full py-4 font-bold text-sm cursor-pointer min-h-[44px]">Go to Store Setup</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--fg-primary)] tracking-tight uppercase">Products</h1>
          <p className="text-xs md:text-sm font-bold text-[var(--fg-secondary)] mt-1">{products.length} products total</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto py-3.5 text-xs font-bold uppercase tracking-widest cursor-pointer min-h-[44px]">
          <Plus size={18} /> 
          <span>New Product</span>
        </button>
      </div>

      {/* ── Search & Controls ── */}
      <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 mb-8">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--fg-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="input-field pl-11 !py-3 !text-xs font-bold w-full"
          />
        </div>
        <div className="flex items-center gap-2 p-1 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-color)] shrink-0 w-full md:w-auto">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] min-w-[44px] ${viewMode === 'grid' ? 'bg-[var(--accent-indigo)] text-white shadow-sm' : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-white/50'}`}
          >
            <LayoutGrid size={14} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] min-w-[44px] ${viewMode === 'list' ? 'bg-[var(--accent-indigo)] text-white shadow-sm' : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-white/50'}`}
          >
            <List size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-8 h-8 border-2 border-[var(--border-color)] border-t-[var(--accent-indigo)] rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 md:p-16 text-center bg-white border-[var(--border-color)]">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center mx-auto mb-6 border border-[var(--border-color)] opacity-80">
            <Package size={20} className="text-[var(--fg-muted)]" />
          </div>
          <h3 className="text-lg md:text-xl font-bold text-[var(--fg-primary)] mb-2">No products found</h3>
          <p className="text-xs md:text-sm text-[var(--fg-secondary)] font-bold mb-8">Add products to start selling.</p>
          <button onClick={openAddModal} className="btn-primary py-3.5 px-8 text-xs font-bold cursor-pointer min-h-[44px]">
            <Plus size={18} /> Add Product
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="card !p-0 overflow-hidden group hover:border-[var(--accent-indigo)]/30 transition-all bg-white flex flex-col justify-between">
              <div>
                <div className="aspect-[4/5] bg-[var(--bg-surface)] relative overflow-hidden">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center border-b border-[var(--border-color)]">
                      <ImageIcon size={24} className="text-[var(--fg-muted)] opacity-50" />
                    </div>
                  )}
                  {product.featured && (
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-lg bg-[var(--accent-amber-light)] text-[8px] font-black text-[#D97706] flex items-center gap-1 shadow-sm border border-[#D97706]/20">
                      <Star size={8} className="fill-current" />
                      HOT
                    </div>
                  )}
                </div>
                <div className="p-3 md:p-5">
                  <h3 className="text-xs md:text-sm font-bold text-[var(--fg-primary)] mb-1 truncate uppercase tracking-tight">{product.name}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm md:text-base font-extrabold text-[var(--accent-indigo)] font-mono-ui">₹{product.discountPrice || product.price}</span>
                    {product.discountPrice > 0 && product.discountPrice < product.price && (
                      <span className="text-[10px] md:text-xs text-[var(--fg-muted)] line-through opacity-70 font-mono-ui">₹{product.price}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-3 md:p-5 pt-0">
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] hover:bg-[var(--border-color)] text-[10px] md:text-xs font-bold text-[var(--fg-secondary)] transition-all cursor-pointer min-h-[44px]"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="w-11 md:w-11 flex items-center justify-center rounded-lg bg-[var(--accent-red-light)] border border-red-200 hover:bg-red-100 text-red-600 transition-all cursor-pointer min-h-[44px]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2 md:space-y-3">
           {filtered.map((product) => (
             <div key={product.id} className="card flex items-center gap-3 md:gap-4 p-3 md:p-4 group hover:border-[var(--accent-indigo)]/30 transition-all bg-white border-[var(--border-color)]">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden bg-[var(--bg-surface)] shrink-0 border border-[var(--border-color)]">
                   {product.images?.[0] ? (
                    <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ImageIcon size={16} className="text-[var(--fg-muted)]" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                   <h3 className="font-bold text-[var(--fg-primary)] text-sm md:text-base truncate uppercase tracking-tight">{product.name}</h3>
                   <div className="flex items-center gap-2 md:gap-3">
                      <span className="font-extrabold text-[var(--accent-indigo)] text-xs md:text-sm font-mono-ui">₹{product.discountPrice || product.price}</span>
                      <span className="text-[9px] md:text-xs text-[var(--fg-muted)] font-bold">Stock: {product.stock || 0}</span>
                   </div>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
                   <button onClick={() => openEditModal(product)} className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center hover:bg-[var(--border-color)] transition-all cursor-pointer text-[var(--fg-secondary)]"><Edit3 size={14} /></button>
                   <button onClick={() => handleDelete(product.id)} className="w-11 h-11 rounded-lg bg-[var(--accent-red-light)] border border-red-200 flex items-center justify-center hover:bg-red-100 text-red-600 transition-all cursor-pointer"><Trash2 size={14} /></button>
                </div>
             </div>
           ))}
        </div>
      )}

      {/* ── Add/Edit Product Modal - Full height on mobile ── */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4 overflow-hidden">
          <div className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowModal(false)} />
          <div
            className="relative w-full h-full md:h-auto md:max-w-2xl md:max-h-[90vh] overflow-y-auto bg-white md:border md:border-[var(--border-color)] md:rounded-lg p-6 sm:p-10 shadow-lg animate-in zoom-in-95 duration-200 no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl md:text-2xl font-black text-[var(--fg-primary)]">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center hover:bg-[var(--border-color)] transition-all text-[var(--fg-muted)] cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Images */}
              <div>
                <label className="block text-[10px] font-black text-[var(--accent-indigo)] mb-3 uppercase tracking-[0.2em]">Product Gallery</label>
                <div className="flex flex-wrap gap-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden group shadow-sm border border-[var(--border-color)]">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 bg-red-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer min-h-[44px] min-w-[44px]"
                      >
                        <Trash2 size={16} className="text-white" />
                      </button>
                    </div>
                  ))}
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="w-16 h-16 md:w-20 md:h-20 rounded-lg border-2 border-dashed border-[var(--border-color)] flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-indigo)] hover:bg-[var(--accent-indigo-light)] transition-all min-h-[44px] min-w-[44px]"
                  >
                    {uploadingImage ? (
                      <Loader2 size={16} className="text-[var(--accent-indigo)] animate-spin" />
                    ) : (
                      <Upload size={16} className="text-[var(--fg-muted)]" />
                    )}
                  </div>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                  {/* Name */}
                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Product title"
                      className="input-field"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Price (₹)</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="999"
                      className="input-field font-mono-ui"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Discount (₹)</label>
                    <input
                      type="number"
                      value={form.discountPrice}
                      onChange={(e) => setForm(prev => ({ ...prev, discountPrice: e.target.value }))}
                      placeholder="Optional"
                      className="input-field font-mono-ui"
                    />
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Stock</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm(prev => ({ ...prev, stock: e.target.value }))}
                      placeholder="Available Qty"
                      className="input-field font-mono-ui"
                    />
                  </div>

                   {/* Featured Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                    <div className="flex items-center gap-3">
                      <Star size={16} className="text-[#D97706]" />
                      <div>
                        <p className="text-xs font-bold text-[var(--fg-primary)]">Hot Product</p>
                        <p className="text-[9px] text-[var(--fg-muted)] font-bold">Showcase on home</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setForm(prev => ({ ...prev, featured: !prev.featured }))}
                      className={`w-11 h-6 rounded-full p-0.5 cursor-pointer transition-all duration-300 min-h-[44px] flex items-center ${form.featured ? 'bg-[var(--accent-indigo)]' : 'bg-[var(--border-color)]'}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-all duration-300 ${form.featured ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                  </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Tell buyers about this product..."
                  className="input-field min-h-[80px] resize-none"
                  rows={3}
                />
              </div>

              {/* Variants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  {/* Colors */}
                  <div>
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-3 uppercase tracking-widest">Colors</label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => toggleColor(color)}
                          className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer min-h-[44px] min-w-[44px] ${form.colors.includes(color) ? 'border-[var(--accent-indigo)] scale-110' : 'border-[var(--border-color)]'}`}
                        >
                          <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div>
                    <label className="block text-[9px] font-black text-[var(--accent-indigo)] mb-3 uppercase tracking-widest">Sizes</label>
                    <div className="flex flex-wrap gap-1.5">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                            form.sizes.includes(size)
                              ? 'bg-[var(--accent-indigo-light)] border-[var(--accent-indigo)] text-[var(--accent-indigo)] font-extrabold'
                              : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--fg-secondary)] hover:bg-[var(--border-color)]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-[var(--border-color)] mb-10 md:mb-0">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3.5 font-black text-xs uppercase tracking-widest cursor-pointer min-h-[44px]">Cancel</button>
                <button onClick={handleSave} className="btn-primary flex-[2] py-3.5 font-black text-xs uppercase tracking-widest cursor-pointer min-h-[44px] flex items-center justify-center gap-2" disabled={saving}>
                  {saving ? <Loader2 size={18} className="animate-spin" /> : editingId ? 'Update' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
