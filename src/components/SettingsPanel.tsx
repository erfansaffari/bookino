import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { validateApiKey } from '../services/geminiAPI';

export function SettingsPanel() {
  const { settings, updateSettings } = useStore();
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const [isValidating, setIsValidating] = useState(false);
  const [validationMessage, setValidationMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setApiKey(settings.geminiApiKey);
  }, [settings.geminiApiKey]);

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      setValidationMessage({
        type: 'error',
        text: 'Please enter an API key',
      });
      return;
    }

    setIsValidating(true);
    setValidationMessage(null);

    try {
      const result = await validateApiKey(apiKey.trim());

      if (result.isValid) {
        await updateSettings({ geminiApiKey: apiKey.trim() });
        setValidationMessage({
          type: 'success',
          text: 'API key validated and saved successfully!',
        });
      } else {
        // Use the detailed error message from validation
        setValidationMessage({
          type: 'error',
          text: result.error || 'Invalid API key. Please check and try again.',
        });
      }
    } catch (error) {
      setValidationMessage({
        type: 'error',
        text: 'Failed to validate API key. Please try again.',
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 overflow-y-auto">
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>

        {/* Gemini API Key */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Gemini API Key
          </label>
          <div className="space-y-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleSaveApiKey}
              disabled={isValidating}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 text-sm"
            >
              {isValidating ? 'Validating...' : 'Save & Validate'}
            </button>
            {validationMessage && (
              <div
                className={`text-sm p-3 rounded ${
                  validationMessage.type === 'success'
                    ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                }`}
              >
                {validationMessage.text}
              </div>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Get your API key from{' '}
              <a
                href="https://makersuite.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                Google AI Studio
              </a>
            </p>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Reading Settings
          </h3>

          {/* Font Size */}
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Font Size: {settings.fontSize}px
            </label>
            <input
              type="range"
              min="14"
              max="24"
              value={settings.fontSize}
              onChange={(e) =>
                updateSettings({ fontSize: parseInt(e.target.value) })
              }
              className="w-full"
            />
          </div>

          {/* Font Family */}
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Font Family
            </label>
            <select
              value={settings.fontFamily}
              onChange={(e) =>
                updateSettings({ fontFamily: e.target.value as 'serif' | 'sans-serif' })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="serif">Serif</option>
              <option value="sans-serif">Sans Serif</option>
            </select>
          </div>

          {/* Line Height */}
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Line Height: {settings.lineHeight.toFixed(1)}
            </label>
            <input
              type="range"
              min="1.4"
              max="2.0"
              step="0.1"
              value={settings.lineHeight}
              onChange={(e) =>
                updateSettings({ lineHeight: parseFloat(e.target.value) })
              }
              className="w-full"
            />
          </div>

          {/* Theme */}
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'dark', 'sepia'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => updateSettings({ theme })}
                  className={`px-4 py-2 rounded-lg capitalize ${
                    settings.theme === theme
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          {/* Show Translations Toggle */}
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Show Translations
            </label>
            <button
              onClick={() =>
                updateSettings({ showTranslations: !settings.showTranslations })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.showTranslations ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.showTranslations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            About Bookino
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            A reading app for English learners with AI-powered inline Farsi translations.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
            Version 1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}
