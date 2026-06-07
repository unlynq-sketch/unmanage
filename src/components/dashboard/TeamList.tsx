import React, { useState } from 'react';
import { TeamMember, AuthUser } from '../../types';
import { MessageSquare, MoreHorizontal, Plus, Edit2, Trash2, X, Briefcase, Star, Clock, Send } from 'lucide-react';
import { createPortal } from 'react-dom';

interface TeamListProps {
  team: TeamMember[];
  setTeam: (team: TeamMember[]) => void;
  onMessage: (memberId: string) => void;
  currentUser?: AuthUser;
}

export function TeamList({ team, setTeam, onMessage, currentUser }: TeamListProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);
  
  const canEditTeam = currentUser?.accountType === 'agency' || 
                      (currentUser?.accountType === 'team' && currentUser?.teamRole === 'cofounder') || 
                      currentUser?.email === 'unlynq@gmail.com';

  const handleSaveMember = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as string;
    const status = formData.get('status') as 'active' | 'on-leave' | 'inactive';
    
    // Use existing values or defaults for removed fields
    const availability = editingMember?.availability ?? 100;
    const hourlyRate = editingMember?.hourlyRate;
    const skills = editingMember?.skills ?? [];
    const avatar = editingMember?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

    if (editingMember) {
      setTeam(team.map(m => m.id === editingMember.id ? { ...m, name, email, role, availability, hourlyRate, skills, status, avatar } : m));
    } else {
      const newMember: TeamMember = {
        id: `TM-${Date.now()}`,
        name, email, role, availability, hourlyRate, skills, status, avatar
      };
      setTeam([newMember, ...team]);
    }
    
    setIsAddModalOpen(false);
    setEditingMember(null);
  };

  const handleDeleteParams = () => {
    if (memberToDelete) {
      setTeam(team.filter(m => m.id !== memberToDelete.id));
      setMemberToDelete(null);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex justify-between items-center bg-white/5 border border-white/10 p-4 sm:p-6 rounded-xl">
        <div>
          <h3 className="font-semibold text-lg text-white">Team Members</h3>
          <p className="text-sm text-muted">Manage your agency's talent pool</p>
        </div>
        {canEditTeam && (
          <button 
            onClick={() => { setEditingMember(null); setIsAddModalOpen(true); }}
            className="bg-[#0ca3e5] text-[#011017] px-4 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all flex items-center gap-2"
          >
            <Plus size={16} /> Add Member
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {team.map((member) => (
          <div key={member.id} className="bg-white/5 border border-white/10 rounded-xl p-6 transition-all group relative hover:border-white/20 hover:bg-white/10 flex flex-col h-full">
            {canEditTeam && (
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button 
                  onClick={() => { setEditingMember(member); setIsAddModalOpen(true); }}
                  className="p-1.5 text-muted hover:text-[#0ca3e5] hover:bg-[#0ca3e5]/10 rounded-md transition-colors bg-white/5 backdrop-blur-sm"
                  title="Edit"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => setMemberToDelete(member)}
                  className="p-1.5 text-muted hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors bg-white/5 backdrop-blur-sm"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
            
            <div className="flex flex-col items-center text-center mt-2 flex-grow">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-white/10 shadow-lg group-hover:border-[#0ca3e5]/50 transition-colors">
                  <img src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}`} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <div className={`absolute bottom-4 right-1 w-4 h-4 rounded-full border-2 border-[#011017] shadow-sm ${
                  member.status === 'on-leave' ? "bg-amber-500" :
                  member.status === 'inactive' ? "bg-red-500" :
                  member.availability >= 80 ? "bg-green-500" : member.availability >= 40 ? "bg-amber-400" : "bg-red-500"
                }`} title={member.status === 'on-leave' ? 'On Leave' : member.status === 'inactive' ? 'Inactive' : `${member.availability}% Capacity`}></div>
              </div>
              
              <h4 className="font-bold text-white text-lg">{member.name}</h4>
              <p className="text-xs text-[#0ca3e5] font-medium mb-1 uppercase tracking-wider">{member.role}</p>
              <a href={`mailto:${member.email}`} className="text-xs text-muted hover:text-white transition-colors mb-4 line-clamp-1">{member.email}</a>
              
              {member.skills && member.skills.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 mb-5 mt-1">
                  {member.skills.slice(0, 3).map((skill, idx) => (
                    <span key={idx} className="text-[10px] bg-white/5 border border-white/10 text-muted px-2 py-0.5 rounded-full whitespace-nowrap">
                      {skill}
                    </span>
                  ))}
                  {member.skills.length > 3 && (
                    <span className="text-[10px] bg-white/5 border border-white/10 text-muted px-2 py-0.5 rounded-full">
                      +{member.skills.length - 3}
                    </span>
                  )}
                </div>
              )}
              
              <div className="w-full mt-auto space-y-4">
                <div className="flex gap-2 w-full pt-4 border-t border-white/5">
                  <button onClick={() => onMessage(member.id)} className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 py-2.5 rounded-lg text-xs font-bold text-white transition-colors flex items-center justify-center gap-2">
                    <MessageSquare size={14} /> Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {team.length === 0 && (
          <div className="col-span-full h-64 flex flex-col items-center justify-center text-muted border-2 border-dashed border-white/10 rounded-xl">
            <Briefcase size={48} className="mb-4 opacity-20" />
            <p className="font-medium">No team members yet</p>
            <p className="text-sm opacity-60">Add some talented people to your agency.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Member Modal */}
      {isAddModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="font-bold text-white">{editingMember ? 'Edit Team Member' : 'Add Team Member'}</h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingMember(null); }} className="text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSaveMember} className="p-6 space-y-5 overflow-y-auto w-full">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Full Name</label>
                  <input type="text" required name="name" defaultValue={editingMember?.name || ''}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Email Address</label>
                  <input type="email" required name="email" defaultValue={editingMember?.email || ''}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Role / Position</label>
                  <input type="text" required name="role" defaultValue={editingMember?.role || ''} placeholder="e.g. Lead Designer"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Status</label>
                  <select name="status" defaultValue={editingMember?.status || 'active'} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                    <option value="active" className="bg-[#011017]">Active</option>
                    <option value="on-leave" className="bg-[#011017]">On Leave</option>
                    <option value="inactive" className="bg-[#011017]">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3 border-t border-white/10">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingMember(null); }} className="flex-1 py-2.5 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 transition-colors text-white">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-[#0ca3e5] text-[#011017] py-2.5 rounded-lg text-sm font-bold hover:brightness-110 transition-colors">
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Confirmation Modal */}
      {memberToDelete && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2">Remove Team Member</h3>
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to remove <strong>{memberToDelete.name}</strong> from your agency's team? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setMemberToDelete(null)}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteParams}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      </div>
  );
}
