import React, { useState } from 'react';
import {
  ShieldAlert,
  Phone,
  Cross,
  Shield,
  HelpCircle,
  Banknote,
  Fuel,
  Share2,
  CheckCircle2,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import { TripPlan, UserProfile } from '../types';

interface EmergencyHubProps {
  tripPlan: TripPlan;
  userProfile: UserProfile;
}

export const EmergencyHub: React.FC<EmergencyHubProps> = ({ tripPlan, userProfile }) => {
  const [sosActive, setSosActive] = useState(false);
  const [liveSharing, setLiveSharing] = useState(true);

  const handleSos = () => {
    setSosActive(true);
    setTimeout(() => {
      alert(`🚨 SOS ALERT DISPATCHED!\nLive location transmitted to ${userProfile.emergencyContact.name} (${userProfile.emergencyContact.phone}) and Tourist Police.`);
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* SOS Alert Banner */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 border border-rose-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-0.5 text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Emergency SOS Module
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white font-display">One-Touch Traveler Safety</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Broadcast your real-time GPS coordinates to local emergency dispatches & designated contacts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSos}
              className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-rose-600/40 active:scale-95 transition-all flex items-center gap-2 animate-pulse"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>TRIGGER SOS NOW</span>
            </button>
          </div>
        </div>

        {sosActive && (
          <div className="mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center justify-between">
            <span>🚨 SOS Beacon Transmitting Real-Time GPS Signal...</span>
            <button onClick={() => setSosActive(false)} className="underline text-white">
              Deactivate
            </button>
          </div>
        )}
      </div>

      {/* Emergency Contact & Live Location Toggle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Designated Emergency Contact Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Phone className="w-4 h-4 text-teal-400" />
            <span>Primary Emergency Contact</span>
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1 text-xs">
            <div className="text-sm font-bold text-white">
              {userProfile.emergencyContact.name} ({userProfile.emergencyContact.relation})
            </div>
            <div className="text-teal-400 font-bold">{userProfile.emergencyContact.phone}</div>
            <div className="text-slate-400 text-[11px] pt-1">
              Automatically notified upon SOS trigger or route deviation.
            </div>
          </div>
        </div>

        {/* Live Location Sharing Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Share2 className="w-4 h-4 text-cyan-400" />
            <span>Live GPS Sharing</span>
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-white">GPS Broadcast Status</div>
              <div className="text-slate-400 text-[11px] mt-0.5">
                {liveSharing ? 'Broadcasting active location' : 'Location sharing paused'}
              </div>
            </div>
            <button
              onClick={() => setLiveSharing(!liveSharing)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                liveSharing ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {liveSharing ? 'Active' : 'Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Emergency Numbers & Services List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white font-display">
          Local Destination Emergency Hotlines
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 w-fit mb-2">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Tourist Police
            </span>
            <div className="text-sm font-bold text-white mt-1">
              {tripPlan.emergencyNumbers.police}
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 w-fit mb-2">
              <Cross className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              24/7 Ambulance / Hosp
            </span>
            <div className="text-sm font-bold text-white mt-1">
              {tripPlan.emergencyNumbers.hospital}
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 w-fit mb-2">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Diplomatic Embassy
            </span>
            <div className="text-sm font-bold text-white mt-1">
              {tripPlan.emergencyNumbers.embassy}
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 w-fit mb-2">
              <Phone className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              24/7 Pharmacy
            </span>
            <div className="text-sm font-bold text-white mt-1">
              {tripPlan.emergencyNumbers.pharmacy}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
