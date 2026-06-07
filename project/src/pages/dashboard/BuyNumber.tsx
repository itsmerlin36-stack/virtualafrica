import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, VirtualNumber, Country } from '../../lib/supabase';
import { ShoppingCart, Search, Filter, CheckCircle, AlertCircle, Phone } from 'lucide-react';

export default function BuyNumber() {
  const { profile, refreshProfile } = useAuth();
  const [countries, setCountries] = useState<Country[]>([]);
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    supabase.from('countries').select('*').eq('is_available', true).order('name').then(({ data }) => {
      if (data) setCountries(data as Country[]);
    });
  }, []);

  useEffect(() => {
    let query = supabase.from('virtual_numbers').select('*, countries(*)').eq('status', 'available');
    if (selectedCountry) query = query.eq('country_id', selectedCountry);
    setLoading(true);
    query.limit(20).then(({ data }) => {
      if (data) setNumbers(data as VirtualNumber[]);
      setLoading(false);
    });
  }, [selectedCountry]);

  const filtered = numbers.filter(n => n.number.includes(search));

  async function handlePurchase(number: VirtualNumber) {
    if ((profile?.wallet_balance ?? 0) < number.monthly_price) {
      setMessage({ type: 'error', text: 'Insufficient wallet balance. Please top up first.' });
      return;
    }
    setPurchasing(number.id);
    setMessage(null);

    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1);

    const { error: numError } = await supabase.from('virtual_numbers').update({
      status: 'rented',
      owner_id: profile?.id,
      expires_at: expiresAt.toISOString(),
    }).eq('id', number.id).eq('status', 'available');

    if (numError) {
      setMessage({ type: 'error', text: 'Failed to purchase number. It may have been taken.' });
      setPurchasing(null);
      return;
    }

    await Promise.all([
      supabase.from('profiles').update({ wallet_balance: (profile?.wallet_balance ?? 0) - number.monthly_price }).eq('id', profile?.id),
      supabase.from('transactions').insert({
        user_id: profile?.id,
        type: 'debit',
        category: 'number_purchase',
        amount: number.monthly_price,
        description: `Virtual number ${number.number}`,
        status: 'completed',
      }),
      supabase.from('subscriptions').insert({
        user_id: profile?.id,
        virtual_number_id: number.id,
        plan: 'monthly',
        status: 'active',
        expires_at: expiresAt.toISOString(),
      }),
    ]);

    await refreshProfile();
    setMessage({ type: 'success', text: `Successfully purchased ${number.number}!` });
    setNumbers(prev => prev.filter(n => n.id !== number.id));
    setPurchasing(null);
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-green-400" /> Buy Virtual Number
        </h1>
        <p className="text-slate-400 text-sm mt-1">Choose a country and select an available number</p>
      </div>

      {message && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-6 ${
          message.type === 'success'
            ? 'bg-green-500/10 border border-green-500/20 text-green-400'
            : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {message.text}
        </div>
      )}

      {/* Wallet balance */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl mb-6 flex items-center justify-between">
        <span className="text-slate-400 text-sm">Available Balance</span>
        <span className="text-green-400 font-bold text-lg">${(profile?.wallet_balance ?? 0).toFixed(2)}</span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search numbers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select
            value={selectedCountry ?? ''}
            onChange={e => setSelectedCountry(e.target.value ? Number(e.target.value) : null)}
            className="pl-10 pr-8 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors text-sm appearance-none cursor-pointer min-w-[180px]"
          >
            <option value="">All Countries</option>
            {countries.map(c => (
              <option key={c.id} value={c.id}>{c.flag_emoji} {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Numbers grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-32 bg-slate-900 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <Phone className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400">No numbers available for the selected filters</p>
          <p className="text-slate-600 text-sm mt-1">Try a different country or check back later</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(number => {
            const country = number.countries as Country | undefined;
            const canAfford = (profile?.wallet_balance ?? 0) >= number.monthly_price;
            return (
              <div
                key={number.id}
                className="p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{country?.flag_emoji}</span>
                  <div>
                    <p className="text-white font-medium text-sm">{country?.name}</p>
                    <p className="text-slate-500 text-xs">{country?.dial_code}</p>
                  </div>
                </div>
                <p className="text-white font-mono text-lg font-semibold mb-3">{number.number}</p>
                <div className="flex items-center justify-between">
                  <span className="text-green-400 font-semibold">${number.monthly_price.toFixed(2)}/mo</span>
                  <button
                    onClick={() => handlePurchase(number)}
                    disabled={!!purchasing || !canAfford}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      canAfford
                        ? 'bg-green-500 text-white hover:bg-green-400'
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    } disabled:opacity-60`}
                  >
                    {purchasing === number.id ? (
                      <span className="flex items-center gap-1.5">
                        <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                        Buying...
                      </span>
                    ) : canAfford ? 'Buy Now' : 'Low Balance'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
