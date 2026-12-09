import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { VitLogo } from '../../components/common/VitLogo';
import { Modal } from '../../components/common/Modal';
import { UserRole } from '../../types';
import {
  GraduationCap,
  ShieldCheck,
  Wrench,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('STUDENT');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const { login, user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Read role from query param ?role=STUDENT
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleParam = params.get('role')?.toUpperCase() as UserRole;
    if (roleParam && ['STUDENT', 'ADMIN', 'STAFF'].includes(roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [location]);

  // If already logged in, redirect to respective dashboard
  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'STAFF') navigate('/staff/dashboard');
      else navigate('/student/dashboard');
    }
  }, [user, navigate]);

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage('');
    // Prefill helper defaults depending on role if desired
    if (role === 'STUDENT') {
      setUsername('24BRS1333');
      setPassword('password123');
    } else if (role === 'ADMIN') {
      setUsername('admin');
      setPassword('admin123');
    } else if (role === 'STAFF') {
      setUsername('STF-NET-01');
      setPassword('staff123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please enter both your ID/username and password.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');
      const data = await login(username.trim(), password.trim(), selectedRole);
      success('Welcome back!', `Logged in successfully as ${data.user.fullName || data.user.username}.`);

      if (data.user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (data.user.role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      setErrorMessage(msg);
      error('Authentication Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  // Demo 1-Click Fast Fill
  const fillDemo = (role: UserRole, u: string, p: string) => {
    setSelectedRole(role);
    setUsername(u);
    setPassword(p);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Top University Brand */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-block mb-4">
          <VitLogo size="lg" />
        </Link>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Select your institutional role to access your dedicated management portal
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl px-4 sm:px-0">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
          {/* 3 Role Selection Cards */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50/70 p-2 gap-2">
            {/* Student Role */}
            <button
              type="button"
              onClick={() => handleRoleChange('STUDENT')}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                selectedRole === 'STUDENT'
                  ? 'bg-white text-vit-900 font-bold shadow-xs border border-slate-200 ring-2 ring-vit-600/20'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <GraduationCap
                className={`w-5 h-5 mb-1 ${
                  selectedRole === 'STUDENT' ? 'text-vit-700' : 'text-slate-400'
                }`}
              />
              <span className="text-xs">Student</span>
            </button>

            {/* Admin Role */}
            <button
              type="button"
              onClick={() => handleRoleChange('ADMIN')}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                selectedRole === 'ADMIN'
                  ? 'bg-white text-vit-900 font-bold shadow-xs border border-slate-200 ring-2 ring-vit-600/20'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <ShieldCheck
                className={`w-5 h-5 mb-1 ${
                  selectedRole === 'ADMIN' ? 'text-vit-700' : 'text-slate-400'
                }`}
              />
              <span className="text-xs">Hostel Admin</span>
            </button>

            {/* Staff Role */}
            <button
              type="button"
              onClick={() => handleRoleChange('STAFF')}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                selectedRole === 'STAFF'
                  ? 'bg-white text-vit-900 font-bold shadow-xs border border-slate-200 ring-2 ring-vit-600/20'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Wrench
                className={`w-5 h-5 mb-1 ${
                  selectedRole === 'STAFF' ? 'text-vit-700' : 'text-slate-400'
                }`}
              />
              <span className="text-xs">Maintenance Staff</span>
            </button>
          </div>

          {/* Login Form Body */}
          <div className="p-6 sm:p-8">
            {errorMessage && (
              <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Authentication Error</p>
                  <p className="mt-0.5">{errorMessage}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* ID / Username Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {selectedRole === 'STUDENT'
                    ? 'Student Register Number'
                    : selectedRole === 'STAFF'
                    ? 'Staff Employee ID'
                    : 'Administrator Username'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      selectedRole === 'STUDENT'
                        ? 'e.g. 24BRS1333'
                        : selectedRole === 'STAFF'
                        ? 'e.g. STF-NET-01'
                        : 'e.g. admin'
                    }
                    className="w-full pl-9 pr-4 py-2.5 text-xs bg-white rounded-xl border border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-vit-600 focus:border-transparent focus:outline-none font-mono uppercase"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] font-semibold text-vit-700 hover:text-vit-900"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your institutional password"
                    className="w-full pl-9 pr-10 py-2.5 text-xs bg-white rounded-xl border border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-vit-600 focus:border-transparent focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-vit-600 focus:ring-vit-500"
                  />
                  <span className="text-slate-600">Remember credentials on this browser</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-vit-900 hover:bg-vit-800 focus:ring-2 focus:ring-vit-600 focus:outline-none transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? 'Authenticating...' : `Sign in to ${selectedRole} Portal`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* 1-Click Fast Demo Credentials Helper Box */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  1-Click Demo Login Shortcuts
                </span>
                <span className="text-[10px] text-slate-400">Click to fill</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('STUDENT', '24BRS1333', 'password123')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-vit-400 bg-slate-50/80 hover:bg-vit-50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-slate-800 group-hover:text-vit-800">
                    ASWANTHIKA
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">24BRS1333</p>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemo('ADMIN', 'admin', 'admin123')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-vit-400 bg-slate-50/80 hover:bg-vit-50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-slate-800 group-hover:text-vit-800">
                    Hostel Admin
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">admin</p>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemo('STAFF', 'STF-NET-01', 'staff123')}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-vit-400 bg-slate-50/80 hover:bg-vit-50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-slate-800 group-hover:text-vit-800">
                    D. Vignesh (Network)
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">STF-NET-01</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Institutional Password Assistance"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs text-slate-600">
          <p>
            Student and staff passwords are tied to your institutional single sign-on database. If you have forgotten your password:
          </p>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <p className="font-semibold text-slate-800">For Demo Environment:</p>
            <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-700">
              <li>Student Password: <strong>password123</strong></li>
              <li>Admin Password: <strong>admin123</strong></li>
              <li>Staff Password: <strong>staff123</strong></li>
            </ul>
          </div>
          <p className="text-[11px] text-slate-500">
            For real institutional resets, visit the Hostel Warden Office or CTS Helpdesk with your VIT ID card.
          </p>
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => setIsForgotModalOpen(false)}
              className="px-4 py-2 bg-vit-900 text-white rounded-lg font-semibold text-xs"
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
