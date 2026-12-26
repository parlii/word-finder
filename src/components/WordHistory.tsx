import { useEffect, useState } from 'react';
import { WordHistoryItem, clearHistory, getHistory } from '@/lib/history';

interface WordHistoryProps {
  refreshTrigger?: boolean;
  onSelectWord: (description: string, language: string, completion?: string) => void;
  isModal?: boolean;
  onClose?: () => void;
}

const WordHistory: React.FC<WordHistoryProps> = ({ refreshTrigger, onSelectWord, isModal = false, onClose }) => {
  const [history, setHistory] = useState<WordHistoryItem[]>([]);

  // Read after mounting, since the server has no access to browser storage
  useEffect(() => {
    setHistory(getHistory());
  }, [refreshTrigger]);

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  // Handle word selection and close modal if in modal mode
  const handleSelectWord = (description: string, language: string, completion?: string) => {
    onSelectWord(description, language, completion);
    if (isModal && onClose) {
      onClose();
    }
  };

  const containerClasses = isModal
    ? "fixed inset-0 z-50 flex items-start justify-center bg-navy bg-opacity-80 pt-4 px-4 overflow-y-auto"
    : "w-full max-w-md";

  const contentClasses = isModal
    ? "w-full max-w-md flex flex-col rounded-lg shadow-xl"
    : "w-full";

  return (
    <div className={containerClasses}>
      <div className={contentClasses}>
        <div className="bg-dark rounded-t-lg p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-accent font-chillax tracking-wide uppercase">HISTORY</h2>
          <div className="flex gap-2">
            <button
              onClick={handleClearHistory}
              className="px-4 py-2 rounded-lg bg-navy text-white hover:bg-opacity-90 transition-all shadow-sm font-chillax font-semibold"
              disabled={history.length === 0}
            >
              Clear
            </button>
            {isModal && onClose && (
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-medium text-white hover:bg-opacity-90 transition-all shadow-sm font-chillax font-semibold"
              >
                Close
              </button>
            )}
          </div>
        </div>
        <div className="bg-medium p-5 rounded-b-lg shadow-md max-h-[500px] overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-center text-white font-satoshi">No history yet</p>
          ) : (
            <ul className="space-y-2">
              {history.map((item, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleSelectWord(item.description, item.language, item.completion)}
                    className="w-full text-left p-3 rounded-lg bg-dark text-white hover:bg-opacity-80 transition-all font-satoshi"
                  >
                    <div className="font-chillax font-semibold">{item.word}</div>
                    <div className="text-sm text-white/80 truncate">{item.description}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default WordHistory;