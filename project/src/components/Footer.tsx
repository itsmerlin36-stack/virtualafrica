import { Link } from 'react-router-dom';
import { Phone, Mail, Twitter, Linkedin, Github, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg">
                Virtual<span className="text-green-400">Africa</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Africa's premier virtual phone number provider. Connecting businesses and developers across the continent.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="text-slate-500 hover:text-green-400 transition-colors"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="text-slate-500 hover:text-green-400 transition-colors"><Linkedin className="w-4 h-4" /></a>
              <a href="#" className="text-slate-500 hover:text-green-400 transition-colors"><Github className="w-4 h-4" /></a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Product</h4>
            <ul className="space-y-2">
              {[
                { to: '/countries', label: 'Countries' },
                { to: '/pricing', label: 'Pricing' },
                { to: '/dashboard/buy-number', label: 'Buy Numbers' },
                { to: '/dashboard/sms', label: 'SMS Inbox' },
                { to: '/dashboard/api', label: 'API Access' },
              ].map(item => (
                <li key={item.to}>
                  <Link to={item.to} className="text-slate-400 hover:text-green-400 text-sm transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2">
              {[
                { to: '/about', label: 'About Us' },
                { to: '/support', label: 'Support' },
                { to: '/pricing', label: 'Pricing' },
              ].map(item => (
                <li key={item.to}>
                  <Link to={item.to} className="text-slate-400 hover:text-green-400 text-sm transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-slate-400 text-sm">
                <Mail className="w-4 h-4 text-green-400 flex-shrink-0" />
                support@virtualafrica.io
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-sm">
                <Globe className="w-4 h-4 text-green-400 flex-shrink-0" />
                virtualafrica.io
              </li>
            </ul>
            <div className="mt-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-green-400 text-xs font-medium">24/7 Support Available</p>
              <p className="text-slate-400 text-xs mt-1">Average response time: 2 hours</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} VirtualAfrica. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-slate-500 hover:text-slate-300 text-sm transition-colors">Privacy Policy</a>
            <a href="#" className="text-slate-500 hover:text-slate-300 text-sm transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
