import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminUploadImage,
  adminAddVariant,
  fetchAdminProducts
} from '../../redux/slices/adminSlice.js';
import { formatPrice } from '../../utils/format.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const emptyProduct = { name: '', description: '', price: 1, compareAtPrice: '', stock: 0, sku: '', categoryId: '', isFeatured: false };
const emptyVariant = { size: '', color: '', sku: '', price: '', stock: 0 };

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const products = useSelector((s) => s.admin.products);
  const categories = useSelector((s) => s.categories.items);

  const [form, setForm] = useState(emptyProduct);
  const [expanded, setExpanded] = useState(null); // product id for detail panel
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [search, setSearch] = useState('');

  // Image upload state
  const [imageFile, setImageFile] = useState(null);
  const [imageAlt, setImageAlt] = useState('');
  const [imagePrimary, setImagePrimary] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Variant state
  const [variantForm, setVariantForm] = useState(emptyVariant);

  useEffect(() => {
    dispatch(fetchAdminProducts({ page: 1, limit: 50 }));
  }, [dispatch]);

  /* ── Create Product ── */
  async function create(e) {
    e.preventDefault();
    if (!form.name || form.name.length < 2) return toast.error('Name must be at least 2 characters');
    if (!form.description || form.description.length < 10) return toast.error('Description must be at least 10 characters');
    if (!form.categoryId) return toast.error('Select a category');
    const payload = {
      ...form,
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null
    };
    const action = await dispatch(adminCreateProduct(payload));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Product created');
      setForm(emptyProduct);
    }
  }

  /* ── Edit Product ── */
  function startEdit(p) {
    setEditing(p);
    setEditForm({
      name: p.name,
      description: p.description,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : '',
      stock: Number(p.stock),
      sku: p.sku || '',
      categoryId: p.category?.id || '',
      isFeatured: Boolean(p.isFeatured),
      isActive: Boolean(p.isActive)
    });
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      id: editing.id,
      name: editForm.name,
      description: editForm.description,
      price: Number(editForm.price),
      compareAtPrice: editForm.compareAtPrice ? Number(editForm.compareAtPrice) : null,
      stock: Number(editForm.stock),
      sku: editForm.sku || null,
      categoryId: editForm.categoryId,
      isFeatured: Boolean(editForm.isFeatured),
      isActive: Boolean(editForm.isActive)
    };
    const action = await dispatch(adminUpdateProduct(payload));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Product updated');
      setEditing(null);
      dispatch(fetchAdminProducts({ page: 1, limit: 50 }));
    }
  }

  /* ── Delete Product ── */
  async function handleDelete(p) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const action = await dispatch(adminDeleteProduct(p.id));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Product deleted');
      if (expanded === p.id) setExpanded(null);
    }
  }

  /* ── Upload Image ── */
  async function handleUploadImage(e) {
    e.preventDefault();
    if (!imageFile || !expanded) return toast.error('Select an image file');
    setUploading(true);
    try {
      const action = await dispatch(adminUploadImage({ productId: expanded, file: imageFile, alt: imageAlt, isPrimary: imagePrimary }));
      if (action.meta.requestStatus === 'fulfilled') {
        toast.success('Image uploaded');
        setImageFile(null);
        setImageAlt('');
        setImagePrimary(true);
        dispatch(fetchAdminProducts({ page: 1, limit: 50 }));
      }
    } finally {
      setUploading(false);
    }
  }

  /* ── Add Variant ── */
  async function handleAddVariant(e) {
    e.preventDefault();
    if (!expanded) return;
    if (!variantForm.size && !variantForm.color) return toast.error('Provide at least size or color');
    const payload = {
      productId: expanded,
      size: variantForm.size || null,
      color: variantForm.color || null,
      sku: variantForm.sku || null,
      price: variantForm.price ? Number(variantForm.price) : null,
      stock: Number(variantForm.stock) || 0
    };
    const action = await dispatch(adminAddVariant(payload));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Variant added');
      setVariantForm(emptyVariant);
      dispatch(fetchAdminProducts({ page: 1, limit: 50 }));
    }
  }

  /* ── Search filter ── */
  const filteredProducts = (products?.items || []).filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  const expandedProduct = filteredProducts.find((p) => p.id === expanded);

  const inputCls = 'px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm';
  const btnPrimary = 'px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm font-medium';
  const btnSecondary = 'px-4 py-2 rounded-md border border-slate-200 dark:border-slate-800 text-sm';

  return (
    <div>
      <h1 className="text-2xl font-semibold">Products</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {products?.total ?? 0} total products
      </p>

      {/* ── Create Product Form ── */}
      <form onSubmit={create} className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="font-medium mb-3">Create New Product</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product Name *" className={inputCls} required />
          <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputCls} required>
            <option value="">Select Category *</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (min 10 chars) *" className={`${inputCls} md:col-span-2`} required />
          <input type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="Price *" className={inputCls} required />
          <input type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} placeholder="Compare At Price (optional)" className={inputCls} />
          <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} placeholder="Stock" className={inputCls} />
          <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SKU (optional)" className={inputCls} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            Featured Product
          </label>
        </div>
        <button className={`${btnPrimary} mt-4 w-full`}>Create Product</button>
      </form>

      {/* ── Search ── */}
      <div className="mt-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className={`${inputCls} w-full`}
        />
      </div>

      {/* ── Product List ── */}
      <div className="mt-4 space-y-3">
        {filteredProducts.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">No products found.</div>
        )}
        {filteredProducts.map((p) => (
          <div key={p.id} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {/* Product Row */}
            <div className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {p.images?.[0]?.url && (
                  <img
                    src={p.images[0].url.startsWith('/') ? `${API_BASE}${p.images[0].url}` : p.images[0].url}
                    alt={p.name}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-medium truncate">{p.name}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {formatPrice(p.price)} · Stock: {p.stock} · {p.category?.name}
                    {p.isFeatured && <span className="ml-2 text-amber-500">★ Featured</span>}
                    {!p.isActive && <span className="ml-2 text-red-500">● Inactive</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button type="button" onClick={() => setExpanded(expanded === p.id ? null : p.id)} className={btnSecondary}>
                  {expanded === p.id ? 'Close' : 'Manage'}
                </button>
                <button type="button" onClick={() => startEdit(p)} className={btnSecondary}>Edit</button>
                <button type="button" onClick={() => handleDelete(p)} className={`${btnSecondary} text-red-600 dark:text-red-400`}>Delete</button>
              </div>
            </div>

            {/* Expanded Panel: Images & Variants */}
            {expanded === p.id && expandedProduct && (
              <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* ── Images Section ── */}
                  <div>
                    <div className="font-medium text-sm mb-3">Images ({expandedProduct.images?.length || 0})</div>
                    {expandedProduct.images?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {expandedProduct.images.map((img) => (
                          <div key={img.id} className="relative group">
                            <img
                              src={img.url.startsWith('/') ? `${API_BASE}${img.url}` : img.url}
                              alt={img.alt || ''}
                              className="w-20 h-20 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                            />
                            {img.isPrimary && (
                              <span className="absolute top-1 left-1 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[10px] px-1.5 py-0.5 rounded">
                                Primary
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <form onSubmit={handleUploadImage} className="space-y-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                        className={`${inputCls} w-full`}
                      />
                      <div className="flex gap-2">
                        <input
                          value={imageAlt}
                          onChange={(e) => setImageAlt(e.target.value)}
                          placeholder="Alt text"
                          className={`${inputCls} flex-1`}
                        />
                        <label className="flex items-center gap-1.5 text-sm whitespace-nowrap">
                          <input type="checkbox" checked={imagePrimary} onChange={(e) => setImagePrimary(e.target.checked)} />
                          Primary
                        </label>
                      </div>
                      <button disabled={uploading || !imageFile} className={`${btnPrimary} w-full disabled:opacity-50`}>
                        {uploading ? 'Uploading...' : 'Upload Image'}
                      </button>
                    </form>
                  </div>

                  {/* ── Variants Section ── */}
                  <div>
                    <div className="font-medium text-sm mb-3">Variants ({expandedProduct.variants?.length || 0})</div>
                    {expandedProduct.variants?.length > 0 && (
                      <div className="space-y-2 mb-3">
                        {expandedProduct.variants.map((v) => (
                          <div key={v.id} className="text-sm flex items-center justify-between border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                            <div>
                              {v.size && <span className="font-medium">Size: {v.size}</span>}
                              {v.size && v.color && <span className="mx-1">·</span>}
                              {v.color && <span className="font-medium">Color: {v.color}</span>}
                              {v.sku && <span className="text-slate-400 ml-2">SKU: {v.sku}</span>}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400">
                              {v.price ? formatPrice(v.price) : '—'} · Stock: {v.stock}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <form onSubmit={handleAddVariant} className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input value={variantForm.size} onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })} placeholder="Size (e.g. M, L, XL)" className={inputCls} />
                        <input value={variantForm.color} onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })} placeholder="Color (e.g. Red)" className={inputCls} />
                        <input value={variantForm.sku} onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })} placeholder="SKU (optional)" className={inputCls} />
                        <input type="number" step="0.01" value={variantForm.price} onChange={(e) => setVariantForm({ ...variantForm, price: e.target.value })} placeholder="Price (optional)" className={inputCls} />
                        <input type="number" min="0" value={variantForm.stock} onChange={(e) => setVariantForm({ ...variantForm, stock: Number(e.target.value) })} placeholder="Stock" className={inputCls} />
                      </div>
                      <button className={`${btnPrimary} w-full`}>Add Variant</button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Edit Modal ── */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={saveEdit} className="bg-white dark:bg-slate-950 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
            <div className="font-semibold text-lg">Edit: {editing.name}</div>
            <div className="mt-4 space-y-3">
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} placeholder="Name" className={`${inputCls} w-full`} required />
              <input value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="Description" className={`${inputCls} w-full`} required />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.01" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} placeholder="Price" className={inputCls} required />
                <input type="number" step="0.01" value={editForm.compareAtPrice} onChange={(e) => setEditForm({ ...editForm, compareAtPrice: e.target.value })} placeholder="Compare At Price" className={inputCls} />
                <input type="number" value={editForm.stock} onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })} placeholder="Stock" className={inputCls} />
                <input value={editForm.sku} onChange={(e) => setEditForm({ ...editForm, sku: e.target.value })} placeholder="SKU" className={inputCls} />
                <select value={editForm.categoryId} onChange={(e) => setEditForm({ ...editForm, categoryId: e.target.value })} className={inputCls}>
                  <option value="">Select Category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editForm.isFeatured} onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })} />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} />
                  Active
                </label>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button className={btnPrimary}>Save Changes</button>
              <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
