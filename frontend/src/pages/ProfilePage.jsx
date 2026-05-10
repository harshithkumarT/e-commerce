import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api.js';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [addr, setAddr] = useState({ label: 'Home', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India', isDefault: true });

  async function load() {
    const me = await api.get('/users/me');
    setUser(me.data.user);
    setForm({ name: me.data.user.name || '', phone: me.data.user.phone || '' });

    const { data } = await api.get('/users/addresses');
    setAddresses(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    const { data } = await api.patch('/users/me', { name: form.name, phone: form.phone || null });
    setUser(data.user);
    toast.success('Profile updated');
  }

  async function addAddress(e) {
    e.preventDefault();
    const { data } = await api.post('/users/addresses', { ...addr, label: addr.label || null, line2: addr.line2 || null, state: addr.state || null });
    setAddresses([data.item, ...addresses]);
    setAddr({ ...addr, line1: '', line2: '', city: '', state: '', postalCode: '' });
    toast.success('Address added');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-semibold">Account</div>
          <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</div>

          <form onSubmit={saveProfile} className="mt-4 space-y-3">
            <div>
              <div className="text-sm font-medium">Name</div>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <div className="text-sm font-medium">Phone</div>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
              />
            </div>
            <button className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Save</button>
          </form>
        </section>

        <section className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-semibold">Add Address</div>
          <form onSubmit={addAddress} className="mt-4 grid grid-cols-1 gap-3">
            <input value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} placeholder="Label" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
            <input value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} placeholder="Line 1" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
            <input value={addr.line2} onChange={(e) => setAddr({ ...addr, line2: e.target.value })} placeholder="Line 2" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
            <div className="grid grid-cols-2 gap-3">
              <input value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder="City" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
              <input value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} placeholder="State" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input value={addr.postalCode} onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })} placeholder="Postal Code" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
              <input value={addr.country} onChange={(e) => setAddr({ ...addr, country: e.target.value })} placeholder="Country" className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={addr.isDefault} onChange={(e) => setAddr({ ...addr, isDefault: e.target.checked })} />
              Set as default
            </label>
            <button className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Add</button>
          </form>
        </section>
      </div>

      <section className="mt-8">
        <div className="font-semibold">Saved Addresses</div>
        <div className="mt-3 space-y-3">
          {addresses.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400">No addresses yet.</div>
          ) : (
            addresses.map((a) => (
              <div key={a.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="font-medium">{a.label || 'Address'}</div>
                  {a.isDefault && <div className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-900">Default</div>}
                </div>
                <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city} {a.state ? `, ${a.state}` : ''} {a.postalCode}, {a.country}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
