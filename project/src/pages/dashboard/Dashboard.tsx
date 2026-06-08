import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, VirtualNumber, Transaction, SmsMessage } from '../../lib/supabase';
import {
  Phone, MessageSquare, Wallet, TrendingUp, ArrowRight,
  ShoppingCart, Activity, Clock, CheckCircle
} from 'lucide-react';

export default function Dashboard() {
  const { profile } = useAuth();
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [recentSms, setRecentSms] = useState<SmsMessage[]>([]);
  const [recentTx, setRecentTx] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [numRes, smsRes, txRes] = await Promise.all([
        supabase.from('virtual_numbers').select('*, countries(*)').eq('owner_id', profile?.id).eq('status', 'rented').limit(5),
        supabase.from('sms_messages').select('*, virtual_numbers(number)').eq('owner_id', profile?.id).order('received_at', { ascending: false }).limit(5),
        supabase.from('transactions').select('*').eq('user_id', profile?.id).order('created_at', { ascending: false }).limit(5),
      ]);
      if (numRes.data) setNumbers(numRes.data as VirtualNumber[]);
      if (smsRes.data) setRecentSms(smsRes.data as SmsMessage[]);
      if (txRes.data) setRecentTx(txRes.data as Transaction[]);
      setLoading(false);
    }
    if (profile?.id) loadData();
  }, [profile?.id]);

  const unreadCount = recentSms.filter(s => !s.is_read).length;

  const stats = [
    { label: 'Active Numbers', value: numbers.length, icon: Phone, color: 'text-green-400', bg: 'bg-green-400/10', link: '/dashboard/numbers' },
    { label: 'New Messages', value: unreadCount, icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-400/10', link: '/dashboard/sms' },
    { label: 'Wallet Balance', value: `$${(profile?.wallet_balance ?? 0).toFixed(2)}`, icon: Wallet, color: 'text-amber-400', bg: 'bg-amber-400/10', link: '/dashboard/wallet' },
    { label: 'Total Numbers Ever', value: recentTx.filter(t => t.category === 'number_purchase').length, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-400/10', link: '/dashboard/buy-number' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">Here's what's happening with your account today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(stat => (
          <Link key={stat.label} to={stat.link} className="p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all group">
            <div className={`w-9 h-9 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-slate-400 text-xs mt-1 group-hover:text-slate-300 transition-colors">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Low balance alert */}
      {(profile?.wallet_balance ?? 0) < 10 && (
        <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Wallet className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-amber-400 font-medium text-sm">Low Wallet Balance</p>
              <p className="text-slate-400 text-xs">Add funds to keep your numbers active.</p>
            </div>
          </div>
          <Link to="/dashboard/wallet" className="flex-shrink-0 px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-400 transition-colors">
            Add Funds
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Numbers */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <Phone className="w-4 h-4 text-green-400" /> Active Numbers
            </h2>
            <Link to="/dashboard/numbers" className="text-green-400 text-xs hover:text-green-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : numbers.length === 0 ? (
            <div className="text-center py-8">
              <Phone className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm mb-3">No active numbers</p>
              <Link to="/dashboard/buy-number" className="inline-flex items-center gap-1.5 text-sm text-green-400 hover:text-green-300">
                <ShoppingCart className="w-4 h-4" /> Buy your first number
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {numbers.map(num => (
                <div key={num.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div>
                    <p className="text-white text-sm font-mono font-medium">{num.number}</p>
                    <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5">
                      <span>{(num.countries as any)?.flag_emoji}</span>
                      {(num.countries as any)?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-xs text-green-400">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full" /> Active
                    </span>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {num.expires_at ? `Expires ${new Date(num.expires_at).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent SMS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" /> Recent SMS
            </h2>
            <Link to="/dashboard/sms" className="text-green-400 text-xs hover:text-green-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : recentSms.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No messages yet</p>
              <p className="text-slate-600 text-xs mt-1">SMS will appear here when received</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentSms.map(msg => (
                <div key={msg.id} className={`p-3 rounded-lg border transition-all ${msg.is_read ? 'bg-slate-800/30 border-slate-800/50' : 'bg-blue-500/5 border-blue-500/20'}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-slate-300 text-xs font-medium">{msg.sender}</p>
                    <span className="text-slate-500 text-xs flex items-center gap-1 flex-shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(msg.received_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-2">{msg.body}</p>
                  {!msg.is_read && <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5" />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" /> Recent Transactions
            </h2>
            <Link to="/dashboard/wallet" className="text-green-400 text-xs hover:text-green-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : recentTx.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTx.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-green-500/15' : 'bg-red-500/15'}`}>
                      {tx.type === 'credit'
                        ? <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                        : <ShoppingCart className="w-3.5 h-3.5 text-red-400" />
                      }
                    </div>
                    <div>
                      <p className="text-white text-sm">{tx.description || tx.category}</p>
                      <p className="text-slate-500 text-xs">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold text-sm ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </p>
                    <span className={`text-xs ${tx.status === 'completed' ? 'text-green-400' : 'text-amber-400'}`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
