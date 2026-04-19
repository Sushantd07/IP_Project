import React, { useState } from 'react';
import { register } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, ArrowRight, Shield, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isValidPin = (value) => /^\d{4}$/.test(value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPin(pin)) {
      setError('PIN must be exactly 4 digits');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register({ name, email, password: pin });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9fe] flex items-center justify-center p-6 selection:bg-[#00D09C]/30">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-115"
      >
        <div className="pro-card p-8 md:p-10 bg-white shadow-xl shadow-[#1c1c1c]/5">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[#00D09C] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-[#00D09C]/20">
              <TrendingUp size={28} strokeWidth={2.5} />
            </div>
            <h1 className="text-3xl font-black text-[#1c1c1c] tracking-tight mb-2">Create Account</h1>
            <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.25em]">Institutional Wealth Management</p>
          </div>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8 p-4 bg-red-50 border border-red-100 text-red-500 text-[11px] font-black uppercase tracking-widest rounded-xl text-center"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Entity Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Legal Name"
                className="w-full pro-input px-4 placeholder:text-[#c8d3e1]"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Email Terminal</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.com"
                className="w-full pro-input px-4 placeholder:text-[#c8d3e1]"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Set 4-Digit PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="0000"
                className="w-full pro-input px-4 tracking-[0.2em] placeholder:text-[#c8d3e1]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 mt-4 rounded-2xl bg-[#00D09C] text-white font-black text-[11px] uppercase tracking-[0.2em] hover:bg-[#00b386] transition-all disabled:opacity-50 shadow-lg shadow-[#00D09C]/10 active:scale-[0.98] group"
            >
              {loading ? (
                <Loader2 className="animate-spin mx-auto" size={20} />
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <span>Establish Account</span>
                  <ArrowRight size={16} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#f0f4f9] text-center">
            <p className="text-[#94a3b8] text-[10px] font-black uppercase tracking-widest">
              Existing entity? 
              <Link to="/login" className="text-[#00D09C] ml-2 hover:underline">Authorize Session</Link>
            </p>
          </div>
        </div>
        
        <div className="mt-10 flex items-center justify-center gap-3">
           <Shield size={16} className="text-[#00D09C]" />
           <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Verified Secure Wealth Application</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Signup;
