import { useState } from 'react';
import { Upload, FileText, PieChart, BarChart3, CheckCircle, XCircle } from 'lucide-react';
import { Transaction, NonNegotiable, Priority } from '../types';
import { parseCSV, normalizeTransactions, generateSampleData } from '../utils/csvParser';
import { smartCategorizeTransactions } from '../utils/smartCategorizer';

interface StepFourProps {
  transactions: Transaction[];
  nonNegotiables: NonNegotiable[];
  priorities: Priority[];
  onUpdate: (transactions: Transaction[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepFour({
  transactions,
  nonNegotiables,
  priorities,
  onUpdate,
  onNext,
  onBack,
}: StepFourProps) {
  const [view, setView] = useState<'category' | 'vendor'>('category');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setUploadStatus('idle');
    setUploadMessage('');

    try {
      const text = await file.text();
      const rows = parseCSV(text);

      if (rows.length === 0) {
        setUploadStatus('error');
        setUploadMessage('No valid data found in CSV file. Please check the format.');
        setIsProcessing(false);
        return;
      }

      const normalized = normalizeTransactions(rows, nonNegotiables);

      if (normalized.length === 0) {
        setUploadStatus('error');
        setUploadMessage('Could not parse transactions. Please ensure your CSV has Date, Description, and Amount (or Debit/Credit) columns.');
        setIsProcessing(false);
        return;
      }

      const categorized = smartCategorizeTransactions(normalized, priorities);
      onUpdate(categorized);
      setUploadStatus('success');
      setUploadMessage(`Successfully loaded ${categorized.length} transactions from ${file.name}`);
      setIsProcessing(false);
    } catch (error) {
      setUploadStatus('error');
      setUploadMessage('Failed to process file. Please ensure it is a valid CSV.');
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'text/csv') {
      handleFileUpload(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    e.target.value = '';
  };

  const handleSampleData = () => {
    const sampleTransactions = generateSampleData(nonNegotiables, priorities);
    onUpdate(sampleTransactions);
  };

  const totalSpend = transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const nonNegotiableSpend = transactions
    .filter(t => t.isNonNegotiable)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const discretionarySpend = totalSpend - nonNegotiableSpend;

  const categoryTotals: { [key: string]: number } = {};
  transactions
    .filter(t => !t.isNonNegotiable)
    .forEach(t => {
      const cat = t.category || 'Uncategorized';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Math.abs(t.amount);
    });

  const vendorTotals: { [key: string]: number } = {};
  transactions
    .filter(t => !t.isNonNegotiable)
    .forEach(t => {
      const vendor = t.vendor || 'Unknown';
      vendorTotals[vendor] = (vendorTotals[vendor] || 0) + Math.abs(t.amount);
    });

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const sortedVendors = Object.entries(vendorTotals).sort((a, b) => b[1] - a[1]).slice(0, 10);

  if (transactions.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
            <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-2">Reveal Actual Spending</h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-8 font-light">
              Upload your transaction data or use sample data to see where money is actually going.
            </p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                isDragging
                  ? 'border-neutral-400 bg-neutral-50'
                  : 'border-neutral-300 hover:border-neutral-400'
              }`}
            >
              <Upload className="mx-auto mb-4 text-neutral-400" size={48} />
              <p className="text-neutral-700 mb-2">Drop CSV file here or click to upload</p>
              <p className="text-sm text-neutral-500 mb-4">
                Files are processed locally and never stored externally
              </p>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileInput}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-block px-6 py-2 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors cursor-pointer disabled:bg-neutral-400 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Choose File'}
              </label>
            </div>

            {uploadStatus === 'success' && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                <p className="text-green-800 text-sm">{uploadMessage}</p>
              </div>
            )}

            {uploadStatus === 'error' && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <XCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <p className="text-red-800 text-sm">{uploadMessage}</p>
              </div>
            )}

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-neutral-500">or</span>
              </div>
            </div>

            <button
              onClick={handleSampleData}
              className="w-full py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2"
            >
              <FileText size={20} />
              Use Sample Data
            </button>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={onBack}
              className="px-8 py-3 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors"
            >
              Back
            </button>
            <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">Step 4 of 6</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 px-6 py-12">
      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-light text-neutral-800 dark:text-neutral-100 mb-6">Your Actual Spending</h2>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">Total Spend</p>
              <p className="text-3xl font-light text-neutral-800">
                ${totalSpend.toLocaleString()}
              </p>
            </div>
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">Non-Negotiables</p>
              <p className="text-3xl font-light text-neutral-800">
                ${nonNegotiableSpend.toLocaleString()}
              </p>
            </div>
            <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">Discretionary Spend</p>
              <p className="text-3xl font-light text-neutral-800">
                ${discretionarySpend.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setView('category')}
              className={`flex-1 py-3 rounded flex items-center justify-center gap-2 transition-colors ${
                view === 'category'
                  ? 'bg-neutral-800 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <PieChart size={18} />
              By Category
            </button>
            <button
              onClick={() => setView('vendor')}
              className={`flex-1 py-3 rounded flex items-center justify-center gap-2 transition-colors ${
                view === 'vendor'
                  ? 'bg-neutral-800 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <BarChart3 size={18} />
              By Vendor
            </button>
          </div>

          {view === 'category' ? (
            <div className="space-y-3">
              {sortedCategories.map(([category, amount]) => {
                const percentage = (amount / discretionarySpend) * 100;
                const priority = priorities.find(p => p.name === category);
                const color = priority?.color || '#94A3B8';

                return (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-neutral-700">{category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-neutral-800 font-medium mr-3">
                          ${amount.toLocaleString()}
                        </span>
                        <span className="text-neutral-500 text-sm">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-neutral-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {sortedVendors.map(([vendor, amount]) => {
                const percentage = (amount / discretionarySpend) * 100;

                return (
                  <div key={vendor}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-neutral-700">{vendor}</span>
                      <div className="text-right">
                        <span className="text-neutral-800 font-medium mr-3">
                          ${amount.toLocaleString()}
                        </span>
                        <span className="text-neutral-500 text-sm">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-neutral-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-neutral-400 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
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
          <div className="text-center text-sm text-neutral-500 dark:text-neutral-400">Step 4 of 6</div>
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
