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

  // Load state from local storage on initial render
  useEffect(() => {
    let initialStateLoaded = false;
    try {
      const savedHistory = localStorage.getItem('userHistory');
      const savedCurrentPlan = localStorage.getItem('currentPlan');

      if (savedHistory && savedCurrentPlan) {
        setHistory(JSON.parse(savedHistory));
        setCurrentPlan(JSON.parse(savedCurrentPlan));
        setIsLoading(false);
        setLoadingMessage("Your coach is planning your next week...");
        initialStateLoaded = true;
      }
    } catch (e) {
      console.error("Failed to parse state from localStorage", e);
      localStorage.removeItem('userHistory');
      localStorage.removeItem('currentPlan');
    }

    if (!initialStateLoaded) {
      getPlan();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Save history to local storage whenever it changes
  useEffect(() => {
    if (history) {
      localStorage.setItem('userHistory', JSON.stringify(history));
    }
  }, [history]);

  // Save current plan to local storage
  useEffect(() => {
    if (currentPlan) {
        localStorage.setItem('currentPlan', JSON.stringify(currentPlan));
    }
}, [currentPlan]);

  // Main logic to fetch or update the plan
  const getPlan = useCallback(async (feedback?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // If there is feedback, it means we are completing a week.
      // The currentPlan becomes part of the history.
      const historyForNextCall = feedback && currentPlan ? {
        completedWeeks: [...(history?.completedWeeks || []), currentPlan],
        targets: history?.targets || [], // We'll get fresh targets anyway
      } : history;

      const response = await generateNextWeekPlan(historyForNextCall, feedback);

      const newHistory: UserHistory = {
        completedWeeks: historyForNextCall?.completedWeeks || [],
        targets: response.targets, // Update targets with the latest from the AI
      };

      setCurrentPlan(response.weeklyPlan);
      setHistory(newHistory);

    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      console.error("Error in getPlan:", errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [history, currentPlan]);


  const handleCheckIn = async (feedback: string) => {
    if (!currentPlan) return;
    setLoadingMessage("Your coach is planning your next week...");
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
