import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, Country } from '../lib/supabase';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Globe, Search, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

export default function Countries() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.from('countries').select('*').order('name').then(({ data }) => {
      if (data) setCountries(data as Country[]);
      setLoading(false);
    });
  }, []);

  const filtered = countries.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.dial_code.includes(search)
  );

  const available = filtered.filter(c => c.is_available);
  const unavailable = filtered.filter(c => !c.is_available);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        {/* Hero */}
        <section className="py-16 text-center bg-gradient-to-b from-green-950/20 to-slate-950">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm mb-6">
              <Globe className="w-3.5 h-3.5" />
              <span>24+ African Countries</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">Available Countries</h1>
            <p className="text-slate-400 mb-8">
              Virtual phone numbers available across Africa. New countries added regularly.
            </p>
            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search countries..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
          </div>
        </section>

        {/* Countries Grid */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {available.length > 0 && (
                  <div className="mb-10">
                    <h2 className="text-white font-semibold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Available ({available.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {available.map(country => (
                        <div
                          key={country.id}
                          className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-green-500/40 hover:bg-green-500/5 transition-all group"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-3xl">{country.flag_emoji}</span>
                            <div>
                              <p className="text-white font-medium text-sm group-hover:text-green-400 transition-colors">{country.name}</p>
                              <p className="text-slate-500 text-xs">{country.dial_code} · {country.code}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-green-400 font-semibold text-sm">${country.monthly_price.toFixed(2)}/mo</span>
                            <Link
                              to="/register"
                              className="flex items-center gap-1 text-xs text-slate-400 hover:text-green-400 transition-colors"
                            >
                              Get number <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {unavailable.length > 0 && (
                  <div>
                    <h2 className="text-slate-500 font-semibold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Coming Soon ({unavailable.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {unavailable.map(country => (
                        <div
                          key={country.id}
                          className="p-4 bg-slate-900/50 border border-slate-800/50 rounded-xl opacity-60"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-3xl grayscale">{country.flag_emoji}</span>
                            <div>
                              <p className="text-slate-400 font-medium text-sm">{country.name}</p>
                              <p className="text-slate-600 text-xs">{country.dial_code} · {country.code}</p>
                            </div>
                          </div>
                          <span className="inline-block px-2 py-0.5 bg-slate-800 text-slate-500 text-xs rounded">Coming soon</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {filtered.length === 0 && (
                  <div className="text-center py-16">
                    <Globe className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-500">No countries found for "{search}"</p>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
