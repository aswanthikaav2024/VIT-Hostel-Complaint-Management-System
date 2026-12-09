import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Search,
  Phone,
  Mail,
  ShieldAlert,
  FileQuestion,
  Wrench,
  Wifi,
  Utensils,
  Bed,
} from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export const HelpFAQPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openIndices, setOpenIndices] = useState<number[]>([0, 1]);

  const faqs: FAQItem[] = [
    {
      category: 'GENERAL',
      question: 'How do I register a new hostel maintenance complaint?',
      answer: 'Log in to the portal with your student credentials (Register Number and password), click "+ New Complaint" in the left navigation sidebar or dashboard, select your category, specify your hostel block and room number, attach optional photo evidence, and click Submit.',
    },
    {
      category: 'GENERAL',
      question: 'What is the format of the Complaint ID and how can I track it?',
      answer: 'Complaints are assigned an institutional code formatted like "HC-2026-0001". You can track its live timeline anytime from your student dashboard or by entering the code in the public tracking search bar on the homepage.',
    },
    {
      category: 'WIFI',
      question: 'How do I report Wi-Fi captive portal or speed issues in my room?',
      answer: 'Select the "Wi-Fi & Internet" category and specify whether the issue is "No Internet Connection", "Slow Browsing", or "Captive Portal Login Failure". The CTS Network engineering team is notified immediately to check the access point in your floor corridor.',
    },
    {
      category: 'TIMELINES',
      question: 'What happens if a technician marks my complaint as resolved but the issue is not fixed?',
      answer: 'You have full authority over complaint closure. When a complaint is marked "Resolved", you will receive an alert. Open the complaint details and click "Report Problem Not Fixed (Reopen)". This immediately alerts both the technician and the Chief Warden, moving the complaint back to In Progress.',
    },
    {
      category: 'MESS',
      question: 'How are Mess & Catering complaints handled?',
      answer: 'Mess complaints regarding food taste, cleanliness, menu adherence, or serving delays are routed directly to the Hostel Mess Director and Catering Supervisors for same-day inspection of the food counters and kitchen facilities.',
    },
    {
      category: 'EMERGENCY',
      question: 'What should I do during an urgent electrical or water hazard at night?',
      answer: 'For critical safety emergencies (sparks, smoke, flooding), immediately call the 24x7 Hostel Office Control Desk at +91 44 3993 1111 or inform your Floor Resident Warden on duty.',
    },
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const filteredFaqs = faqs.filter((item) => {
    const matchesCategory = activeCategory === 'ALL' || item.category === activeCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
            Support Center
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions & Help Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Find instant answers to common questions about hostel complaints, escalation channels, and SLA policies.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto">
          <input
            type="text"
            placeholder="Search keywords (e.g. Wi-Fi, reopen, electrical, SLA)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-xs bg-white rounded-2xl border border-slate-200 shadow-2xs focus:ring-2 focus:ring-vit-600 focus:outline-none text-slate-900"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['ALL', 'GENERAL', 'WIFI', 'TIMELINES', 'MESS', 'EMERGENCY'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-vit-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, index) => {
            const isOpen = openIndices.includes(index);
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-vit-700 flex-shrink-0" />
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/30">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}

          {filteredFaqs.length === 0 && (
            <div className="text-center py-12 text-xs text-slate-500">
              No FAQs matched your search query. Please contact the hostel office below.
            </div>
          )}
        </div>

        {/* Contact Assistance Box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Phone className="w-4 h-4 text-vit-700" />
                Hostel Warden Office (General Inquiries)
              </h3>
              <p className="text-xs text-slate-500">
                Operating Hours: Monday – Saturday, 8:30 AM – 6:00 PM
              </p>
              <p className="font-mono text-xs font-bold text-slate-800">+91 44 3993 1000</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-vit-700" />
                CTS & Maintenance Email Helpdesk
              </h3>
              <p className="text-xs text-slate-500">For non-emergency requests and escalation logs</p>
              <p className="font-mono text-xs font-bold text-vit-700">
                hostels.maintenance@chennai.vit.ac.in
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
