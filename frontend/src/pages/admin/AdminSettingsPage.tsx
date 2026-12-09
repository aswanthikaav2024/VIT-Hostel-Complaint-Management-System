import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  Settings,
  Shield,
  RotateCcw,
  Clock,
  Bell,
  Save,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [criticalSla, setCriticalSla] = useState('4');
  const [highSla, setHighSla] = useState('12');
  const [mediumSla, setMediumSla] = useState('24');
  const [lowSla, setLowSla] = useState('48');
  const [autoEscalate, setAutoEscalate] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSaveSlas = (e: React.FormEvent) => {
    e.preventDefault();
    success('Settings Saved', 'SLA thresholds and notification rules updated.');
  };

  const handleResetData = async () => {
    try {
      setResetting(true);
      await authService.resetDemoData();
      success('Database Reset', 'Sample database reloaded with default VIT Chennai seed data.');
      setIsResetConfirmOpen(false);
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      toastError('Reset Failed', err.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          System Settings & SLA Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure institutional service level agreements, escalation thresholds, and demo environment reset tools.
        </p>
      </div>

      {/* SLA Matrix Settings Form */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-vit-700" />
          Service Level Agreement (SLA) Turnaround Thresholds (Hours)
        </h3>

        <form onSubmit={handleSaveSlas} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold text-red-700 mb-1.5">Critical Priority SLA (hrs)</label>
              <input
                type="number"
                value={criticalSla}
                onChange={(e) => setCriticalSla(e.target.value)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Sparks, elevator, leaks</span>
            </div>

            <div>
              <label className="block font-bold text-amber-700 mb-1.5">High Priority SLA (hrs)</label>
              <input
                type="number"
                value={highSla}
                onChange={(e) => setHighSla(e.target.value)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Fan, power, flush failure</span>
            </div>

            <div>
              <label className="block font-bold text-sky-700 mb-1.5">Medium Priority SLA (hrs)</label>
              <input
                type="number"
                value={mediumSla}
                onChange={(e) => setMediumSla(e.target.value)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Tap drip, slow Wi-Fi</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Low Priority SLA (hrs)</label>
              <input
                type="number"
                value={lowSla}
                onChange={(e) => setLowSla(e.target.value)}
                className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300 font-mono font-bold text-slate-900"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Curtain rod, painting</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoEscalate}
                onChange={(e) => setAutoEscalate(e.target.checked)}
                className="rounded border-slate-300 text-vit-600 focus:ring-vit-500"
              />
              <span className="font-semibold text-slate-800">
                Automatically escalate overdue tickets (&gt;48h) to Chief Warden dashboard alert queue
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="rounded border-slate-300 text-vit-600 focus:ring-vit-500"
              />
              <span className="font-semibold text-slate-800">
                Send real-time system notifications to resident when technician changes status
              </span>
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              <Save className="w-4 h-4" />
              Save SLA Settings
            </button>
          </div>
        </form>
      </div>

      {/* Database Reset Tool for Pairing / Demo */}
      <div className="bg-white rounded-3xl border border-rose-200 shadow-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-700 flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset Demo Database to Initial State
            </h3>
            <p className="text-xs text-slate-500 max-w-xl">
              Reloads the official VIT Chennai seed dataset with fresh students, staff, initial complaints, and notifications. Useful for testing end-to-end user workflows from scratch.
            </p>
          </div>

          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
          >
            Reset Sample Data
          </button>
        </div>
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleResetData}
        title="Confirm Sample Database Reset"
        message="This will reset all complaints, history logs, feedback ratings, and restore initial VIT Chennai demo data. Are you sure you want to proceed?"
        confirmVariant="danger"
        confirmText="Reset Database"
        isLoading={resetting}
      />
    </div>
  );
};
