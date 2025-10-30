import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="fixed top-6 right-6 z-50">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700 p-1 flex gap-1">
        <button
          onClick={() => setTheme('light')}
          className={`p-2 rounded transition-colors ${
            theme === 'light'
              ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'
          }`}
          title="Light mode"
        >
          <Sun size={18} />
        </button>
        <button
          onClick={() => setTheme('dark')}
          className={`p-2 rounded transition-colors ${
            theme === 'dark'
              ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'
          }`}
          title="Dark mode"
        >
          <Moon size={18} />
        </button>
        <button
          onClick={() => setTheme('system')}
          className={`p-2 rounded transition-colors ${
            theme === 'system'
              ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'
          }`}
          title="System mode"
        >
          <Monitor size={18} />
        </button>
      </div>
    </div>
  );
}
