import { Link } from 'react-router-dom'
import { ArrowRight, Search, Shield, Calendar, FileText, Heart, Clock, Star, MapPin, Phone, Mail } from 'lucide-react'

export default function Landing({ onAuthClick, onSOS }) {
  const features = [
    {
      icon: Shield,
      title: 'Drug Verification',
      description: 'AI-powered verification against NAFDAC database. Scan or search to confirm drug authenticity instantly.',
      color: 'bg-green-100 text-green-600',
      link: '/verify'
    },
    {
      icon: Calendar,
      title: 'Smart Scheduling',
      description: 'Book appointments with top providers. Reduce wait times and get reminded before your visit.',
      link: '/appointments'
    },
    {
      icon: FileText,
      title: 'Health Records',
      description: 'Your complete medical history, accessible anywhere. Portable across all healthcare providers.',
      link: '/ehr'
    },
    {
      icon: Heart,
      title: 'SOS Emergency',
      description: 'One-tap emergency alert with geolocation. Connect to ambulance services instantly.',
      action: onSOS,
      emergency: true
    },
    {
      icon: Search,
      title: 'AI Health Assistant',
      description: '24/7 AI-powered health guidance, symptom checking, and medication reminders.',
      link: '/assistant'
    },
  ]

  const stats = [
    { value: '0', label: 'Patients Verified' },
    { value: '0', label: 'Partner Clinics' },
    { value: '0%', label: 'Uptime' },
  ]

  const steps = [
    {
      number: '01',
      title: 'Create Your Account',
      description: 'Sign up in seconds and get your secure health profile started.'
    },
    {
      number: '02',
      title: 'Verify & Book',
      description: 'Check your medications and schedule appointments with ease.'
    },
    {
      number: '03',
      title: 'Access Your Records',
      description: 'View your complete health history from any provider.'
    },
  ]

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-white to-purple-50 opacity-50" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-primary">Trusted by Healthcare Providers</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Healthcare That <span className="text-primary">Protects</span>.<br />
                Records That <span className="text-primary">Follow</span> You.
              </h1>
              
              <p className="text-lg text-gray-600 max-w-xl">
                Karevo combines drug verification, smart appointments, emergency response, 
                and electronic health records in one secure platform. Your health, always with you.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => onAuthClick('register')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Start Free Trial
                  <ArrowRight size={20} />
                </button>
                <Link 
                  to="/verify"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
                >
                  <Shield size={20} />
                  Verify Drug
                </Link>
              </div>
              
              <div className="flex items-center gap-8 pt-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phone Visual */}
            <div className="hidden lg:flex justify-center">
              <div className="relative w-64 h-[500px] bg-gray-900 rounded-[40px] p-3 shadow-2xl">
                <div className="w-full h-full bg-white rounded-[32px] overflow-hidden">
                  <div className="bg-primary px-4 py-3 flex justify-between items-center text-white">
                    <span className="font-bold text-sm">Karevo</span>
                    <span className="text-xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                      Online
                    </span>
                  </div>
                  <div className="p-6 flex flex-col items-center gap-8">
                    <div className="w-28 h-28 relative">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#0D9488" strokeWidth="8" strokeDasharray="283" strokeDashoffset="70" transform="rotate(-90 50 50)" />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-primary">85</span>
                    </div>
                    <span className="text-sm text-gray-500">Health Score</span>
                    
                    <div className="grid grid-cols-2 gap-3 w-full">
                      {[
                        { icon: Shield, label: 'Verify', color: 'bg-green-100 text-green-600' },
                        { icon: Calendar, label: 'Book', color: 'bg-teal-100 text-primary' },
                        { icon: Heart, labllel: 'SOS', color: 'bg-red-100 text-red-600 animate-sos-pulse' },
                        { icon: FileText, label: 'Records', color: 'bg-purple-100 text-accent' },
                      ].map((item, i) => (
                        <button key={i} className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                            <item.icon size={20} />
                          </div>
                          <span className="text-xs font-medium">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4">
              Features
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for Better Healthcare
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools designed for patients, providers, and pharmacies
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-8 bg-gray-50 rounded-2xl hover:bg-white hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${feature.color || 'bg-primary/10 text-primary'}`}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                {feature.link && (
                  <Link to={feature.link} className={`inline-flex items-center gap-1 text-sm font-semibold ${feature.emergency ? 'text-red-600' : 'text-primary'}`}>
                    {feature.emergency ? 'SOS Now' : 'Learn More'} →
                  </Link>
                )}
                {feature.action && (
                  <button className="inline-flex items-center gap-1 text-sm font-semibold text-red-600">
                    SOS Now →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4">
              How It Works
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Simple Steps to Better Healthcare
            </h2>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            {steps.map((step, index) => (
              <div key={index} className="flex-1 max-w-sm">
                <div className="bg-white p-8 rounded-2xl shadow-card text-center">
                  <div className="text-5xl font-bold text-primary/30 mb-4">{step.number}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block w-full h-0.5 bg-gradient-to-r from-primary to-accent opacity-30 my-4" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-12 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10 max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Healthcare Experience?
              </h2>
              <p className="text-white/80 text-lg mb-8">
                Join thousands of patients and providers already using Karevo.
              </p>
              <button 
                onClick={() => onAuthClick('register')}
                className="inline-flex px-8 py-4 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Get Started Free
              </button>
              <p className="text-white/60 text-sm mt-4">No credit card required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <span className="text-xl font-bold">Karevo</span>
              </div>
              <p className="text-gray-400 text-sm max-w-xs">
                Digital healthcare platform for Africa. Safer, faster, better.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">For Clinics</a></li>
                <li><a href="#" className="hover:text-white transition-colors">For Pharmacies</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">NDPR Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">© 2024 Karevo Health Technologies. All rights reserved.</p>
            <div className="flex gap-3">
              <span className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-400">NDPR Compliant</span>
              <span className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-400">HIPAA Ready</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
