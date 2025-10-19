import { Search, Lock, Globe, Share2, Trash2 } from 'lucide-react';

interface Snippet {
  id: string;
  title: string;
  code: string;
  language: string;
  feature: string;
  result: string;
  tags: string[];
  isPrivate: boolean;
  timestamp: string;
  userId?: string;
}

interface CodeLibraryProps {
  snippets: Snippet[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onLoad: (snippet: Snippet) => void;
  onDelete: (id: string) => void;
  onShare: (snippet: Snippet) => void;
}

export const CodeLibrary = ({
  snippets,
  searchQuery,
  setSearchQuery,
  onLoad,
  onDelete,
  onShare
}: CodeLibraryProps) => {
  const filteredSnippets = snippets.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="mb-6 bg-glass-bg backdrop-blur-lg rounded-xl p-6 border border-glass-border">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-foreground text-2xl font-bold">Code Library</h2>
        <div className="flex gap-3 items-center">
          <div className="relative">
            <Search className="w-5 h-5 text-muted-foreground absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search snippets..."
              className="pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSnippets.map((snippet) => (
          <div
            key={snippet.id}
            className="bg-muted/50 border border-border rounded-lg p-4 hover:bg-muted transition-all group"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-foreground font-semibold mb-1">{snippet.title}</h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground uppercase">{snippet.language}</span>
                  {snippet.isPrivate ? (
                    <Lock className="w-3 h-3 text-muted-foreground" />
                  ) : (
                    <Globe className="w-3 h-3 text-accent" />
                  )}
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onShare(snippet)}
                  className="p-1 hover:bg-primary/20 rounded"
                  aria-label="Share snippet"
                >
                  <Share2 className="w-4 h-4 text-muted-foreground hover:text-primary" />
                </button>
                <button
                  onClick={() => onDelete(snippet.id)}
                  className="p-1 hover:bg-destructive/20 rounded"
                  aria-label="Delete snippet"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            </div>

            <pre className="text-muted-foreground text-xs mb-3 overflow-hidden line-clamp-3 font-mono">
              {snippet.code}
            </pre>

            <div className="flex flex-wrap gap-1 mb-3">
              {snippet.tags.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-primary/20 text-primary text-xs rounded">
                  #{tag}
                </span>
              ))}
            </div>

            <button
              onClick={() => onLoad(snippet)}
              className="w-full px-3 py-2 bg-gradient-to-r from-secondary to-primary text-primary-foreground text-sm font-semibold rounded hover:shadow-lg hover:shadow-primary/20 transition-all"
            >
              Load Snippet
            </button>
          </div>
        ))}
      </div>

      {filteredSnippets.length === 0 && (
        <p className="text-muted-foreground text-center py-8">No snippets found</p>
      )}
    </div>
  );
};
