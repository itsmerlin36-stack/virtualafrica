import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, SupportTicket } from '../../lib/supabase';
import { LifeBuoy, Plus, Clock, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-slate-400 bg-slate-400/10',
  medium: 'text-blue-400 bg-blue-400/10',
  high: 'text-amber-400 bg-amber-400/10',
  urgent: 'text-red-400 bg-red-400/10',
};

const STATUS_COLORS: Record<string, string> = {
  open: 'text-blue-400 bg-blue-400/10',
  in_progress: 'text-amber-400 bg-amber-400/10',
  resolved: 'text-green-400 bg-green-400/10',
  closed: 'text-slate-400 bg-slate-400/10',
};

export default function Support() {
  const { profile } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!profile?.id) return;
    supabase.from('support_tickets').select('*').eq('user_id', profile.id).order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setTickets(data as SupportTicket[]);
        setLoading(false);
      });
  }, [profile?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    const { data, error } = await supabase.from('support_tickets').insert({
      user_id: profile?.id,
      subject: subject.trim(),
      message: message.trim(),
      priority,
      status: 'open',
    }).select().single();

    if (!error && data) {
      setTickets(prev => [data as SupportTicket, ...prev]);
      setSubject('');
      setMessage('');
      setPriority('medium');
      setShowForm(false);
      setAlert({ type: 'success', text: 'Support ticket submitted successfully. We\'ll get back to you within 24 hours.' });
    } else {
      setAlert({ type: 'error', text: 'Failed to submit ticket. Please try again.' });
    }
    setSubmitting(false);
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <LifeBuoy className="w-6 h-6 text-green-400" /> Support
          </h1>
          <p className="text-slate-400 text-sm mt-1">Get help from our support team</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-400 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Ticket
        </button>
      </div>

      {alert && (
        <div className={`flex items-start gap-2 p-3 rounded-xl text-sm mb-6 ${
          alert.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          {alert.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
          {alert.text}
        </div>
      )}

      {/* New ticket form */}
      {showForm && (
        <div className="mb-6 p-6 bg-slate-900 border border-slate-800 rounded-xl">
          <h2 className="text-white font-semibold mb-4">Submit a Support Ticket</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
                placeholder="Briefly describe your issue"
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Message</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                required
                rows={5}
                placeholder="Describe your issue in detail..."
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors text-sm resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-green-500 text-white text-sm font-medium rounded-xl hover:bg-green-400 disabled:opacity-60 transition-colors">
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-slate-700 text-slate-400 text-sm font-medium rounded-xl hover:border-slate-500 hover:text-white transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contact options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: MessageSquare, title: 'Live Chat', desc: 'Chat with us', hours: 'Mon-Fri, 9am-6pm WAT', color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { icon: LifeBuoy, title: 'Email Support', desc: 'support@virtualafrica.io', hours: 'Response within 24h', color: 'text-green-400', bg: 'bg-green-400/10' },
          { icon: Clock, title: 'Response Time', desc: 'Average: 2 hours', hours: 'Priority: 30 minutes', color: 'text-amber-400', bg: 'bg-amber-400/10' },
        ].map(item => (
          <div key={item.title} className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <div className={`w-9 h-9 ${item.bg} rounded-lg flex items-center justify-center mb-3`}>
              <item.icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <p className="text-white font-medium text-sm">{item.title}</p>
            <p className="text-slate-400 text-xs mt-0.5">{item.desc}</p>
            <p className="text-slate-600 text-xs mt-0.5">{item.hours}</p>
          </div>
        ))}
      </div>

      {/* Tickets list */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-white font-semibold">Your Tickets</h2>
        </div>
        {loading ? (
          <div className="p-4 space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-800 rounded-lg animate-pulse" />)}
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-12 px-4">
            <LifeBuoy className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No tickets yet</p>
            <p className="text-slate-600 text-xs mt-1">Submit a ticket if you need help</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {tickets.map(ticket => (
              <div key={ticket.id} className="p-4 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-white font-medium text-sm">{ticket.subject}</p>
                    <p className="text-slate-400 text-xs mt-1 line-clamp-2">{ticket.message}</p>
                    <p className="text-slate-600 text-xs mt-1.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium capitalize ${PRIORITY_COLORS[ticket.priority]}`}>
                      {ticket.priority}
                    </span>
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium capitalize ${STATUS_COLORS[ticket.status]}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
