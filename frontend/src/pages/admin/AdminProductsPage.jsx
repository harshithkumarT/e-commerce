import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  fetchAdminProducts
} from '../../redux/slices/adminSlice.js';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const products = useSelector((s) => s.admin.products);
  const categories = useSelector((s) => s.categories.items);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: 1,
    compareAtPrice: null,
    stock: 0,
    categoryId: ''
  });

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ price: '', stock: '', isFeatured: false, isActive: true });

  useEffect(() => {
    dispatch(fetchAdminProducts({ page: 1, limit: 20 }));
  }, [dispatch]);

  async function create(e) {
    e.preventDefault();
    if (!form.categoryId) {
      toast.error('Select a category');
      return;
    }
    const action = await dispatch(adminCreateProduct(form));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Product created');
      setForm({ ...form, name: '', description: '' });
    }
  }

  async function startEdit(p) {
    setEditing(p);
    setEditForm({
      price: Number(p.price),
      stock: Number(p.stock),
      isFeatured: Boolean(p.isFeatured),
      isActive: Boolean(p.isActive)
    });
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    const action = await dispatch(
      adminUpdateProduct({
        id: editing.id,
        price: Number(editForm.price),
        stock: Number(editForm.stock),
        isFeatured: Boolean(editForm.isFeatured),
        isActive: Boolean(editForm.isActive)
      })
    );
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Product updated');
      setEditing(null);
      dispatch(fetchAdminProducts({ page: 1, limit: 20 }));
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Products</h1>

      <form onSubmit={create} className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="Price" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="md:col-span-2 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} placeholder="Stock" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button className="md:col-span-2 px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Create</button>
      </form>

      <div className="mt-6 space-y-3">
        {(products?.items || []).map((p) => (
          <div key={p.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Stock: {p.stock} • {p.category?.name}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(p)}
                className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => dispatch(adminDeleteProduct(p.id))}
                className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <form onSubmit={saveEdit} className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-semibold">Edit: {editing.name}</div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="number"
              value={editForm.price}
              onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
              placeholder="Price"
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
            />
            <input
              type="number"
              value={editForm.stock}
              onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
              placeholder="Stock"
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editForm.isFeatured}
                onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editForm.isActive}
                onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
              />
              Active
            </label>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Save</button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-800 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
