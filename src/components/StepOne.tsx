import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { NonNegotiable } from '../types';

interface StepOneProps {
  nonNegotiables: NonNegotiable[];
  onUpdate: (items: NonNegotiable[]) => void;
  onNext: () => void;
}

export default function StepOne({ nonNegotiables, onUpdate, onNext }: StepOneProps) {
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');

  const addNonNegotiable = () => {
    if (!label.trim()) return;

    const newItem: NonNegotiable = {
      id: crypto.randomUUID(),
      label: label.trim(),
      amount: amount ? parseFloat(amount) : undefined,
    };

    onUpdate([...nonNegotiables, newItem]);
    setLabel('');
    setAmount('');
  };

  const removeNonNegotiable = (id: string) => {
    onUpdate(nonNegotiables.filter(item => item.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addNonNegotiable();
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-light text-neutral-800 dark:text-neutral-100 mb-3">Spend Story</h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-lg font-light">
            A reflective look at how spending aligns with priorities
          </p>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Define Non-Negotiables</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6 font-light">
            Start with the essentials — the expenses needed to keep operations or daily life running.
          </p>

          <div className="space-y-4 mb-6">
            {nonNegotiables.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700 rounded border border-neutral-200 dark:border-neutral-600"
              >
                <div className="flex-1">
                  <p className="text-neutral-800 dark:text-neutral-100">{item.label}</p>
                  {item.amount && (
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                      ${item.amount.toLocaleString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeNonNegotiable(item.id)}
                  className="ml-4 text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mb-6">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., Payroll, Rent, Utilities"
              className="flex-1 px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded bg-white dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500 focus:border-transparent"
            />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Amount (optional)"
              className="w-40 px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded bg-white dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500 focus:border-transparent"
            />
            <button
              onClick={addNonNegotiable}
              className="px-4 py-3 bg-neutral-800 dark:bg-neutral-700 text-white rounded hover:bg-neutral-700 dark:hover:bg-neutral-600 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Add
            </button>
          </div>

          <div className="flex justify-end">
            <button
              onClick={onNext}
              disabled={nonNegotiables.length === 0}
              className="px-8 py-3 bg-neutral-800 dark:bg-neutral-700 text-white rounded hover:bg-neutral-700 dark:hover:bg-neutral-600 transition-colors disabled:bg-neutral-300 dark:disabled:bg-neutral-600 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        </div>

        <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          Step 1 of 6
        </div>
      </div>
    </div>
  );
}
