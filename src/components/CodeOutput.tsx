import { FileText, Copy, Check, AlertCircle } from 'lucide-react';

interface CodeOutputProps {
  result: string;
  loading: boolean;
  error: string;
  copied: boolean;
  onCopy: () => void;
  snippetTitle: string;
  setSnippetTitle: (title: string) => void;
  snippetTags: string;
  setSnippetTags: (tags: string) => void;
  isPrivate: boolean;
  setIsPrivate: (isPrivate: boolean) => void;
  onSave: () => void;
}

export const CodeOutput = ({
  result,
  loading,
  error,
  copied,
  onCopy,
  snippetTitle,
  setSnippetTitle,
  snippetTags,
  setSnippetTags,
  isPrivate,
  setIsPrivate,
  onSave
}: CodeOutputProps) => {
  return (
    <div className="bg-glass-bg backdrop-blur-lg rounded-xl p-6 border border-glass-border">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-foreground text-xl font-bold flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Result
        </h2>
        {result && (
          <button
            onClick={onCopy}
            className="px-3 py-2 bg-muted hover:bg-muted/80 rounded-lg transition-all flex items-center gap-2 text-foreground text-sm"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-4 bg-destructive/20 border border-destructive/50 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive-foreground flex-shrink-0 mt-0.5" />
          <p className="text-destructive-foreground text-sm">{error}</p>
        </div>
      )}

      <div className="bg-muted border border-border rounded-lg p-4 h-64 overflow-y-auto mb-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : result ? (
          <pre className="text-foreground text-sm whitespace-pre-wrap font-mono">{result}</pre>
        ) : (
          <p className="text-muted-foreground text-center mt-20">
            Your result will appear here...
          </p>
        )}
      </div>

      {result && (
        <div className="space-y-3 pt-4 border-t border-border">
          <h3 className="text-foreground font-semibold text-sm">Save to Library</h3>
          <input
            type="text"
            value={snippetTitle}
            onChange={(e) => setSnippetTitle(e.target.value)}
            placeholder="Snippet title..."
            className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            type="text"
            value={snippetTags}
            onChange={(e) => setSnippetTags(e.target.value)}
            placeholder="Tags (comma separated)..."
            className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-foreground text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              Private
            </label>
          </div>
          <button
            onClick={onSave}
            className="w-full px-4 py-2 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold rounded-lg transition-all"
          >
            Save to Cloud
          </button>
        </div>
      )}
    </div>
  );
};
