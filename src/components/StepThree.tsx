import { Priority, NonNegotiable } from '../types';

interface StepThreeProps {
  priorities: Priority[];
  nonNegotiables: NonNegotiable[];
  onNext: () => void;
  onBack: () => void;
}

export default function StepThree({ priorities, nonNegotiables, onNext, onBack }: StepThreeProps) {
  const totalNonNegotiables = nonNegotiables.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-4xl">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Your Perfect World</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-8 font-light">
            This is how discretionary funds should ideally be distributed, after covering essentials.
          </p>

          <div className="mb-8">
            <div className="flex h-16 rounded-lg overflow-hidden shadow-sm mb-4">
              {priorities.map((priority) => (
                <div
                  key={priority.id}
                  className="relative group cursor-pointer transition-all hover:opacity-90"
                  style={{
                    backgroundColor: priority.color,
                    width: `${priority.percentage}%`,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-sm font-medium px-2 text-center">
                      {priority.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {priorities.map((priority) => (
                <div key={priority.id} className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: priority.color }}
                  />
                  <span className="text-neutral-700 flex-1">{priority.name}</span>
                  <span className="text-neutral-600 font-medium">{priority.percentage}%</span>
                </div>
              ))}
            </div>

            {totalNonNegotiables > 0 && (
              <div className="border-t border-neutral-200 pt-6">
                <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-4">
                  Your Foundation (Non-Negotiables)
                </h3>
                <div className="bg-neutral-100 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-3">
                    {nonNegotiables.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span className="text-neutral-700">{item.label}</span>
                        {item.amount && (
                          <span className="text-neutral-600">
                            ${item.amount.toLocaleString()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-neutral-300 mt-3 pt-3 flex justify-between">
                    <span className="text-neutral-800 font-medium">Total Foundation</span>
                    <span className="text-neutral-800 font-medium">
                      ${totalNonNegotiables.toLocaleString()}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-neutral-500 mt-3 italic">
                  These costs remain fixed. Your priority percentages apply to remaining funds.
                </p>
              </div>
            )}
          </div>

          <div className="bg-neutral-50 rounded-lg p-6 mb-8 border border-neutral-200">
            <p className="text-neutral-700 leading-relaxed">
              This chart represents your ideal allocation. In the next step, you'll see how your
              actual spending compares to this vision.
            </p>
          </div>

          <div className="flex justify-between">
            <button
              onClick={onBack}
              className="px-8 py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={onNext}
              className="px-8 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors"
            >
              Continue
            </button>
          </div>
        </div>

        <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          Step 3 of 6
        </div>
      </div>
    </div>
  );
}
