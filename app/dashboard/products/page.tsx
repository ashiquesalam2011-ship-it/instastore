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
    none: 0,
    basic: 20,
    growth: 50,
    pro: 100,
  };
  const limit = productLimits[currentPlan] || 0;
  const canAddProduct = products.length < limit;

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
      <div className="glass-card p-8 md:p-12 text-center max-w-lg mx-auto mt-10 md:mt-20">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-6 md:mb-8 border border-white/10">
          <Package size={28} className="text-[#a8908a]" />
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-white mb-3">Setup Your Store First</h2>
        <p className="text-xs md:text-sm text-[#a8908a] mb-8">You need to create a store before adding products.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full py-4 font-bold text-sm">Go to Store Setup</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Products</h1>
          <p className="text-xs md:text-sm font-medium text-[#a8908a] mt-1">{products.length} products total</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto py-3.5 text-xs font-bold uppercase tracking-widest">
          <Plus size={18} /> 
          <span>New Product</span>
        </button>
      </div>

      {/* ── Search & Controls ── */}
      <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 mb-8">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="input-field pl-11 !bg-white/[0.02] border-white/5 !py-3 !text-xs"
          />
        </div>
        <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10 shrink-0 w-full md:w-auto">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${viewMode === 'grid' ? 'bg-[#dc143c] text-white' : 'text-white/40 hover:text-white'}`}
          >
            <LayoutGrid size={14} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${viewMode === 'list' ? 'bg-[#dc143c] text-white' : 'text-white/40 hover:text-white'}`}
          >
            <List size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-8 h-8 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-10 md:p-16 text-center">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10 opacity-40">
            <Package size={20} className="text-[#a8908a]" />
          </div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">No products found</h3>
          <p className="text-xs md:text-sm text-[#a8908a] mb-8">Add products to start selling.</p>
          <button onClick={openAddModal} className="btn-primary py-3.5 px-8 text-xs font-bold">
            <Plus size={18} /> Add Product
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="glass-card !p-0 overflow-hidden group hover:border-[#dc143c]/40 transition-all">
              <div className="aspect-square bg-[#0a0a0a] relative overflow-hidden">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon size={24} className="text-white/5" />
                  </div>
                )}
                {product.featured && (
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-lg bg-[#daa520] text-[8px] font-black text-[#0d0404] flex items-center gap-1 shadow-lg">
                    <Star size={8} className="fill-current" />
                    HOT
                  </div>
                )}
              </div>
              <div className="p-3 md:p-5">
                <h3 className="text-xs md:text-lg font-bold text-white mb-1 truncate">{product.name}</h3>
                <div className="flex items-center gap-2 mb-3 md:mb-4">
                  <span className="text-sm md:text-lg font-black text-[#dc143c]">₹{product.discountPrice || product.price}</span>
                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <span className="text-[10px] md:text-sm text-[#a8908a] line-through opacity-50">₹{product.price}</span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 md:py-2.5 rounded-lg md:rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] text-[10px] md:text-sm font-bold transition-all"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="w-8 md:w-10 flex items-center justify-center rounded-lg md:rounded-xl bg-red-500/5 border border-red-500/10 hover:bg-red-500/20 text-red-500 transition-all"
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
             <div key={product.id} className="glass-card flex items-center gap-3 md:gap-4 p-3 md:p-4 group hover:border-[#dc143c]/30 transition-all">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg md:rounded-xl overflow-hidden bg-[#0a0a0a] shrink-0">
                   {product.images?.[0] ? (
                    <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ImageIcon size={16} className="opacity-10" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                   <h3 className="font-bold text-white text-sm md:text-lg truncate">{product.name}</h3>
                   <div className="flex items-center gap-2 md:gap-3">
                      <span className="font-black text-[#dc143c] text-xs md:text-base">₹{product.discountPrice || product.price}</span>
                      <span className="text-[9px] md:text-xs text-[#a8908a] font-medium">Stock: {product.stock || 0}</span>
                   </div>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
                   <button onClick={() => openEditModal(product)} className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all"><Edit3 size={14} /></button>
                   <button onClick={() => handleDelete(product.id)} className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-red-500/5 flex items-center justify-center hover:bg-red-500/10 text-red-500 transition-all"><Trash2 size={14} /></button>
                </div>
             </div>
           ))}
        </div>
      )}

      {/* ── Add/Edit Product Modal - Full height on mobile ── */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4 overflow-hidden">
          <div className="absolute inset-0 bg-[#0d0404]/90 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowModal(false)} />
          <div
            className="relative w-full h-full md:h-auto md:max-w-2xl md:max-h-[90vh] overflow-y-auto bg-[#0d0404] md:border md:border-[#dc143c]/10 md:rounded-[2rem] p-6 sm:p-10 shadow-3xl animate-in zoom-in-95 duration-500 no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl md:text-2xl font-black text-white">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Images */}
              <div>
                <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Product Gallery</label>
                <div className="flex flex-wrap gap-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden group shadow-lg">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 bg-red-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all"
                      >
                        <Trash2 size={16} className="text-white" />
                      </button>
                    </div>
                  ))}
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="w-16 h-16 md:w-20 md:h-20 rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 hover:bg-[#dc143c]/5 transition-all"
                  >
                    {uploadingImage ? (
                      <Loader2 size={16} className="text-[#dc143c] animate-spin" />
                    ) : (
                      <Upload size={16} className="text-[#a8908a]" />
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
                    <label className="block text-[9px] font-black text-[#dc143c] mb-2 uppercase tracking-widest">Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Product title"
                      className="input-field !bg-white/[0.02] border-white/5 !py-3.5 !text-xs"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-[9px] font-black text-[#dc143c] mb-2 uppercase tracking-widest">Price (₹)</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="999"
                      className="input-field !bg-white/[0.02] border-white/5 !py-3.5 !text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-[#dc143c] mb-2 uppercase tracking-widest">Discount (₹)</label>
                    <input
                      type="number"
                      value={form.discountPrice}
                      onChange={(e) => setForm(prev => ({ ...prev, discountPrice: e.target.value }))}
                      placeholder="Optional"
                      className="input-field !bg-white/[0.02] border-white/5 !py-3.5 !text-xs"
                    />
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-[9px] font-black text-[#dc143c] mb-2 uppercase tracking-widest">Stock</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm(prev => ({ ...prev, stock: e.target.value }))}
                      placeholder="Available Qty"
                      className="input-field !bg-white/[0.02] border-white/5 !py-3.5 !text-xs"
                    />
                  </div>

                   {/* Featured Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-center gap-3">
                      <Star size={16} className="text-[#daa520]" />
                      <div>
                        <p className="text-xs font-bold text-white">Hot Product</p>
                        <p className="text-[9px] text-[#a8908a]">Showcase on home</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setForm(prev => ({ ...prev, featured: !prev.featured }))}
                      className={`w-9 h-5 rounded-full p-1 cursor-pointer transition-all duration-300 ${form.featured ? 'bg-[#dc143c]' : 'bg-white/10'}`}
                    >
                      <div className={`w-3 h-3 rounded-full bg-white transition-all duration-500 ${form.featured ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                  </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[9px] font-black text-[#dc143c] mb-2 uppercase tracking-widest">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Tell buyers about this product..."
                  className="input-field !bg-white/[0.02] border-white/5 min-h-[80px] resize-none !py-3.5 !text-xs"
                  rows={3}
                />
              </div>

              {/* Variants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  {/* Colors */}
                  <div>
                    <label className="block text-[9px] font-black text-[#dc143c] mb-3 uppercase tracking-widest">Colors</label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => toggleColor(color)}
                          className={`w-7 h-7 rounded-full border-2 transition-all ${form.colors.includes(color) ? 'border-[#dc143c] scale-110' : 'border-white/10'}`}
                        >
                          <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div>
                    <label className="block text-[9px] font-black text-[#dc143c] mb-3 uppercase tracking-widest">Sizes</label>
                    <div className="flex flex-wrap gap-1.5">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                            form.sizes.includes(size)
                              ? 'bg-[#dc143c]/10 border-[#dc143c]/40 text-[#dc143c]'
                              : 'bg-white/5 border-white/10 text-[#a8908a] hover:bg-white/10'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5 mb-10 md:mb-0">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3.5 font-black text-xs uppercase tracking-widest">Cancel</button>
                <button onClick={handleSave} className="btn-primary flex-[2] py-3.5 font-black text-xs uppercase tracking-widest" disabled={saving}>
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
