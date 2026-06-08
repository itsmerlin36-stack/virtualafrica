import { useEffect, useState } from 'react';
import { supabase, VirtualNumber, Country } from '../../lib/supabase';
import { Phone, Plus, Search, Trash2, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminNumbers() {
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [newNumber, setNewNumber] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newPrice, setNewPrice] = useState('5.00');
  const [creating, setCreating] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function loadData() {
    setLoading(true);
    const [numRes, ctRes] = await Promise.all([
      supabase.from('virtual_numbers').select('*, countries(*)').order('created_at', { ascending: false }).limit(100),
      supabase.from('countries').select('*').order('name'),
    ]);
    if (numRes.data) setNumbers(numRes.data as VirtualNumber[]);
    if (ctRes.data) setCountries(ctRes.data as Country[]);
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newNumber.trim() || !newCountry) return;
    setCreating(true);
    const country = countries.find(c => c.id === Number(newCountry));
    const { error } = await supabase.from('virtual_numbers').insert({
      number: newNumber.trim(),
      country_id: Number(newCountry),
      country_code: country?.code ?? '',
      monthly_price: parseFloat(newPrice),
      status: 'available',
    });
    if (!error) {
      setAlert({ type: 'success', text: `Number ${newNumber} added successfully.` });
      setNewNumber('');
      setNewCountry('');
      setNewPrice('5.00');
      setShowForm(false);
      loadData();
    } else {
      setAlert({ type: 'error', text: error.message });
    }
    setCreating(false);
  }

  async function deleteNumber(id: string, number: string) {
    if (!confirm(`Delete number ${number}? This cannot be undone.`)) return;
    await supabase.from('virtual_numbers').delete().eq('id', id);
    setNumbers(prev => prev.filter(n => n.id !== id));
  }

  const filtered = numbers.filter(n => {
    if (statusFilter !== 'all' && n.status !== statusFilter) return false;
    if (search && !n.number.includes(search)) return false;
    return true;
  });

  const STATUS_COLORS: Record<string, string> = {
    available: 'bg-green-500/10 text-green-400',
    rented: 'bg-blue-500/10 text-blue-400',
    reserved: 'bg-amber-500/10 text-amber-400',
    inactive: 'bg-slate-700 text-slate-500',
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Phone className="w-6 h-6 text-amber-400" /> Virtual Numbers
          </h1>
          <p className="text-slate-400 text-sm mt-1">{numbers.length} total numbers</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-400 transition-colors">
            <Plus className="w-4 h-4" /> Add Number
          </button>
          <button onClick={loadData} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {alert && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-4 ${alert.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
          {alert.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {alert.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 p-5 bg-slate-900 border border-amber-500/20 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone Number</label>
            <input type="text" value={newNumber} onChange={e => setNewNumber(e.target.value)} required placeholder="+2341234567890"
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Country</label>
            <select value={newCountry} onChange={e => setNewCountry(e.target.value)} required
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500">
              <option value="">Select country</option>
              {countries.map(c => <option key={c.id} value={c.id}>{c.flag_emoji} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Monthly Price ($)</label>
            <input type="number" min="1" step="0.01" value={newPrice} onChange={e => setNewPrice(e.target.value)} required
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={creating} className="flex-1 py-2.5 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-400 disabled:opacity-60">
              {creating ? '...' : 'Add'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2.5 border border-slate-700 text-slate-400 text-sm rounded-lg hover:border-slate-500">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search numbers..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500 transition-colors w-64" />
        </div>
        <div className="flex bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
          {['all', 'available', 'rented', 'inactive'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-medium capitalize transition-colors ${statusFilter === s ? 'bg-amber-500 text-white' : 'text-slate-400 hover:text-white'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/30">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Number</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Country</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Price</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Expires</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>)}</tr>
                ))
              ) : filtered.map(num => {
                const country = num.countries as Country | undefined;
                return (
                  <tr key={num.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 text-white font-mono">{num.number}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {country ? `${country.flag_emoji} ${country.name}` : num.country_code}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full capitalize ${STATUS_COLORS[num.status]}`}>
                        {num.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-green-400">${num.monthly_price.toFixed(2)}/mo</td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {num.expires_at ? new Date(num.expires_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {num.status === 'available' && (
                        <button onClick={() => deleteNumber(num.id, num.number)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && <div className="text-center py-8 text-slate-500 text-sm">No numbers found</div>}
      </div>
    </div>
  );
}
