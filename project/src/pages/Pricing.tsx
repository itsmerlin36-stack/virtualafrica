import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { CheckCircle, Star, Zap, HelpCircle } from 'lucide-react';

const PLANS = [
  {
    name: 'Starter',
    price: '5',
    period: '/month',
    description: 'Great for individuals and hobby projects',
    features: [
      '1 Virtual Number',
      'SMS Receiving',
      'Web Dashboard',
      'Email Support',
      '30-day message retention',
      'API Access (read-only)',
    ],
    missing: ['Call Forwarding', 'Webhooks', 'Priority Support'],
    cta: 'Get Started',
    highlight: false,
    badge: null,
  },
  {
    name: 'Business',
    price: '20',
    period: '/month',
    description: 'For teams and growing businesses',
    features: [
      '5 Virtual Numbers',
      'SMS Receiving',
      'Call Forwarding',
      'Full API Access',
      'Webhooks',
      '90-day message retention',
      'Priority Support',
      'Team Dashboard',
    ],
    missing: ['Dedicated Manager', '1-year retention'],
    cta: 'Start 7-Day Trial',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Enterprise',
    price: '80',
    period: '/month',
    description: 'For large organizations with custom needs',
    features: [
      'Unlimited Numbers',
      'SMS + Call Forwarding',
      'Full API + Webhooks',
      'Dedicated Account Manager',
      '1-year message retention',
      'SLA Guarantee (99.9%)',
      '24/7 Phone Support',
      'Custom Integrations',
      'White-label Options',
    ],
    missing: [],
    cta: 'Contact Sales',
    highlight: false,
    badge: null,
  },
];

const FAQS = [
  {
    q: 'Can I try VirtualAfrica for free?',
    a: 'Yes! Sign up for free and add credit to your wallet. The Business plan includes a 7-day free trial.',
  },
  {
    q: 'How quickly are numbers activated?',
    a: 'Numbers are activated instantly upon purchase. You can start receiving SMS within seconds.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept major credit cards, M-Pesa, bank transfers, and cryptocurrency. More payment options are being added regularly.',
  },
  {
    q: 'Can I cancel my subscription anytime?',
    a: 'Yes, you can cancel anytime. Your number remains active until the end of the billing period.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'Unused wallet balance can be refunded within 30 days. Subscription fees are non-refundable.',
  },
  {
    q: 'Are there per-SMS charges?',
    a: 'Receiving SMS is included in your subscription. There may be charges for high-volume usage on the Starter plan.',
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <section className="py-20 text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm mb-8">
              <Zap className="w-3.5 h-3.5" />
              <span>No hidden fees, cancel anytime</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">Simple Pricing</h1>
            <p className="text-slate-400 text-lg">
              Choose the plan that fits your needs. Upgrade or downgrade anytime.
            </p>
          </div>
        </section>

        {/* Plans */}
        <section className="pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLANS.map(plan => (
                <div
                  key={plan.name}
                  className={`relative p-7 rounded-2xl border transition-all flex flex-col ${
                    plan.highlight
                      ? 'bg-green-500/10 border-green-500/40 shadow-2xl shadow-green-500/10 scale-[1.02]'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="flex items-center gap-1 px-4 py-1.5 bg-green-500 text-white text-xs font-bold rounded-full shadow">
                        <Star className="w-3 h-3" /> {plan.badge}
                      </span>
                    </div>
                  )}
                  <div className="mb-6">
                    <h2 className="text-white font-bold text-xl mb-1">{plan.name}</h2>
                    <p className="text-slate-400 text-sm">{plan.description}</p>
                    <div className="flex items-end gap-1 mt-4">
                      <span className="text-4xl font-bold text-white">${plan.price}</span>
                      <span className="text-slate-400 pb-1">{plan.period}</span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                    {plan.missing.map(f => (
                      <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600 line-through">
                        <CheckCircle className="w-4 h-4 text-slate-700 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/register"
                    className={`block text-center py-3 rounded-xl text-sm font-semibold transition-all ${
                      plan.highlight
                        ? 'bg-green-500 text-white hover:bg-green-400 shadow-lg shadow-green-500/20'
                        : 'border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>

            {/* Pay as you go note */}
            <div className="mt-10 p-5 bg-slate-900 border border-slate-800 rounded-xl text-center">
              <p className="text-slate-300 text-sm">
                <span className="text-green-400 font-semibold">Pay-as-you-go available.</span>{' '}
                Top up your wallet and buy individual numbers starting at <span className="text-white font-medium">$4.00/month</span> per number. No subscription required.
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-slate-900/30">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-10">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {FAQS.map(faq => (
                <div key={faq.q} className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
                  <h3 className="text-white font-semibold flex items-start gap-2 mb-2">
                    <HelpCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    {faq.q}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed pl-6">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
