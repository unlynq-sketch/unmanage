import React, { useState } from 'react';
import { motion } from 'motion/react';
import { db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { AuthUser } from '../../types';
import { User, Users, Briefcase, ChevronRight, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

interface OnboardingProps {
  user: AuthUser;
  onComplete: (updatedData: Partial<AuthUser>) => void;
}

export function Onboarding({ user, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState<AuthUser['accountType'] | null>(null);
  const [teamRole, setTeamRole] = useState<AuthUser['teamRole'] | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!accountType) return;
    if (accountType === 'team' && !teamRole) return;

    try {
      setIsSaving(true);
      const updateData: Partial<AuthUser> = {
        accountType,
        onboarded: true,
      };
      
      if (accountType === 'team') {
        updateData.teamRole = teamRole as AuthUser['teamRole'];
      }

      await setDoc(doc(db, 'users', user.id), updateData, { merge: true });
      onComplete(updateData);
    } catch (error) {
      console.error("Error updating user:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#011017] z-50 flex items-center justify-center p-4">
      <div className="bg-shape-1"></div>
      <div className="bg-shape-2"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 border border-white/10 p-8 rounded-2xl w-full max-w-2xl backdrop-blur-md relative z-10"
      >
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Welcome to Unlynq</h2>
          <p className="text-gray-400">Let's set up your workspace so you have the right tools.</p>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium mb-4">How will you be using Unlynq?</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <OptionCard 
                icon={<User />}
                title="Freelancer"
                description="I work solo and manage my clients."
                selected={accountType === 'freelancer'}
                onClick={() => setAccountType('freelancer')}
              />
              <OptionCard 
                icon={<Briefcase />}
                title="Agency"
                description="I run an agency and manage a team."
                selected={accountType === 'agency'}
                onClick={() => setAccountType('agency')}
              />
              <OptionCard 
                icon={<Users />}
                title="Team Member"
                description="I am joining an existing team/agency."
                selected={accountType === 'team'}
                onClick={() => setAccountType('team')}
              />
            </div>

            <div className="mt-8 flex justify-end">
              <button
                disabled={!accountType}
                onClick={() => accountType === 'team' ? setStep(2) : handleSave()}
                className="bg-[#0ca3e5] text-[#011017] px-6 py-2.5 rounded-lg font-medium hover:bg-[#0ca3e5]/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {accountType === 'team' ? 'Next' : (isSaving ? 'Saving...' : 'Get Started')}
                {accountType === 'team' && <ChevronRight size={18} />}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium mb-4">What is your role on the team?</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <OptionCard 
                title="Co-founder / Admin"
                description="Full access to finances, invoices, and all features."
                selected={teamRole === 'cofounder'}
                onClick={() => setTeamRole('cofounder')}
              />
              <OptionCard 
                title="Finance"
                description="Access to invoices, clients, and team tasks."
                selected={teamRole === 'finance'}
                onClick={() => setTeamRole('finance')}
              />
              <OptionCard 
                title="Standard Member"
                description="Access to tasks, team chat, and settings."
                selected={teamRole === 'standard'}
                onClick={() => setTeamRole('standard')}
              />
            </div>

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-2.5 rounded-lg font-medium hover:bg-white/5 transition-colors"
              >
                Back
              </button>
              <button
                disabled={!teamRole || isSaving}
                onClick={handleSave}
                className="bg-[#0ca3e5] text-[#011017] px-6 py-2.5 rounded-lg font-medium hover:bg-[#0ca3e5]/90 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function OptionCard({ icon, title, description, selected, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "border p-5 rounded-xl cursor-pointer transition-all hover:border-[#0ca3e5]/50 flex flex-col h-full",
        selected ? "border-[#0ca3e5] bg-[#0ca3e5]/10" : "border-white/10 bg-white/5"
      )}
    >
      {icon && <div className="mb-4 text-[#0ca3e5]">{icon}</div>}
      <h4 className="font-semibold mb-2">{title}</h4>
      <p className="text-sm text-gray-400 mt-auto">{description}</p>
      {selected && (
        <div className="absolute top-4 right-4 text-[#0ca3e5]">
          <Check size={18} />
        </div>
      )}
    </div>
  );
}
