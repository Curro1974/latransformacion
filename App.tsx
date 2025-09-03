
import React, { useState, useEffect, useCallback } from 'react';
import type { WeeklyPlan, UserHistory } from './types';
import { generateNextWeekPlan } from './services/geminiService';
import { Header } from './components/Header';
import { ProfileCard } from './components/ProfileCard';
import { MilestoneChart } from './components/MilestoneChart';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorDisplay } from './components/ErrorDisplay';
import { Footer } from './components/Footer';
import { CoachView } from './components/CoachView';

type Tab = 'coach' | 'my_progress';

const App: React.FC = () => {
  const [history, setHistory] = useState<UserHistory | null>(null);
  const [currentPlan, setCurrentPlan] = useState<WeeklyPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingMessage, setLoadingMessage] = useState("Generating Your Personalized Plan...");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('coach');

  // Load history from local storage on initial render
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('userHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to parse user history from localStorage", e);
      localStorage.removeItem('userHistory'); // Clear corrupted data
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    if (history) {
      localStorage.setItem('userHistory', JSON.stringify(history));
    }
  }, [history]);
  
  // Main logic to fetch or update the plan
  const getPlan = useCallback(async (feedback?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const nextPlan = await generateNextWeekPlan(history, feedback);
      
      const newHistory: UserHistory = {
        completedWeeks: history ? [...history.completedWeeks, ...(currentPlan ? [currentPlan] : [])] : (currentPlan ? [currentPlan] : []),
        targets: nextPlan.targets, // Update targets with the latest from the AI
      };
      
      setCurrentPlan(nextPlan.weeklyPlan);
      setHistory(newHistory);

    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
      setLoadingMessage("Your coach is planning your next week...");
    }
  }, [history, currentPlan]);

  // Effect to run on initial load
  useEffect(() => {
      // If there's history, load the last plan. Otherwise, fetch the first plan.
      const savedHistory = localStorage.getItem('userHistory');
      const savedCurrentPlan = localStorage.getItem('currentPlan');

      if (savedCurrentPlan) {
          try {
              setCurrentPlan(JSON.parse(savedCurrentPlan));
              setIsLoading(false);
          } catch(e) {
              localStorage.removeItem('currentPlan');
              getPlan(); // Fetch a new plan if stored one is corrupt
          }
      } else {
          getPlan();
      }
  }, []); // Eslint-disable-line react-hooks/exhaustive-deps - this should only run once

  // Save current plan to local storage
  useEffect(() => {
      if (currentPlan) {
          localStorage.setItem('currentPlan', JSON.stringify(currentPlan));
      }
  }, [currentPlan]);


  const handleCheckIn = async (feedback: string) => {
    if (!currentPlan) return;
    await getPlan(feedback);
  };

  const TabButton: React.FC<{tabId: Tab, label: string}> = ({ tabId, label }) => (
    <button
      onClick={() => setActiveTab(tabId)}
      className={`px-4 sm:px-6 py-3 text-sm sm:text-base font-bold rounded-t-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 ${
        activeTab === tabId
          ? 'bg-slate-800/50 border-b-2 border-blue-400 text-white'
          : 'text-slate-400 hover:text-white hover:bg-slate-800/25'
      }`}
    >
      {label}
    </button>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'coach':
        return currentPlan ? <CoachView plan={currentPlan} onCheckIn={handleCheckIn} /> : null;
      
      case 'my_progress':
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <ProfileCard />
                </div>
                <div className="lg:col-span-2">
                  {history && history.targets && <MilestoneChart targets={history.targets} />}
                </div>
            </div>
        );

      default:
        return null;
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingSpinner message={loadingMessage}/>;
    }
    if (error) {
      return <ErrorDisplay message={error} />;
    }
    return (
      <div>
        <div className="border-b border-slate-700 mb-8 flex justify-center space-x-2 sm:space-x-4">
          <TabButton tabId="coach" label="Coach" />
          <TabButton tabId="my_progress" label="My Progress" />
        </div>
        {renderTabContent()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="mt-8">
          {renderContent()}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default App;
