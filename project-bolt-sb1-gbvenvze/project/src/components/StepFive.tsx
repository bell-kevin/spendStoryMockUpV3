import { useMemo } from 'react';
import { Transaction, Priority } from '../types';

interface StepFiveProps {
  transactions: Transaction[];
  priorities: Priority[];
  onNext: () => void;
  onBack: () => void;
}

export default function StepFive({ transactions, priorities, onNext, onBack }: StepFiveProps) {
  const alignmentData = useMemo(() => {
    const discretionaryTransactions = transactions.filter(t => !t.isNonNegotiable);
    const totalDiscretionary = discretionaryTransactions.reduce(
      (sum, t) => sum + Math.abs(t.amount),
      0
    );

    const actualSpend: { [key: string]: number } = {};
    discretionaryTransactions.forEach(t => {
      const cat = t.category || 'Uncategorized';
      actualSpend[cat] = (actualSpend[cat] || 0) + Math.abs(t.amount);
    });

    const actualPercentages: { [key: string]: number } = {};
    Object.entries(actualSpend).forEach(([cat, amount]) => {
      actualPercentages[cat] = (amount / totalDiscretionary) * 100;
    });

    let totalDifference = 0;
    const misalignments: { category: string; difference: number; ideal: number; actual: number }[] = [];

    priorities.forEach(p => {
      const ideal = p.percentage;
      const actual = actualPercentages[p.name] || 0;
      const difference = Math.abs(ideal - actual);
      totalDifference += difference;

      if (difference > 1) {
        misalignments.push({
          category: p.name,
          difference,
          ideal,
          actual,
        });
      }
    });

    const alignmentScore = Math.max(0, 100 - totalDifference / 2);

    return {
      score: alignmentScore,
      misalignments: misalignments.sort((a, b) => b.difference - a.difference),
      actualPercentages,
      totalDiscretionary,
    };
  }, [transactions, priorities]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-orange-600';
  };

  const getScoreDescription = (score: number) => {
    if (score >= 80) return 'Strong alignment';
    if (score >= 60) return 'Moderate alignment';
    if (score >= 40) return 'Some misalignment';
    return 'Significant misalignment';
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 px-6 py-12">
      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Measure Alignment</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-8 font-light">
            How closely does your discretionary spending reflect your stated priorities?
          </p>

          <div className="bg-neutral-50 rounded-lg p-8 border border-neutral-200 mb-8 text-center">
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3 uppercase tracking-wide">
              Alignment Score
            </p>
            <p className={`text-6xl font-light mb-3 ${getScoreColor(alignmentData.score)}`}>
              {Math.round(alignmentData.score)}%
            </p>
            <p className="text-neutral-600 italic">{getScoreDescription(alignmentData.score)}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4">Your Ideal</h3>
              <div className="space-y-3">
                {priorities.map(p => (
                  <div key={p.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-neutral-700">{p.name}</span>
                    </div>
                    <span className="text-neutral-800 font-medium">{p.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-4">Your Reality</h3>
              <div className="space-y-3">
                {priorities.map(p => {
                  const actual = alignmentData.actualPercentages[p.name] || 0;
                  const difference = Math.abs(p.percentage - actual);
                  const isOver = actual > p.percentage;

                  return (
                    <div key={p.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="text-neutral-700">{p.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-neutral-800 font-medium">
                          {actual.toFixed(1)}%
                        </span>
                        {difference > 1 && (
                          <span
                            className={`ml-2 text-xs ${
                              isOver ? 'text-amber-600' : 'text-neutral-500'
                            }`}
                          >
                            {isOver ? '+' : '-'}
                            {difference.toFixed(1)}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {alignmentData.misalignments.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-100 mb-3">
                Areas of Misalignment
              </h3>
              <div className="space-y-2">
                {alignmentData.misalignments.map((m, idx) => (
                  <p key={idx} className="text-neutral-700">
                    <span className="font-medium">{m.category}:</span>{' '}
                    {m.actual > m.ideal ? (
                      <>
                        Spending is <span className="font-medium">{m.difference.toFixed(1)}%</span>{' '}
                        higher than ideal
                      </>
                    ) : (
                      <>
                        Spending is <span className="font-medium">{m.difference.toFixed(1)}%</span>{' '}
                        lower than ideal
                      </>
                    )}
                  </p>
                ))}
              </div>
            </div>
          )}

          {alignmentData.score >= 80 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <p className="text-neutral-700 leading-relaxed">
                Your spending closely reflects your stated priorities. This suggests your
                financial decisions are well-aligned with your values.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={onBack}
            className="px-8 py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors"
          >
            Back
          </button>
          <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">Step 5 of 6</div>
          <button
            onClick={onNext}
            className="px-8 py-3 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
