import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, ApiKey } from '../../lib/supabase';
import { Code2, Plus, Copy, Trash2, Eye, EyeOff, CheckCircle, AlertCircle, Terminal } from 'lucide-react';

function generateKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = 'va_live_';
  for (let i = 0; i < 32; i++) key += chars[Math.floor(Math.random() * chars.length)];
  return key;
}

const CODE_EXAMPLES = {
  curl: `curl -X GET "https://api.virtualafrica.io/v1/numbers" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`,
  js: `const response = await fetch('https://api.virtualafrica.io/v1/numbers', {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});
const { numbers } = await response.json();`,
  python: `import requests

response = requests.get(
    'https://api.virtualafrica.io/v1/numbers',
    headers={'Authorization': 'Bearer YOUR_API_KEY'}
)
data = response.json()`,
};

export default function APIPage() {
  const { profile } = useAuth();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [showNewKey, setShowNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'curl' | 'js' | 'python'>('curl');
  const [showForm, setShowForm] = useState(false);

  async function loadKeys() {
    const { data } = await supabase.from('api_keys').select('*').eq('user_id', profile?.id).order('created_at', { ascending: false });
    if (data) setApiKeys(data as ApiKey[]);
    setLoading(false);
  }

  useEffect(() => {
    if (profile?.id) loadKeys();
  }, [profile?.id]);

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreating(true);
    const rawKey = generateKey();
    const prefix = rawKey.substring(0, 12);

    const { error } = await supabase.from('api_keys').insert({
      user_id: profile?.id,
      name: newKeyName.trim(),
      key_hash: rawKey,
      key_prefix: prefix,
      is_active: true,
    });

    if (!error) {
      setShowNewKey(rawKey);
      setNewKeyName('');
      setShowForm(false);
      loadKeys();
      setMessage({ type: 'success', text: 'API key created. Save it now — it will not be shown again.' });
    } else {
      setMessage({ type: 'error', text: 'Failed to create API key.' });
    }
    setCreating(false);
  }

  async function deleteKey(id: string) {
    if (!confirm('Delete this API key? This action cannot be undone.')) return;
    await supabase.from('api_keys').delete().eq('id', id);
    setApiKeys(prev => prev.filter(k => k.id !== id));
  }

  async function toggleKey(key: ApiKey) {
    await supabase.from('api_keys').update({ is_active: !key.is_active }).eq('id', key.id);
    setApiKeys(prev => prev.map(k => k.id === key.id ? { ...k, is_active: !k.is_active } : k));
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Code2 className="w-6 h-6 text-purple-400" /> API Access
        </h1>
        <p className="text-slate-400 text-sm mt-1">Manage API keys and integrate VirtualAfrica into your apps</p>
      </div>

      {message && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-6 ${
          message.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {message.text}
        </div>
      )}

      {showNewKey && (
        <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
          <p className="text-amber-400 font-medium text-sm mb-2">Your new API key (save it now!):</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 font-mono text-sm text-white bg-slate-800 px-3 py-2 rounded-lg break-all">{showNewKey}</code>
            <button onClick={() => copyToClipboard(showNewKey, 'new')} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg flex-shrink-0">
              {copied === 'new' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <button onClick={() => setShowNewKey(null)} className="text-slate-500 text-xs mt-2 hover:text-slate-400">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Keys */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">API Keys</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-400 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New Key
            </button>
          </div>

          {showForm && (
            <form onSubmit={createKey} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Key name (e.g. Production)"
                value={newKeyName}
                onChange={e => setNewKeyName(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500 text-sm"
              />
              <button type="submit" disabled={creating} className="px-3 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-400 disabled:opacity-60">
                {creating ? '...' : 'Create'}
              </button>
            </form>
          )}

          {loading ? (
            <div className="space-y-3">
              {[1,2].map(i => <div key={i} className="h-14 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="text-center py-8">
              <Code2 className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No API keys yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {apiKeys.map(key => (
                <div key={key.id} className="p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-white text-sm font-medium">{key.name}</p>
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggleKey(key)} className={`px-2 py-0.5 text-xs rounded ${key.is_active ? 'bg-green-500/15 text-green-400' : 'bg-slate-700 text-slate-500'}`}>
                        {key.is_active ? 'Active' : 'Inactive'}
                      </button>
                      <button onClick={() => deleteKey(key.id)} className="p-1 text-slate-500 hover:text-red-400 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-slate-400 text-xs font-mono">{key.key_prefix}••••••••••••••••••••</code>
                    <button onClick={() => copyToClipboard(key.key_prefix, key.id)} className="text-slate-500 hover:text-slate-300">
                      {copied === key.id ? <CheckCircle className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <p className="text-slate-600 text-xs mt-1">Created {new Date(key.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Code examples */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-purple-400" /> Quick Start
          </h2>
          <div className="flex gap-1 mb-3 bg-slate-800 rounded-lg p-1">
            {(Object.keys(CODE_EXAMPLES) as Array<keyof typeof CODE_EXAMPLES>).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-1.5 text-xs font-medium rounded capitalize transition-colors ${
                  activeTab === tab ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'js' ? 'JavaScript' : tab === 'python' ? 'Python' : 'cURL'}
              </button>
            ))}
          </div>
          <div className="relative">
            <pre className="bg-slate-800 text-slate-300 text-xs font-mono p-4 rounded-lg overflow-x-auto leading-relaxed">
              {CODE_EXAMPLES[activeTab]}
            </pre>
            <button
              onClick={() => copyToClipboard(CODE_EXAMPLES[activeTab], 'code')}
              className="absolute top-2 right-2 p-1.5 text-slate-500 hover:text-white bg-slate-700 rounded"
            >
              {copied === 'code' ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {[
              { method: 'GET', endpoint: '/v1/numbers', desc: 'List your numbers' },
              { method: 'GET', endpoint: '/v1/sms', desc: 'Get SMS messages' },
              { method: 'POST', endpoint: '/v1/numbers/buy', desc: 'Purchase a number' },
              { method: 'GET', endpoint: '/v1/wallet', desc: 'Check balance' },
            ].map(ep => (
              <div key={ep.endpoint} className="flex items-center gap-2 text-xs">
                <span className={`px-1.5 py-0.5 rounded font-mono font-bold ${ep.method === 'GET' ? 'bg-green-500/15 text-green-400' : 'bg-blue-500/15 text-blue-400'}`}>
                  {ep.method}
                </span>
                <code className="text-slate-400 font-mono">{ep.endpoint}</code>
                <span className="text-slate-600">— {ep.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
