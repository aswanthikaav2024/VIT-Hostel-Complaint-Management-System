import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import {
  User,
  GraduationCap,
  Building,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();
  const student = user?.studentProfile;

  // Edit fields
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(student?.emergencyContact || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      await authService.updateProfile({
        email: email.trim(),
        phone: phone.trim(),
        emergencyContact: emergencyContact.trim(),
      });
      await refreshUser();
      success('Profile Updated', 'Your contact details have been successfully saved.');
    } catch (err: any) {
      toastError('Update Failed', err.response?.data?.message || err.message);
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
    if (newPassword.length < 6) {
      toastError('Weak Password', 'New password must be at least 6 characters.');
      return;
    }

    try {
      setUpdatingPassword(true);
      await authService.changePassword(currentPassword, newPassword);
      success('Password Changed', 'Your account password has been updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toastError('Password Change Failed', err.response?.data?.message || err.message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Resident Profile & Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review institutional hostel enrollment and manage contact information.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Col: Institutional Card (Read-only verified fields) */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-vit-900 text-white flex items-center justify-center font-bold text-2xl mx-auto ring-4 ring-vit-100 shadow-md">
              {student?.fullName?.charAt(0) || user?.username?.charAt(0) || 'S'}
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                {student?.fullName || user?.username}
              </h3>
              <p className="text-xs font-mono font-semibold text-vit-700 mt-0.5">
                {student?.registerNumber || user?.username}
              </p>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-vit-50 text-vit-700 text-[10px] font-bold border border-vit-200 mt-2">
                Verified Resident Student
              </span>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-xs text-left space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Hostel Block:</span>
                <span className="font-semibold text-slate-900">{student?.hostelBlock || 'A Block'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Room Number:</span>
                <span className="font-semibold text-slate-900">{student?.roomNumber || '304'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Floor:</span>
                <span className="font-semibold text-slate-900">{student?.floorNumber || 3}rd Floor</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Programme:</span>
                <span className="font-semibold text-slate-900 line-clamp-1">{student?.programme || 'B.Tech CSE'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Year of Study:</span>
                <span className="font-semibold text-slate-900">{student?.yearOfStudy || 2}nd Year</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              Note: Register number and room allocation are managed by the Chief Warden Office.
            </p>
          </div>
        </div>

        {/* Right Col: Editable Contact Info & Password */}
        <div className="md:col-span-7 space-y-6">
          {/* Editable Contact Info */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              Contact & Emergency Information
            </h3>

            <form onSubmit={handleProfileUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Mobile Phone Number</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none font-mono"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Parent / Emergency Contact Phone
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none font-mono"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs disabled:opacity-50"
                >
                  {updatingProfile ? 'Saving...' : 'Save Contact Info'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-vit-700" />
              Change Account Password
            </h3>

            <form onSubmit={handlePasswordChange} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none"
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
                    className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-slate-900 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs disabled:opacity-50"
                >
                  {updatingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
