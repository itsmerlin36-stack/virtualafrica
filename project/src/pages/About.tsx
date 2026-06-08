import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Phone, Globe, Shield, Zap, Users, Award } from 'lucide-react';

const TEAM = [
  { name: 'Kwame Asante', role: 'CEO & Co-Founder', country: 'Ghana', initials: 'KA' },
  { name: 'Amara Diallo', role: 'CTO', country: 'Senegal', initials: 'AD' },
  { name: 'Fatima Al-Hassan', role: 'Head of Operations', country: 'Nigeria', initials: 'FA' },
  { name: 'Tendai Moyo', role: 'Lead Engineer', country: 'Zimbabwe', initials: 'TM' },
];

const VALUES = [
  { icon: Globe, title: 'Pan-African Vision', description: 'We believe every African business deserves world-class communication infrastructure.' },
  { icon: Shield, title: 'Trust & Security', description: 'Your data and communications are protected with enterprise-grade security at all times.' },
  { icon: Zap, title: 'Reliability First', description: '99.9% uptime SLA ensures your business communication never goes dark.' },
  { icon: Users, title: 'Community Driven', description: 'Built by Africans, for Africa. We listen to our community and build what matters.' },
];

export default function About() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        {/* Hero */}
        <section className="py-20 bg-gradient-to-b from-green-950/30 to-slate-950">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm mb-8">
              <Award className="w-3.5 h-3.5" />
              <span>Founded in 2021 • Nairobi, Kenya</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              Connecting Africa,<br /><span className="text-green-400">One Number at a Time</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              VirtualAfrica was founded with a simple mission: make it easy for businesses and developers to have a local presence in any African country without physical infrastructure. We're building the communication layer for Africa's digital economy.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">Our Mission</h2>
                <p className="text-slate-400 leading-relaxed mb-4">
                  Africa's telecommunications landscape is rapidly evolving, but many businesses still struggle to establish a local presence across multiple countries. Setting up physical phone lines is costly, time-consuming, and complex.
                </p>
                <p className="text-slate-400 leading-relaxed mb-4">
                  VirtualAfrica solves this by providing instant virtual phone numbers across 24+ African countries. Whether you're a startup in Lagos, an enterprise in Nairobi, or a developer building the next big app — we give you the tools to communicate locally anywhere on the continent.
                </p>
                <p className="text-slate-400 leading-relaxed">
                  Our platform handles the complexity so you can focus on what matters: growing your business and serving your customers.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: '2021', label: 'Founded' },
                  { value: '24+', label: 'Countries' },
                  { value: '25K+', label: 'Users' },
                  { value: '99.9%', label: 'Uptime' },
                ].map(stat => (
                  <div key={stat.label} className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-center">
                    <p className="text-3xl font-bold text-green-400 mb-1">{stat.value}</p>
                    <p className="text-slate-400 text-sm">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">Our Values</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map(v => (
                <div key={v.title} className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
                  <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                    <v.icon className="w-5 h-5 text-green-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{v.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-4">Meet the Team</h2>
            <p className="text-slate-400 text-center mb-12">Built by Africans who understand the continent's needs</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {TEAM.map(member => (
                <div key={member.name} className="text-center group">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3 group-hover:scale-105 transition-transform">
                    {member.initials}
                  </div>
                  <h3 className="text-white font-semibold text-sm">{member.name}</h3>
                  <p className="text-green-400 text-xs mt-0.5">{member.role}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{member.country}</p>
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
