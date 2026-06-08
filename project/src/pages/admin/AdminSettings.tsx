import { useState } from 'react';
import { Settings, Globe, Bell, Shield, Save, CheckCircle } from 'lucide-react';

export default function AdminSettings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    siteName: 'VirtualAfrica',
    supportEmail: 'support@virtualafrica.io',
    minDeposit: '5',
    maxNumbers: '10',
    trialDays: '7',
    maintenanceMode: false,
    emailNotifications: true,
    smsNotifications: false,
    autoRenew: true,
  });

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-amber-400" /> Platform Settings
        </h1>
        <p className="text-slate-400 text-sm mt-1">Configure global platform settings</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm mb-6">
          <CheckCircle className="w-4 h-4" /> Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-400" /> General Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Site Name', key: 'siteName', type: 'text', placeholder: 'VirtualAfrica' },
              { label: 'Support Email', key: 'supportEmail', type: 'email', placeholder: 'support@example.com' },
              { label: 'Minimum Deposit ($)', key: 'minDeposit', type: 'number', placeholder: '5' },
              { label: 'Max Numbers Per User', key: 'maxNumbers', type: 'number', placeholder: '10' },
              { label: 'Trial Period (days)', key: 'trialDays', type: 'number', placeholder: '7' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  value={(settings as any)[field.key]}
                  onChange={e => setSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-400" /> Notifications
          </h2>
          <div className="space-y-3">
            {[
              { key: 'emailNotifications', label: 'Email Notifications', desc: 'Send email alerts for new signups, payments, and support tickets' },
              { key: 'smsNotifications', label: 'SMS Alerts', desc: 'Send SMS to admin for critical platform events' },
              { key: 'autoRenew', label: 'Auto-renew Subscriptions', desc: 'Automatically renew number subscriptions when they expire' },
            ].map(toggle => (
              <div key={toggle.key} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-white text-sm font-medium">{toggle.label}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{toggle.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings(prev => ({ ...prev, [toggle.key]: !(prev as any)[toggle.key] }))}
                  className={`w-11 h-6 rounded-full transition-colors relative ${(settings as any)[toggle.key] ? 'bg-amber-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${(settings as any)[toggle.key] ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400" /> Security
          </h2>
          <div className="flex items-center justify-between p-3 bg-red-500/5 border border-red-500/10 rounded-lg">
            <div>
              <p className="text-white text-sm font-medium">Maintenance Mode</p>
              <p className="text-slate-500 text-xs mt-0.5">Block all user access to the platform</p>
            </div>
            <button
              type="button"
              onClick={() => setSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
              className={`w-11 h-6 rounded-full transition-colors relative ${settings.maintenanceMode ? 'bg-red-500' : 'bg-slate-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        <button type="submit" className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-semibold rounded-xl hover:bg-amber-400 transition-colors">
          <Save className="w-4 h-4" /> Save All Settings
        </button>
      </form>
    </div>
  );
}
