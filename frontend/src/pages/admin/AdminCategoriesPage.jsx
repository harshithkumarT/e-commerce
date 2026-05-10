import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../../redux/slices/categoriesSlice.js';
import { api } from '../../services/api.js';

export default function AdminCategoriesPage() {
  const dispatch = useDispatch();
  const categories = useSelector((s) => s.categories.items);
  const [name, setName] = useState('');

  async function create(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/categories', { name: name.trim(), parentId: null });
    setName('');
    toast.success('Category created');
    dispatch(fetchCategories());
  }

  async function remove(id) {
    await api.delete(`/categories/${id}`);
    toast.success('Category deleted');
    dispatch(fetchCategories());
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Categories</h1>
      <form onSubmit={create} className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" className="flex-1 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <button className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Create</button>
      </form>

      <div className="mt-6 space-y-2">
        {categories.map((c) => (
          <div key={c.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{c.slug}</div>
            </div>
            <button
              type="button"
              onClick={() => remove(c.id)}
              className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
