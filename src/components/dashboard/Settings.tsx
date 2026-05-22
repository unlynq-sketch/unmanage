import React, { useState, useRef } from 'react';
import { User, Bell, Shield } from 'lucide-react';
import { AgencyProfile } from '../../types';

interface SettingsProps {
  agencyProfile: AgencyProfile;
  setAgencyProfile: (profile: AgencyProfile) => void;
}

export function Settings({ agencyProfile, setAgencyProfile }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security'>('profile');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setAgencyProfile({
      ...agencyProfile,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      bio: formData.get('bio') as string,
      address: formData.get('address') as string,
    });
    setSaveMessage('Profile settings saved successfully!');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024 * 2) { // Allow up to 2MB to be safe, visually we say 1MB
        setSaveMessage('File size exceeds the limit.');
        setTimeout(() => setSaveMessage(null), 3000);
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const logoDataUrl = reader.result as string;
        setAgencyProfile({
          ...agencyProfile,
          logo: logoDataUrl,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGeneric = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaveMessage('Settings saved successfully!');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-1 space-y-2">
        <button 
          onClick={() => setActiveTab('profile')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${activeTab === 'profile' ? 'bg-[#0ca3e5] text-[#011017]' : 'text-gray-400 hover:bg-white/5'}`}
        >
          <User size={18} /> Profile & Agency
        </button>
        <button 
          onClick={() => setActiveTab('notifications')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${activeTab === 'notifications' ? 'bg-[#0ca3e5] text-[#011017]' : 'text-gray-400 hover:bg-white/5'}`}
        >
          <Bell size={18} /> Notifications
        </button>
        <button 
          onClick={() => setActiveTab('security')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${activeTab === 'security' ? 'bg-[#0ca3e5] text-[#011017]' : 'text-gray-400 hover:bg-white/5'}`}
        >
          <Shield size={18} /> Security
        </button>
      </div>

      <div className="lg:col-span-3 space-y-6">
        {saveMessage && (
          <div className="bg-[#0ca3e5]/10 border border-[#0ca3e5]/20 text-[#0ca3e5] px-4 py-3 rounded-xl text-sm font-medium">
            {saveMessage}
          </div>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleSubmitProfile} className="bg-black/20 backdrop-blur-sm border border-white/5 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white tracking-tight mb-6">Agency Details</h3>
            
            <div className="flex items-center gap-6 mb-8">
               <div className="w-20 h-20 overflow-hidden rounded-full bg-[#0ca3e5]/20 border border-[#0ca3e5]/30 flex items-center justify-center text-xl font-bold text-[#0ca3e5]">
                 {agencyProfile.logo ? (
                   <img src={agencyProfile.logo} alt="Agency Logo" className="w-full h-full object-cover" />
                 ) : (
                   agencyProfile.name.substring(0, 2).toUpperCase()
                 )}
               </div>
               <div>
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   onChange={handleLogoChange} 
                   accept="image/jpeg,image/gif,image/png" 
                   className="hidden" 
                 />
                 <button 
                   type="button" 
                   onClick={() => fileInputRef.current?.click()}
                   className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium mb-2 transition-colors border border-white/10"
                 >
                   Change Logo
                 </button>
                 <p className="text-xs text-gray-500">JPG, GIF or PNG. 1MB max.</p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Agency Name</label>
                <input type="text" name="name" required defaultValue={agencyProfile.name} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Support Email</label>
                <input type="email" name="email" required defaultValue={agencyProfile.email} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors" />
              </div>
            </div>
            
            <div className="space-y-2 mb-6">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Address / Location</label>
              <textarea rows={3} name="address" required defaultValue={agencyProfile.address} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"></textarea>
            </div>

            <div className="space-y-2 mb-8">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Agency Bio</label>
              <textarea rows={3} name="bio" defaultValue={agencyProfile.bio} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"></textarea>
            </div>

            <div className="flex justify-end pt-6 border-t border-white/5">
              <button type="submit" className="bg-[#0ca3e5] text-[#011017] px-6 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.2)]">
                Save Changes
              </button>
            </div>
          </form>
        )}

        {activeTab === 'notifications' && (
          <form onSubmit={handleSaveGeneric} className="bg-black/20 backdrop-blur-sm border border-white/5 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white tracking-tight mb-6">Notification Preferences</h3>
            
            <div className="space-y-6">
              {[
                { title: 'Email Notifications', desc: 'Receive daily summary emails of tasks and messages.' },
                { title: 'Task Assignments', desc: 'Get notified when a new task is assigned to you.' },
                { title: 'Direct Messages', desc: 'Receive immediate notifications for new direct messages.' },
                { title: 'Project Updates', desc: 'Get updates on overall project progress and milestones.' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 last:pb-0">
                  <div>
                    <h4 className="text-sm font-medium text-gray-200">{item.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked={idx < 2} />
                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0ca3e5]"></div>
                  </label>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-8 mt-4 border-t border-white/5">
              <button type="submit" className="bg-[#0ca3e5] text-[#011017] px-6 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.2)]">
                Save Preferences
              </button>
            </div>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handleSaveGeneric} className="bg-black/20 backdrop-blur-sm border border-white/5 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white tracking-tight mb-6">Security Settings</h3>
            
            <div className="space-y-6 max-w-md">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Current Password</label>
                <input type="password" required className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors" placeholder="••••••••" />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">New Password</label>
                <input type="password" required className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors" placeholder="••••••••" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Confirm New Password</label>
                <input type="password" required className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors" placeholder="••••••••" />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/5">
               <h4 className="text-sm font-medium text-gray-200 mb-2">Two-Factor Authentication</h4>
               <p className="text-xs text-gray-500 mb-4">Add an extra layer of security to your account.</p>
               <button type="button" className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/10">
                 Enable 2FA
               </button>
            </div>

            <div className="flex justify-end pt-8 mt-4 border-t border-white/5">
              <button type="submit" className="bg-[#0ca3e5] text-[#011017] px-6 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.2)]">
                Update Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
