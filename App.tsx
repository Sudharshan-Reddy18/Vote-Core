
import React, { useState } from 'react';
import { Navigation } from './components/Navigation';
import { Simulator } from './components/Simulator';
import { ViewMode } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.DASHBOARD);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Navigation currentView={view} onViewChange={setView} />
      
      <main className="flex-1 overflow-hidden">
        {view === ViewMode.DASHBOARD && (
          <div className="animate-in fade-in duration-500 h-full overflow-y-auto">
            <Simulator />
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-8 flex justify-between items-center shrink-0">
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
          Secure Voting Platform // 2024
        </p>
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
          Privacy Guaranteed
        </p>
      </footer>
    </div>
  );
};

export default App;
