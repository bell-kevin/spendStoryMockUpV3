import { useState } from 'react';
import { Plus, X, ChevronUp, ChevronDown } from 'lucide-react';
import { Priority } from '../types';

interface StepTwoProps {
  priorities: Priority[];
  onUpdate: (priorities: Priority[]) => void;
  onNext: () => void;
  onBack: () => void;
}

const COLORS = [
  '#6B9BD1',
  '#A8C686',
  '#E8A87C',
  '#D4A5C7',
  '#F4C76D',
  '#9AC4C4',
  '#C9A88C',
  '#B4B4D4',
];

export default function StepTwo({ priorities, onUpdate, onNext, onBack }: StepTwoProps) {
  const [isNaming, setIsNaming] = useState(priorities.length === 0 || priorities.some(p => p.percentage === 0));
  const [newPriorityName, setNewPriorityName] = useState('');

  const addPriority = () => {
    if (!newPriorityName.trim()) return;

    const newPriority: Priority = {
      id: crypto.randomUUID(),
      name: newPriorityName.trim(),
      percentage: 0,
      color: COLORS[priorities.length % COLORS.length],
    };

    onUpdate([...priorities, newPriority]);
    setNewPriorityName('');
  };

  const removePriority = (id: string) => {
    onUpdate(priorities.filter(p => p.id !== id));
  };

  const movePriority = (index: number, direction: 'up' | 'down') => {
    const newPriorities = [...priorities];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newPriorities[index], newPriorities[targetIndex]] = [newPriorities[targetIndex], newPriorities[index]];
    onUpdate(newPriorities);
  };

  const updatePercentage = (id: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    onUpdate(
      priorities.map(p =>
        p.id === id ? { ...p, percentage: Math.max(0, Math.min(100, numValue)) } : p
      )
    );
  };

  const distributeEvenly = () => {
    if (priorities.length === 0) return;
    const evenPercentage = Math.floor(100 / priorities.length);
    const remainder = 100 - (evenPercentage * priorities.length);

    onUpdate(
      priorities.map((p, i) => ({
        ...p,
        percentage: i === 0 ? evenPercentage + remainder : evenPercentage,
      }))
    );
  };

  const totalPercentage = priorities.reduce((sum, p) => sum + p.percentage, 0);
  const isValid = totalPercentage === 100;

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addPriority();
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Define Your Priorities</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6 font-light">
            {isNaming
              ? "Name the values or goals you want to fund after covering essentials."
              : "Assign percentage weights to show how discretionary funds should ideally be distributed."}
          </p>

          {isNaming ? (
            <>
              <div className="space-y-3 mb-6">
                {priorities.map((priority, index) => (
                  <div
                    key={priority.id}
                    className="flex items-center gap-3 p-4 bg-neutral-50 rounded border border-neutral-200"
                  >
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => movePriority(index, 'up')}
                        disabled={index === 0}
                        className="text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        onClick={() => movePriority(index, 'down')}
                        disabled={index === priorities.length - 1}
                        className="text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronDown size={16} />
                      </button>
                    </div>
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: priority.color }}
                    />
                    <p className="flex-1 text-neutral-800">{priority.name}</p>
                    <button
                      onClick={() => removePriority(priority.id)}
                      className="text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mb-6">
                <input
                  type="text"
                  value={newPriorityName}
                  onChange={(e) => setNewPriorityName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., Innovation, Education, Community Outreach"
                  className="flex-1 px-4 py-3 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:border-transparent"
                />
                <button
                  onClick={addPriority}
                  className="px-4 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors flex items-center gap-2"
                >
                  <Plus size={20} />
                  Add
                </button>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={onBack}
                  className="px-8 py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setIsNaming(false)}
                  disabled={priorities.length === 0}
                  className="px-8 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed"
                >
                  Continue to Weights
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {priorities.map((priority) => (
                  <div key={priority.id} className="flex items-center gap-4">
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: priority.color }}
                    />
                    <p className="flex-1 text-neutral-800">{priority.name}</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={priority.percentage || ''}
                        onChange={(e) => updatePercentage(priority.id, e.target.value)}
                        min="0"
                        max="100"
                        className="w-20 px-3 py-2 border border-neutral-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:border-transparent"
                      />
                      <span className="text-neutral-600">%</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between p-4 bg-neutral-50 rounded border border-neutral-200 mb-6">
                <span className="text-neutral-700">Total</span>
                <span className={`font-medium ${isValid ? 'text-green-600' : 'text-amber-600'}`}>
                  {totalPercentage}%
                </span>
              </div>

              {!isValid && (
                <div className="mb-6">
                  <button
                    onClick={distributeEvenly}
                    className="text-sm text-neutral-600 hover:text-neutral-800 underline"
                  >
                    Distribute evenly
                  </button>
                </div>
              )}

              <div className="flex justify-between">
                <button
                  onClick={() => setIsNaming(true)}
                  className="px-8 py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors"
                >
                  Back to Names
                </button>
                <button
                  onClick={onNext}
                  disabled={!isValid}
                  className="px-8 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </>
          )}
        </div>

        <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          Step 2 of 6
        </div>
      </div>
    </div>
  );
}
