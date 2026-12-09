import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { Wrench, Star, Mail, Phone, Lock, KeyRound } from 'lucide-react';

export const StaffProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();
  const staff = user?.staffProfile;

  const [phone, setPhone] = useState(user?.phone || staff?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      await authService.updateProfile({ phone: phone.trim(), email: email.trim() });
      await refreshUser();
      success('Profile Saved', 'Staff contact details updated.');
    } catch (err: any) {
      toastError('Update Failed', err.message);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toastError('Password Mismatch', 'New password and confirmation do not match.');
      return;
    }
    try {
      setUpdatingPassword(true);
      await authService.changePassword(currentPassword, newPassword);
      success('Password Updated', 'Your staff password has been changed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toastError('Failed', err.message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Technician Profile & Shift Details
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review departmental allocation and manage shift contact details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left: Staff ID badge */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-vit-900 text-white flex items-center justify-center font-bold text-2xl mx-auto ring-4 ring-vit-100 shadow-md">
              {staff?.fullName?.charAt(0) || 'T'}
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{staff?.fullName}</h3>
              <p className="text-xs font-mono font-bold text-vit-700 mt-0.5">{staff?.staffId}</p>
              <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-xs mt-1.5">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{staff?.rating || 4.9} / 5.0 Rating</span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-xs text-left space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-900">{staff?.department?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Designation:</span>
                <span className="font-semibold text-slate-900">{staff?.designation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shift:</span>
                <span className="font-semibold text-slate-900">{staff?.shift}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Active Tasks:</span>
                <span className="font-bold text-vit-700 font-mono">{staff?.activeTasksCount || 0} Jobs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Edit forms */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              On-Duty Contact Phone & Email
            </h3>

            <form onSubmit={handleProfileUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Direct Mobile Phone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
                >
                  Save Contacts
                </button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-vit-700" />
              Change Staff Password
            </h3>

            <form onSubmit={handlePasswordChange} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
