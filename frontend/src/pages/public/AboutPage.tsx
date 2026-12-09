import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  Wrench,
  Users,
  Award,
  FileCheck2,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
            Institutional Portal Overview
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            About the Hostel Complaint Management Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Standard Operating Procedures, Service Level Agreements (SLAs), and administrative hierarchy governing campus residential maintenance at VIT Chennai.
          </p>
        </div>

        {/* Core Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-vit-50 border border-vit-200 text-vit-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Guaranteed SLAs</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every complaint is auto-assigned an SLA countdown based on urgency. Overdue items are escalated automatically to the Chief Warden.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Transparent Workflow</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Students track each status milestone from submission to on-site work and must explicitly confirm the repair before any complaint can be closed.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Accountability & Ratings</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Staff technicians maintain individual performance ratings based on student feedback scores and resolution timeliness.
            </p>
          </div>
        </div>

        {/* SLA Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">
              Hostel Maintenance Priority & SLA Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard turnaround times for maintenance requests across all campus blocks.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 font-semibold text-slate-600 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-3.5 text-left">Priority Level</th>
                  <th className="px-6 py-3.5 text-left">SLA Target</th>
                  <th className="px-6 py-3.5 text-left">Typical Issues</th>
                  <th className="px-6 py-3.5 text-left">Escalation Protocol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="bg-red-50/30">
                  <td className="px-6 py-4 font-bold text-red-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    CRITICAL
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">&lt; 4 Hours</td>
                  <td className="px-6 py-4">Major electrical sparks, water pipe burst, elevator entrapment, severe security concern</td>
                  <td className="px-6 py-4 text-slate-500">Immediate SMS/Call to Chief Warden & Estate Officer</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-amber-700">HIGH</td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">&lt; 12 Hours</td>
                  <td className="px-6 py-4">Room fan failure, complete room power outage, washroom flush failure, block Wi-Fi outage</td>
                  <td className="px-6 py-4 text-slate-500">Auto-escalated to Department Supervisor at 8h mark</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-sky-700">MEDIUM</td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">&lt; 24 Hours</td>
                  <td className="px-6 py-4">Dripping tap, study chair wobble, slow Wi-Fi speed, door hinge tightness</td>
                  <td className="px-6 py-4 text-slate-500">Routed to primary shift technician queue</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-slate-600">LOW</td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-900">&lt; 48 Hours</td>
                  <td className="px-6 py-4">Curtain rod fix, non-urgent room painting request, general aesthetic repairs</td>
                  <td className="px-6 py-4 text-slate-500">Batched into weekly civil maintenance schedule</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Administrative Hierarchy */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-2xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Users className="w-6 h-6 text-vit-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Administrative Structure</h3>
              <p className="text-xs text-slate-500">Hostel Governance & Oversight Team</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-vit-700 uppercase">Chief Warden</span>
              <p className="font-bold text-slate-900 text-sm mt-1">Hostel Administration Office</p>
              <p className="text-slate-500 mt-1">Responsible for overall discipline, policy, and urgent maintenance oversight.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-vit-700 uppercase">Estate & Facilities</span>
              <p className="font-bold text-slate-900 text-sm mt-1">Director of Estate Maintenance</p>
              <p className="text-slate-500 mt-1">Supervises electrical, plumbing, civil, sanitation, and catering staff.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-vit-700 uppercase">Network Systems (CTS)</span>
              <p className="font-bold text-slate-900 text-sm mt-1">Centre for Technical Support</p>
              <p className="text-slate-500 mt-1">Manages high-speed Wi-Fi access points, captive portals, and campus bandwidth.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
