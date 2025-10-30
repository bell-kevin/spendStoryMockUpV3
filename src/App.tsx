import { useState, useEffect } from 'react';
import { Step, NonNegotiable, Priority, Transaction } from './types';
import StepOne from './components/StepOne';
import StepTwo from './components/StepTwo';
import StepThree from './components/StepThree';
import StepFour from './components/StepFour';
import StepFive from './components/StepFive';
import StepSix from './components/StepSix';
import ThemeToggle from './components/ThemeToggle';

const STORAGE_KEY = 'spend-story-data';

interface AppData {
  currentStep: Step;
  nonNegotiables: NonNegotiable[];
  priorities: Priority[];
  transactions: Transaction[];
}

function App() {
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [nonNegotiables, setNonNegotiables] = useState<NonNegotiable[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data: AppData = JSON.parse(stored);
        setCurrentStep(data.currentStep);
        setNonNegotiables(data.nonNegotiables);
        setPriorities(data.priorities);
        setTransactions(data.transactions);
      } catch (e) {
        console.error('Failed to parse stored data:', e);
      }
    }
  }, []);

  useEffect(() => {
    const data: AppData = {
      currentStep,
      nonNegotiables,
      priorities,
      transactions,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [currentStep, nonNegotiables, priorities, transactions]);

  const restart = () => {
    setCurrentStep(1);
    setNonNegotiables([]);
    setPriorities([]);
    setTransactions([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <ThemeToggle />
      {currentStep === 1 && (
        <StepOne
          nonNegotiables={nonNegotiables}
          onUpdate={setNonNegotiables}
          onNext={() => setCurrentStep(2)}
        />
      )}
      {currentStep === 2 && (
        <StepTwo
          priorities={priorities}
          onUpdate={setPriorities}
          onNext={() => setCurrentStep(3)}
          onBack={() => setCurrentStep(1)}
        />
      )}
      {currentStep === 3 && (
        <StepThree
          priorities={priorities}
          nonNegotiables={nonNegotiables}
          onNext={() => setCurrentStep(4)}
          onBack={() => setCurrentStep(2)}
        />
      )}
      {currentStep === 4 && (
        <StepFour
          transactions={transactions}
          nonNegotiables={nonNegotiables}
          priorities={priorities}
          onUpdate={setTransactions}
          onNext={() => setCurrentStep(5)}
          onBack={() => setCurrentStep(3)}
        />
      )}
      {currentStep === 5 && (
        <StepFive
          transactions={transactions}
          priorities={priorities}
          onNext={() => setCurrentStep(6)}
          onBack={() => setCurrentStep(4)}
        />
      )}
      {currentStep === 6 && (
        <StepSix
          transactions={transactions}
          priorities={priorities}
          nonNegotiables={nonNegotiables}
          onRestart={restart}
        />
      )}
    </div>
  );
}

export default App;
