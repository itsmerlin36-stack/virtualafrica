import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase, Country } from '../lib/supabase';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Phone, Shield, Zap, Globe, MessageSquare, Code2,
  ArrowRight, CheckCircle, Star, TrendingUp, Users, Activity
} from 'lucide-react';

const STATS = [
  { label: 'African Countries', value: '24+', icon: Globe },
  { label: 'Active Numbers', value: '10,000+', icon: Phone },
  { label: 'SMS Delivered', value: '5M+', icon: MessageSquare },
  { label: 'Active Users', value: '25,000+', icon: Users },
];

const FEATURES = [
  {
    icon: Phone,
    title: 'Virtual African Numbers',
    description: 'Get local phone numbers from 24+ African countries instantly. Perfect for businesses expanding across the continent.',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
  },
  {
    icon: MessageSquare,
    title: 'Real-time SMS Inbox',
    description: 'Receive SMS messages in real-time through our online dashboard. Never miss a verification code or customer message.',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: Shield,
    title: 'Secure & Reliable',
    description: '99.9% uptime guarantee with enterprise-grade security. Your communications are always protected.',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
  },
  {
    icon: Code2,
    title: 'Developer API',
    description: 'Full-featured REST API with webhooks. Integrate virtual numbers into your app in minutes.',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
  },
  {
    icon: Zap,
    title: 'Instant Activation',
    description: 'Numbers are activated immediately upon purchase. Top up your wallet and get started in under 60 seconds.',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
  },
  {
    icon: TrendingUp,
    title: 'Flexible Pricing',
    description: 'Pay-as-you-go or subscribe monthly. No hidden fees, no contracts. Scale up or down as needed.',
    color: 'text-red-400',
    bg: 'bg-red-400/10',
  },
];

const PLANS = [
  {
    name: 'Starter',
    price: '5',
    period: '/mo per number',
    description: 'Perfect for individuals and small projects',
    features: ['1 Virtual Number', 'SMS Receiving', 'Basic Dashboard', 'Email Support', '30-day retention'],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Business',
    price: '20',
    period: '/mo',
    description: 'For growing businesses needing multiple numbers',
    features: ['5 Virtual Numbers', 'SMS + Call Forwarding', 'Priority Dashboard', 'API Access', '90-day retention', 'Priority Support'],
    cta: 'Start Free Trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '80',
    period: '/mo',
    description: 'For large organizations with custom needs',
    features: ['Unlimited Numbers', 'All Features', 'Dedicated Account Manager', 'SLA Guarantee', '1-year retention', '24/7 Phone Support', 'Custom Integrations'],
    cta: 'Contact Sales',
    highlight: false,
  },
];

export default function Home() {
  const [countries, setCountries] = useState<Country[]>([]);

  useEffect(() => {
    supabase.from('countries').select('*').eq('is_available', true).limit(8).then(({ data }) => {
      if (data) setCountries(data as Country[]);
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-950/40 via-slate-950 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(34,197,94,0.15),transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm mb-8">
            <Activity className="w-3.5 h-3.5" />
            <span>Now serving 24 African countries</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            African Virtual Phone Numbers<br />
            <span className="text-green-400">for Every Business</span>
          </h1>
          <p className="text-slate-400 text-lg sm:text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
            Get local African phone numbers instantly. Receive SMS, manage calls, and scale your business across the continent with our reliable virtual number platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-400 transition-all hover:shadow-lg hover:shadow-green-500/25 text-base"
            >
              Start For Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="flex items-center gap-2 px-6 py-3 border border-slate-700 text-slate-300 font-semibold rounded-lg hover:border-slate-500 hover:text-white transition-all text-base"
            >
              View Pricing
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto">
            {STATS.map(stat => (
              <div key={stat.label} className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
                <stat.icon className="w-5 h-5 text-green-400 mx-auto mb-2" />
                <p className="text-white font-bold text-xl">{stat.value}</p>
                <p className="text-slate-400 text-xs mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countries */}
      <section className="py-16 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Available African Countries</h2>
            <p className="text-slate-400">Phone numbers available in these countries and more</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {countries.map(country => (
              <div
                key={country.id}
                className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg hover:border-green-500/30 hover:bg-green-500/5 transition-all group"
              >
                <span className="text-2xl">{country.flag_emoji}</span>
                <div>
                  <p className="text-white text-sm font-medium group-hover:text-green-400 transition-colors">{country.name}</p>
                  <p className="text-slate-500 text-xs">{country.dial_code}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link to="/countries" className="text-green-400 hover:text-green-300 text-sm font-medium inline-flex items-center gap-1">
              View all countries <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Everything You Need</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A complete virtual number platform built for African markets, with tools and APIs developers love.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all group">
                <div className={`w-10 h-10 ${f.bg} rounded-lg flex items-center justify-center mb-4`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="py-20 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Simple, Transparent Pricing</h2>
            <p className="text-slate-400">No hidden fees. No contracts. Cancel anytime.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PLANS.map(plan => (
              <div
                key={plan.name}
                className={`relative p-6 rounded-xl border transition-all ${
                  plan.highlight
                    ? 'bg-green-500/10 border-green-500/40 shadow-xl shadow-green-500/10'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                      <Star className="w-3 h-3" /> Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-white font-bold text-lg mb-1">{plan.name}</h3>
                <p className="text-slate-400 text-xs mb-4">{plan.description}</p>
                <div className="flex items-end gap-1 mb-5">
                  <span className="text-3xl font-bold text-white">${plan.price}</span>
                  <span className="text-slate-400 text-sm pb-1">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    plan.highlight
                      ? 'bg-green-500 text-white hover:bg-green-400'
                      : 'border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="p-10 bg-gradient-to-br from-green-900/40 to-slate-900 border border-green-500/20 rounded-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Ready to Go Virtual?</h2>
            <p className="text-slate-400 mb-8 max-w-xl mx-auto">
              Join thousands of businesses using VirtualAfrica to expand their reach across the continent.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-400 transition-all hover:shadow-lg hover:shadow-green-500/25"
            >
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
