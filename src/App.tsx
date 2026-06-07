import { useState, useEffect } from 'react';
import { cn } from './lib/utils';
import { Sidebar, Header } from './components/layout/DashboardLayout';
import { Overview } from './components/dashboard/Overview';
import { FinanceOverview } from './components/dashboard/FinanceOverview';
import { ClientsList } from './components/dashboard/ClientsList';
import { ClientDetail } from './components/dashboard/ClientDetail';
import { TeamList } from './components/dashboard/TeamList';
import { InvoicesList } from './components/dashboard/InvoicesList';
import { Settings } from './components/dashboard/Settings';
import { TasksList } from './components/dashboard/TasksList';
import { Chat } from './components/dashboard/Chat';
import { AdminPanel } from './components/dashboard/AdminPanel';
import { Signup } from './components/auth/Signup';
import { Login } from './components/auth/Login';
import { Onboarding } from './components/auth/Onboarding';
import { FeedbackModal } from './components/dashboard/FeedbackModal';
import { motion, AnimatePresence } from 'motion/react';
import { clientsData, invoicesData, tasksData, teamData } from './data/mock';
import { Client, Transaction, Invoice, AgencyProfile, Task, TeamMember, AuthUser } from './types';
import { auth, db, signOut } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          const userData = userDoc.exists() ? userDoc.data() : {
            id: firebaseUser.uid, 
            email: firebaseUser.email, 
            name: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          };
          
          const authUser = { ...userData, id: firebaseUser.uid } as AuthUser;
          setUser(authUser);
          
          if (!authUser.onboarded) {
             // Leave it. It will be handled in render
          } else {
             // Adjust default tab based on account type
             if (authUser.accountType === 'team' && authUser.teamRole !== 'cofounder' && authUser.teamRole !== 'finance') {
               setActiveTab('tasks');
             } else if (authUser.accountType === 'team' && authUser.teamRole === 'finance') {
               // Finance roles start at clients normally
               setActiveTab('clients');
             }
          }

        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUser({ id: firebaseUser.uid, email: firebaseUser.email || '', name: firebaseUser.displayName || 'User' } as AuthUser);
        }
        
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setIsInitializing(false);
    });
    
    return () => unsubscribe();
  }, []);

  const [team, setTeam] = useState<TeamMember[]>(() => {
    try {
      const saved = localStorage.getItem('agency_team');
      return saved ? JSON.parse(saved) : teamData;
    } catch {
      return teamData;
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_team', JSON.stringify(team));
  }, [team]);
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('agency_finance_txs');
      return saved ? JSON.parse(saved) : [
        { id: '1', date: '2026-05-12', description: 'Acme Corp Monthly Retainer', type: 'income', amount: 5000, status: 'completed', clientId: 'CLI-01' },
        { id: '2', date: '2026-05-11', description: 'Software Subscriptions (Adobe, Figma)', type: 'expense', amount: 450, status: 'completed' },
        { id: '3', date: '2026-05-09', description: 'Stark Ind. Campaign Payment', type: 'income', amount: 12000, status: 'completed', clientId: 'CLI-02' },
        { id: '4', date: '2026-05-05', description: 'Website Redesign Final Payment', type: 'income', amount: 3500, status: 'completed', clientId: 'CLI-04' },
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_finance_txs', JSON.stringify(transactions));
  }, [transactions]);

  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem('agency_clients');
      return saved ? JSON.parse(saved) : clientsData;
    } catch {
      return clientsData;
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_clients', JSON.stringify(clients));
  }, [clients]);

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem('agency_invoices');
      return saved ? JSON.parse(saved) : invoicesData;
    } catch {
      return invoicesData;
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_invoices', JSON.stringify(invoices));
  }, [invoices]);

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('agency_tasks');
      return saved ? JSON.parse(saved) : tasksData;
    } catch {
      return tasksData;
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const [agencyProfile, setAgencyProfile] = useState<AgencyProfile>(() => {
    try {
      const saved = localStorage.getItem('agency_profile');
      return saved ? JSON.parse(saved) : {
        name: 'Studio Premium',
        email: 'hello@studiopremium.agency',
        bio: 'We build digital experiences that elevate brands to the next level.',
        address: '123 Creative Street\nTech District, San Francisco\nCA 94107, United States'
      };
    } catch {
      return {
        name: 'Studio Premium',
        email: 'hello@studiopremium.agency',
        bio: 'We build digital experiences that elevate brands to the next level.',
        address: '123 Creative Street\nTech District, San Francisco\nCA 94107, United States'
      };
    }
  });

  useEffect(() => {
    localStorage.setItem('agency_profile', JSON.stringify(agencyProfile));
  }, [agencyProfile]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab !== 'clients') {
      setSelectedClientId(null);
    }
  };

  const clientsWithLTV = clients.map(client => {
    const calculatedLTV = transactions
      .filter(t => t.clientId === client.id && t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return { ...client, revenue: calculatedLTV };
  });

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Overview invoices={invoices} transactions={transactions} clients={clients} />;
      case 'finance': return <FinanceOverview transactions={transactions} setTransactions={setTransactions} clients={clients} />;
      case 'clients': return selectedClientId ? <ClientDetail clientId={selectedClientId} clients={clientsWithLTV} onBack={() => setSelectedClientId(null)} invoices={invoices} setInvoices={setInvoices} /> : <ClientsList clients={clientsWithLTV} setClients={setClients} onClientSelect={setSelectedClientId} />;
      case 'tasks': return <TasksList tasks={tasks} setTasks={setTasks} clients={clients} team={team} />;
      case 'team': return <TeamList team={team} setTeam={setTeam} currentUser={user || undefined} onMessage={(memberId) => { setSelectedChatUserId(memberId); setActiveTab('messages'); }} />;
      case 'messages': return <Chat team={team} selectedUserId={selectedChatUserId} setSelectedUserId={setSelectedChatUserId} currentUser={user} />;
      case 'invoices': return <InvoicesList invoices={invoices} setInvoices={setInvoices} clients={clients} transactions={transactions} setTransactions={setTransactions} agencyProfile={agencyProfile} />;
      case 'admin': return user?.email === 'unlynq@gmail.com' ? <AdminPanel /> : <Overview invoices={invoices} transactions={transactions} clients={clients} />;
      case 'settings': return <Settings agencyProfile={agencyProfile} setAgencyProfile={setAgencyProfile} />;
      default: return <Overview invoices={invoices} transactions={transactions} clients={clients} />;
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#011017] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0ca3e5] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <div className="bg-shape-1"></div>
        <div className="bg-shape-2"></div>
        <div className="min-h-screen bg-[#011017] flex items-center justify-center text-foreground font-sans selection:bg-[#0ca3e5] selection:text-[#011017] relative z-10 w-full overflow-hidden p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={authMode}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md"
            >
              {authMode === 'signup' ? (
                <Signup 
                  onSuccess={(newUser) => {
                    // Signup success now just shows a message, handled internally in Signup
                  }}
                  onSwitchToLogin={() => setAuthMode('login')}
                />
              ) : (
                <Login 
                  onSuccess={(newUser) => {
                     setIsAuthenticated(true);
                     setUser(newUser);
                  }}
                  onSwitchToSignup={() => setAuthMode('signup')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="bg-shape-1"></div>
      <div className="bg-shape-2"></div>
      <div className="min-h-screen bg-[#011017] flex text-foreground font-sans selection:bg-[#0ca3e5] selection:text-[#011017] relative z-10 w-full overflow-hidden">
        {user && !user.onboarded && (
          <Onboarding 
            user={user} 
            onComplete={(updates) => {
              const updatedUser = { ...user, ...updates } as AuthUser;
              setUser(updatedUser);
              if (updatedUser.accountType === 'team') {
                if (updatedUser.teamRole === 'finance') setActiveTab('clients');
                else if (updatedUser.teamRole === 'cofounder') setActiveTab('dashboard');
                else setActiveTab('tasks');
              } else {
                setActiveTab('dashboard');
              }
            }} 
          />
        )}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={handleTabChange} 
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          currentUser={user}
          onLogout={async () => {
            try {
              await signOut(auth);
            } catch (err) {
              console.error('Logout failed', err);
            }
          }}
          isAdmin={user?.email === 'unlynq@gmail.com'}
          agencyProfile={agencyProfile}
        />
        
        <main className="flex-1 md:ml-64 min-h-screen flex flex-col relative z-0 min-w-0">
          <Header 
            onMenuClick={() => setIsMobileMenuOpen(true)}
            title={activeTab === 'dashboard' ? 'Overview' : activeTab}
            onFeedbackClick={() => setIsFeedbackModalOpen(true)}
          />
          
          <div className={cn("flex-1 overflow-x-hidden flex flex-col", activeTab === 'messages' ? "p-0 sm:p-4 md:p-6" : "p-4 md:p-8")}>
            <div className={cn("max-w-6xl mx-auto w-full flex-1 flex flex-col", activeTab === 'messages' && "max-w-5xl h-[calc(100vh-72px)] sm:h-[calc(100vh-104px)] md:h-[calc(100vh-120px)] pb-0")}>
              {activeTab !== 'messages' && (
                <>
                  <div className="mb-6 md:mb-8 sm:hidden flex-shrink-0">
                    <h2 className="text-2xl font-bold tracking-tight text-white capitalize">
                      {activeTab === 'dashboard' ? 'Overview' : activeTab}
                    </h2>
                    <p className="text-muted text-[13px] mt-1.5 font-medium">Overview of your agency's performance</p>
                  </div>
                  <div className="mb-6 md:mb-8 hidden sm:block flex-shrink-0">
                    <p className="text-muted text-[13px] font-medium">Overview of your agency's performance</p>
                  </div>
                </>
              )}
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={cn("w-full flex-1 flex flex-col", activeTab === 'messages' && "h-full")}
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </main>
        <FeedbackModal isOpen={isFeedbackModalOpen} onClose={() => setIsFeedbackModalOpen(false)} />
      </div>
    </>
  );
}
