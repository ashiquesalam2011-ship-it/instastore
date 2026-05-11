'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState, useRef } from 'react';
import {
  getProducts, addProduct, updateProduct, deleteProduct, uploadFile,
  ProductData
} from '@/lib/store-operations';
import {
  Plus, Package, Edit3, Trash2, X, Upload, Loader2, Star,
  Image as ImageIcon, Search, Filter, ChevronRight, LayoutGrid, List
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
      <div className="glass-card p-12 text-center max-w-lg mx-auto mt-20">
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-8 border border-white/10">
          <Package size={32} className="text-[#a8908a]" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">Manifest Your Store First</h2>
        <p className="text-[#a8908a] font-bold text-sm mb-8">You need to establish your store identity before curating your collection.</p>
        <button onClick={() => window.location.href = '/dashboard/store'} className="btn-primary w-full">Set Up Store</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#dc143c]">Inventory Terminal</p>
          <h1 className="text-4xl font-black text-white tracking-tight">Curated Collection</h1>
          <div className="flex items-center gap-3 mt-4">
             <span className="text-xs font-black px-3 py-1 rounded-full bg-[#dc143c]/10 text-[#dc143c] border border-[#dc143c]/20">
               {products.length} / {limit} Pieces
             </span>
             <p className="text-xs font-bold text-[#a8908a]">Total volume curated</p>
          </div>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2 group w-full sm:w-auto">
          <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
          <span className="font-black uppercase tracking-widest text-xs">Add New Piece</span>
        </button>
      </div>

      {/* ── Search & Controls ── */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-10">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your collection..."
            className="input-field pl-12 !bg-white/[0.02] border-white/5 font-bold"
          />
        </div>
        <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10 shrink-0 w-full md:w-auto">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${viewMode === 'grid' ? 'bg-[#dc143c] text-white' : 'text-white/40 hover:text-white'}`}
          >
            <LayoutGrid size={16} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${viewMode === 'list' ? 'bg-[#dc143c] text-white' : 'text-white/40 hover:text-white'}`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <div className="w-12 h-12 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
          <p className="text-xs font-black uppercase tracking-[0.3em] text-[#dc143c] animate-pulse">Syncing Inventory</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-8 border border-white/10 opacity-40">
            <Package size={32} className="text-[#a8908a]" />
          </div>
          <h3 className="text-2xl font-black text-white mb-3">Collection is Empty</h3>
          <p className="text-[#a8908a] font-bold text-sm mb-10">Start curating your unique pieces to present them to the world.</p>
          <button onClick={openAddModal} className="btn-primary px-10">
            <Plus size={20} /> Add Your First Piece
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="glass-card !p-0 overflow-hidden group hover:border-[#dc143c]/50 transition-all duration-500">
              <div className="aspect-square bg-[#0a0a0a] relative overflow-hidden">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon size={40} className="text-white/5" />
                  </div>
                )}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                   {product.featured && (
                    <div className="px-3 py-1.5 rounded-full bg-[#daa520] text-[10px] font-black text-[#0d0404] flex items-center gap-1 shadow-lg">
                      <Star size={10} className="fill-current" />
                      FEATURED
                    </div>
                  )}
                   <div className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-black text-white border border-white/10">
                    STOCK: {product.stock || 0}
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-black text-white mb-2 truncate">{product.name}</h3>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-xl font-black text-[#dc143c]">₹{product.discountPrice || product.price}</span>
                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <span className="text-sm font-bold text-[#a8908a] line-through opacity-50">₹{product.price}</span>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => openEditModal(product)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-white/20 text-xs font-black uppercase tracking-widest transition-all"
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="w-12 flex items-center justify-center rounded-xl bg-red-500/5 border border-red-500/10 hover:bg-red-500/20 hover:border-red-500/30 text-red-500 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
           {filtered.map((product) => (
             <div key={product.id} className="glass-card flex items-center gap-6 p-4 group hover:border-[#dc143c]/40 transition-all">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#0a0a0a] shrink-0">
                   {product.images?.[0] ? (
                    <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ImageIcon size={20} className="opacity-10" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                   <h3 className="font-black text-white text-lg truncate mb-1">{product.name}</h3>
                   <div className="flex items-center gap-3">
                      <span className="font-black text-[#dc143c]">₹{product.discountPrice || product.price}</span>
                      <span className="text-xs font-bold text-[#a8908a] uppercase tracking-widest">Stock: {product.stock || 0}</span>
                   </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                   <button onClick={() => openEditModal(product)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all"><Edit3 size={16} /></button>
                   <button onClick={() => handleDelete(product.id)} className="w-10 h-10 rounded-xl bg-red-500/5 flex items-center justify-center hover:bg-red-500/10 text-red-500 transition-all"><Trash2 size={16} /></button>
                </div>
             </div>
           ))}
        </div>
      )}

      {/* ── Add/Edit Product Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div className="absolute inset-0 bg-[#0d0404]/90 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setShowModal(false)} />
          <div
            className="relative w-full max-w-3xl max-h-full overflow-y-auto bg-[#0d0404] border border-[#dc143c]/10 rounded-[2.5rem] p-8 sm:p-12 shadow-3xl animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-12">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#dc143c]">Curation Protocol</p>
                <h2 className="text-3xl font-black text-white">{editingId ? 'Refine Piece' : 'Add New Piece'}</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-10">
              {/* Images */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#dc143c] mb-4">Visual Assets</p>
                <div className="flex flex-wrap gap-4">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden group shadow-xl">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 bg-red-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm"
                      >
                        <Trash2 size={20} className="text-white" />
                      </button>
                    </div>
                  ))}
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="w-24 h-24 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-[#dc143c]/50 hover:bg-[#dc143c]/5 transition-all group"
                  >
                    {uploadingImage ? (
                      <Loader2 size={24} className="text-[#dc143c] animate-spin" />
                    ) : (
                      <>
                        <Upload size={24} className="text-white/20 group-hover:text-[#dc143c] transition-colors" />
                        <span className="text-[8px] font-black uppercase tracking-widest mt-2 text-white/20 group-hover:text-[#dc143c]">Upload</span>
                      </>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Name */}
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Product Identity</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex. Velvet Midnight Blazer"
                      className="input-field !bg-white/[0.02] border-white/5 font-bold"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Bespoke Price (₹)</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="9999"
                      className="input-field !bg-white/[0.02] border-white/5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Exclusive Offer (₹)</label>
                    <input
                      type="number"
                      value={form.discountPrice}
                      onChange={(e) => setForm(prev => ({ ...prev, discountPrice: e.target.value }))}
                      placeholder="7999"
                      className="input-field !bg-white/[0.02] border-white/5 font-bold"
                    />
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Available Volume</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm(prev => ({ ...prev, stock: e.target.value }))}
                      placeholder="50"
                      className="input-field !bg-white/[0.02] border-white/5 font-bold"
                    />
                  </div>

                   {/* Featured Toggle */}
                  <div className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20">
                        <Star size={18} className="text-[#daa520]" />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-white">Featured Piece</p>
                        <p className="text-[10px] font-bold text-[#a8908a]">Promote on storefront</p>
                      </div>
                    </div>
                    <div
                      onClick={() => setForm(prev => ({ ...prev, featured: !prev.featured }))}
                      className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all duration-500 ${form.featured ? 'bg-[#dc143c]' : 'bg-white/10'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-all duration-500 ${form.featured ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-black text-[#dc143c] mb-3 uppercase tracking-[0.2em]">Story & Details</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Craft a narrative for this piece..."
                  className="input-field !bg-white/[0.02] border-white/5 font-bold min-h-[120px] resize-none"
                  rows={4}
                />
              </div>

              {/* Variants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {/* Colors */}
                  <div>
                    <label className="block text-[10px] font-black text-[#dc143c] mb-4 uppercase tracking-[0.2em]">Color Palette</label>
                    <div className="flex flex-wrap gap-3">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => toggleColor(color)}
                          className={`w-10 h-10 rounded-full border-2 transition-all p-0.5 ${form.colors.includes(color) ? 'border-[#dc143c] scale-110' : 'border-white/10'}`}
                        >
                          <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div>
                    <label className="block text-[10px] font-black text-[#dc143c] mb-4 uppercase tracking-[0.2em]">Size Spectrum</label>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border uppercase tracking-widest ${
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
              <div className="flex flex-col sm:flex-row gap-4 pt-10 border-t border-white/5">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 font-black uppercase tracking-widest text-xs py-5">Discard Changes</button>
                <button onClick={handleSave} className="btn-primary flex-[2] font-black uppercase tracking-widest text-xs py-5" disabled={saving}>
                  {saving ? <Loader2 size={24} className="animate-spin" /> : editingId ? 'Update Collection Piece' : 'Commit to Collection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
