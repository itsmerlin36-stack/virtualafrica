import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, SmsMessage } from '../../lib/supabase';
import { MessageSquare, Search, RefreshCw, CheckCheck, Phone, Clock, Filter } from 'lucide-react';

export default function SMS() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [selected, setSelected] = useState<SmsMessage | null>(null);

  async function loadMessages() {
    setLoading(true);
    const { data } = await supabase
      .from('sms_messages')
      .select('*, virtual_numbers(number, countries(name, flag_emoji))')
      .eq('owner_id', profile?.id)
      .order('received_at', { ascending: false });
    if (data) setMessages(data as SmsMessage[]);
    setLoading(false);
  }

  useEffect(() => {
    if (profile?.id) loadMessages();
  }, [profile?.id]);

  useEffect(() => {
    if (!profile?.id) return;
    const channel = supabase
      .channel('sms-realtime')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'sms_messages',
        filter: `owner_id=eq.${profile.id}`,
      }, payload => {
        setMessages(prev => [payload.new as SmsMessage, ...prev]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile?.id]);

  async function markRead(msg: SmsMessage) {
    if (msg.is_read) return;
    await supabase.from('sms_messages').update({ is_read: true }).eq('id', msg.id);
    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, is_read: true } : m));
    if (selected?.id === msg.id) setSelected({ ...msg, is_read: true });
  }

  async function markAllRead() {
    await supabase.from('sms_messages').update({ is_read: true }).eq('owner_id', profile?.id).eq('is_read', false);
    setMessages(prev => prev.map(m => ({ ...m, is_read: true })));
    if (selected) setSelected({ ...selected, is_read: true });
  }

  const filtered = messages.filter(m => {
    if (filter === 'unread' && m.is_read) return false;
    if (search && !m.body.toLowerCase().includes(search.toLowerCase()) && !m.sender.includes(search)) return false;
    return true;
  });

  const unreadCount = messages.filter(m => !m.is_read).length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-400" /> SMS Inbox
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-slate-400 text-sm mt-1">View all incoming SMS messages for your numbers</p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
          <button onClick={loadMessages} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search messages..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors text-sm"
          />
        </div>
        <div className="flex bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
          {(['all', 'unread'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
                filter === f ? 'bg-green-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 h-[calc(100vh-280px)] min-h-[400px]">
        {/* Message list */}
        <div className="w-full lg:w-2/5 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          {loading ? (
            <div className="p-4 space-y-3">
              {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <MessageSquare className="w-10 h-10 text-slate-700 mb-3" />
              <p className="text-slate-400 text-sm">
                {filter === 'unread' ? 'No unread messages' : 'No messages found'}
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-slate-800">
              {filtered.map(msg => {
                const vn = (msg.virtual_numbers as any);
                return (
                  <button
                    key={msg.id}
                    onClick={() => { setSelected(msg); markRead(msg); }}
                    className={`w-full text-left p-4 hover:bg-slate-800/70 transition-colors ${
                      selected?.id === msg.id ? 'bg-slate-800' : ''
                    } ${!msg.is_read ? 'border-l-2 border-l-blue-400' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className={`text-sm font-medium truncate ${msg.is_read ? 'text-slate-300' : 'text-white'}`}>
                        {msg.sender}
                      </p>
                      <span className="text-slate-500 text-xs flex-shrink-0">
                        {new Date(msg.received_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs line-clamp-2">{msg.body}</p>
                    {vn && (
                      <p className="text-slate-600 text-xs mt-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {vn.number}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="hidden lg:flex flex-1 bg-slate-900 border border-slate-800 rounded-xl flex-col overflow-hidden">
          {selected ? (
            <>
              <div className="p-4 border-b border-slate-800">
                <p className="text-white font-semibold">{selected.sender}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-slate-400 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(selected.received_at).toLocaleString()}
                  </span>
                  {(selected.virtual_numbers as any) && (
                    <span className="text-slate-400 text-xs flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {(selected.virtual_numbers as any).number}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-lg">
                  <div className="inline-block bg-slate-800 text-slate-200 text-sm p-4 rounded-xl rounded-tl-none leading-relaxed">
                    {selected.body}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-3" />
              <p className="text-slate-400">Select a message to read</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
