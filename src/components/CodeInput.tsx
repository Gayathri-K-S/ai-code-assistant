import { Code } from 'lucide-react';

interface CodeInputProps {
  code: string;
  setCode: (code: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  style: string;
  setStyle: (style: string) => void;
  targetLanguage: string;
  setTargetLanguage: (lang: string) => void;
  feature: string;
  loading: boolean;
  onGenerate: () => void;
  featureLabel: string;
}

const LANGUAGES = [
  'javascript', 'python', 'java', 'cpp', 'csharp', 
  'go', 'rust', 'typescript', 'php', 'ruby'
];

const STYLES = ['detailed', 'concise', 'beginner'];

export const CodeInput = ({
  code,
  setCode,
  language,
  setLanguage,
  style,
  setStyle,
  targetLanguage,
  setTargetLanguage,
  feature,
  loading,
  onGenerate,
  featureLabel
}: CodeInputProps) => {
  return (
    <div className="bg-glass-bg backdrop-blur-lg rounded-xl p-6 border border-glass-border">
      <h2 className="text-foreground text-xl font-bold mb-4 flex items-center gap-2">
        <Code className="w-5 h-5" />
        Input Code
      </h2>
      
      <div className="flex gap-3 mb-4 flex-wrap">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-4 py-2 bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {LANGUAGES.map(lang => (
            <option key={lang} value={lang}>{lang.toUpperCase()}</option>
          ))}
        </select>

        {feature === 'comment' && (
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="px-4 py-2 bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring capitalize"
          >
            {STYLES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}

        {feature === 'translate' && (
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="px-4 py-2 bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {LANGUAGES.map(lang => (
              <option key={lang} value={lang}>→ {lang.toUpperCase()}</option>
            ))}
          </select>
        )}
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Paste your code here..."
        className="w-full h-64 px-4 py-3 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono text-sm resize-none"
      />

      <button
        onClick={onGenerate}
        disabled={loading}
        className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-secondary to-primary text-primary-foreground font-semibold rounded-lg hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : `Generate ${featureLabel}`}
      </button>
    </div>
  );
};
