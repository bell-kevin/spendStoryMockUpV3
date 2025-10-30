import { useMemo } from 'react';
import { Transaction, Priority, NonNegotiable } from '../types';

interface StepSixProps {
  transactions: Transaction[];
  priorities: Priority[];
  nonNegotiables: NonNegotiable[];
  onRestart: () => void;
}

export default function StepSix({ transactions, priorities, nonNegotiables, onRestart }: StepSixProps) {
  const projectionData = useMemo(() => {
    const discretionaryTransactions = transactions.filter(t => !t.isNonNegotiable);
    const nonNegotiableTransactions = transactions.filter(t => t.isNonNegotiable);

    const totalDiscretionary = discretionaryTransactions.reduce(
      (sum, t) => sum + Math.abs(t.amount),
      0
    );
    const totalNonNegotiable = nonNegotiableTransactions.reduce(
      (sum, t) => sum + Math.abs(t.amount),
      0
    );

    const currentSpend: { [key: string]: number } = {};
    discretionaryTransactions.forEach(t => {
      const cat = t.category || 'Uncategorized';
      currentSpend[cat] = (currentSpend[cat] || 0) + Math.abs(t.amount);
    });

    const idealSpend: { [key: string]: number } = {};
    priorities.forEach(p => {
      idealSpend[p.name] = (totalDiscretionary * p.percentage) / 100;
    });

    const changes: {
      category: string;
      current: number;
      ideal: number;
      change: number;
      color: string;
    }[] = [];

    priorities.forEach(p => {
      const current = currentSpend[p.name] || 0;
      const ideal = idealSpend[p.name];
      const change = ideal - current;

      if (Math.abs(change) > totalDiscretionary * 0.01) {
        changes.push({
          category: p.name,
          current,
          ideal,
          change,
          color: p.color,
        });
      }
    });

    changes.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));

    const currentAlignmentScore = useMemo(() => {
      const actualPercentages: { [key: string]: number } = {};
      Object.entries(currentSpend).forEach(([cat, amount]) => {
        actualPercentages[cat] = (amount / totalDiscretionary) * 100;
      });

      let totalDifference = 0;
      priorities.forEach(p => {
        const ideal = p.percentage;
        const actual = actualPercentages[p.name] || 0;
        totalDifference += Math.abs(ideal - actual);
      });

      return Math.max(0, 100 - totalDifference / 2);
    }, [currentSpend, totalDiscretionary]);

    return {
      totalDiscretionary,
      totalNonNegotiable,
      currentSpend,
      idealSpend,
      changes,
      currentAlignmentScore,
    };
  }, [transactions, priorities]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 px-6 py-12">
      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Full Alignment Model</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-8 font-light">
            What would spending look like if it perfectly matched your priorities?
          </p>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-6">Your Spend Today</h3>
              <div className="space-y-4">
                {priorities.map(p => {
                  const current = projectionData.currentSpend[p.name] || 0;
                  const percentage = (current / projectionData.totalDiscretionary) * 100;

                  return (
                    <div key={p.id}>
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="text-neutral-700 text-sm">{p.name}</span>
                        </div>
                        <span className="text-neutral-600 text-sm">
                          ${current.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full bg-neutral-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: p.color,
                            opacity: 0.6,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-neutral-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-neutral-600">Discretionary Total</span>
                  <span className="text-neutral-800 font-medium">
                    ${projectionData.totalDiscretionary.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Alignment Score</span>
                  <span className="text-neutral-800 font-medium">
                    {Math.round(projectionData.currentAlignmentScore)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border border-green-200">
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-6">Full Alignment</h3>
              <div className="space-y-4">
                {priorities.map(p => {
                  const ideal = projectionData.idealSpend[p.name];

                  return (
                    <div key={p.id}>
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="text-neutral-700 text-sm">{p.name}</span>
                        </div>
                        <span className="text-neutral-600 text-sm">
                          ${ideal.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full bg-green-100 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${p.percentage}%`,
                            backgroundColor: p.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-green-300">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-neutral-600">Discretionary Total</span>
                  <span className="text-neutral-800 font-medium">
                    ${projectionData.totalDiscretionary.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Alignment Score</span>
                  <span className="text-green-600 font-medium">100%</span>
                </div>
              </div>
            </div>
          </div>

          {projectionData.changes.length > 0 && (
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200 mb-8">
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4">
                What Would Need to Change?
              </h3>
              <div className="space-y-3">
                {projectionData.changes.map((change, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div
                      className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: change.color }}
                    />
                    <p className="text-neutral-700 leading-relaxed">
                      {change.change > 0 ? (
                        <>
                          <span className="font-medium">{change.category}</span> would increase by{' '}
                          <span className="font-medium">
                            ${Math.abs(change.change).toLocaleString()}
                          </span>{' '}
                          (from ${change.current.toLocaleString()} to ${change.ideal.toLocaleString()})
                        </>
                      ) : (
                        <>
                          <span className="font-medium">{change.category}</span> would decrease by{' '}
                          <span className="font-medium">
                            ${Math.abs(change.change).toLocaleString()}
                          </span>{' '}
                          (from ${change.current.toLocaleString()} to ${change.ideal.toLocaleString()})
                        </>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {projectionData.totalNonNegotiable > 0 && (
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <p className="text-neutral-700 leading-relaxed mb-3">
                Your non-negotiable expenses (${projectionData.totalNonNegotiable.toLocaleString()}){' '}
                remain unchanged in this model. Full alignment focuses only on how discretionary
                funds are allocated.
              </p>
              <p className="text-neutral-600 italic text-sm">
                This projection shows one possible path forward — a way to bring spending into
                closer harmony with stated values.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <button
            onClick={onRestart}
            className="px-8 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors"
          >
            Start New Analysis
          </button>
        </div>

        <div className="text-center text-sm text-neutral-500 mt-6">Step 6 of 6</div>
      </div>
    </div>
  );
}
