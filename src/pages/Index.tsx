import { useState, useEffect } from 'react';
import { Code, Bug, Zap, Languages, Lightbulb, FileText } from 'lucide-react';
import { collection, addDoc, deleteDoc, doc, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { FeatureButton } from '@/components/FeatureButton';
import { CodeInput } from '@/components/CodeInput';
import { CodeOutput } from '@/components/CodeOutput';
import { CodeLibrary } from '@/components/CodeLibrary';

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

const Index = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [targetLanguage, setTargetLanguage] = useState('python');
  const [style, setStyle] = useState('detailed');
  const [feature, setFeature] = useState('comment');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const apiKey = 'AIzaSyAdgLqeOrJ1Lr9rSY9blByBL3syUG7a7dA';
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [savedSnippets, setSavedSnippets] = useState<Snippet[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [snippetTags, setSnippetTags] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { toast } = useToast();

  const features = [
    { id: 'comment', icon: Code, label: 'Add Comments', color: 'bg-secondary' },
    { id: 'bugs', icon: Bug, label: 'Find Bugs', color: 'bg-destructive' },
    { id: 'optimize', icon: Zap, label: 'Optimize', color: 'bg-primary' },
    { id: 'translate', icon: Languages, label: 'Translate Code', color: 'bg-accent' },
    { id: 'insights', icon: Lightbulb, label: 'Code Insights', color: 'bg-primary/80' },
  ];

  useEffect(() => {
    loadSnippets();
  }, []);

  const loadSnippets = async () => {
    try {
      const q = query(
        collection(db, 'snippets'),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const snippets: Snippet[] = [];
      querySnapshot.forEach((doc) => {
        snippets.push({ id: doc.id, ...doc.data() } as Snippet);
      });
      setSavedSnippets(snippets);
    } catch (err) {
      console.error('Error loading snippets:', err);
      toast({
        title: "Error",
        description: "Failed to load snippets from database",
        variant: "destructive"
      });
    }
  };

  const generateComment = async (codeInput: string) => {
  const prompt = `
You are a senior ${language} developer and code reviewer.

Task: Add clean, concise, and inline comments to the following ${language} code.

🧩 Guidelines:
1. Write only the code with inline comments.
2. Each comment should be short (1–2 lines) and describe *what* or *why*, not *how*.
3. Use standard ${language} comment syntax (e.g., "#" for Python, "//" for JS).
4. Do NOT explain code before or after.
5. Do NOT include markdown, code fences (\`\`\`), or extra text.
6. Keep formatting and indentation identical to the input code.

Code to comment:
${codeInput}
  `;

  return await callGeminiAPI(prompt);
};


  const explainCode = async (codeInput: string) => {
    const prompt = `Explain this ${language} code in simple terms. Include:\n1. What it does\n2. How it works\n3. Key concepts used\n\nCode:\n${codeInput}`;
    return await callGeminiAPI(prompt);
  };

 const findBugs = async (codeInput: string) => {
  const prompt = `
You are a precise code reviewer. Analyze the following ${language} code for bugs and improvements.

--- CODE START ---
${codeInput}
--- CODE END ---

Respond ONLY as plain text, following this **exact format** (no markdown, no backticks, no extra text):

🐞 Bugs Found:
- [Clearly list logical, syntax, or runtime issues — or say "✅ No bugs found."]

💡 Suggested Fixes:
- [Provide fixes or improved code directly — without using code blocks or markdown symbols like \`\`\`. If code is included, indent it with 2 spaces per line instead.]
`;

  return await callGeminiAPI(prompt);
};



 const optimizeCode = async (codeInput: string) => {
  const prompt = `
  You are a professional code optimization expert.

  Analyze and optimize the following ${language} code.

  --- CODE START ---
  ${codeInput}
  --- CODE END ---

  Respond ONLY in plain text format (no markdown, no JSON, no code fences).
  Follow this exact structure and be concise:

  ⚙️ OPTIMIZATION STATUS:
  - (State "Already optimized" or "Optimized for better performance")

  🧠 OPTIMIZED CODE:
  (Show the optimized code clearly, or say "Code is already optimal")

  ⏱ TIME COMPLEXITY:
  - Before: O(?)
  - After: O(?)

  💾 SPACE COMPLEXITY:
  - Before: O(?)
  - After: O(?)

  🔍 KEY IMPROVEMENTS:
  - (List 2–3 key improvements, or explain briefly why no changes were made)
  `;

  return await callGeminiAPI(prompt);
};


 const translateCode = async (codeInput: string) => {
  const prompt = `
You are a code translator. Translate the following ${language} code to ${targetLanguage}. 
Output ONLY the translated code — no explanations, comments, or markdown formatting.
Just return clean, runnable code.

${codeInput}
`;

  return await callGeminiAPI(prompt);
};

const CodeInsight = async (codeInput: string) => {
  const prompt = `
You are a professional technical writer. Generate clean, structured documentation for the following ${language} code.

--- CODE START ---
${codeInput}
--- CODE END ---

Respond ONLY as plain text (no markdown, no backticks, no special characters).
Keep it concise, clear, and visually neat for direct display in a textarea.
Use consistent spacing and indentation.

Follow this exact format:

OVERVIEW:
(Short, 2–3 line summary of what this code does)

FUNCTIONS / METHODS:
(If applicable, list functions in this format)
- Function Name: 
- Parameters:
- Returns:
- Description:

USAGE EXAMPLE:
(Show a short, clear example — use indentation, not code blocks)

DEPENDENCIES:
(List any libraries or external modules used)

NOTES & CONSIDERATIONS:
(Write short bullet-like sentences for clarity — 1 per line)
- Note 1
- Note 2
- Note 3

Keep the tone professional, factual, and consistent.
If there are no functions, clearly mention "No functions or methods in this code".
`;

  return await callGeminiAPI(prompt);
};

  const callGeminiAPI = async (prompt: string) => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.candidates[0].content.parts[0].text;
  };

  const handleGenerate = async () => {
    if (!code.trim()) {
      setError('Please enter some code');
      toast({
        title: "Error",
        description: "Please enter some code to analyze",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      let output;
      switch (feature) {
        case 'comment':
          output = await generateComment(code);
          break;
        case 'explain':
          output = await explainCode(code);
          break;
        case 'bugs':
          output = await findBugs(code);
          break;
        case 'optimize':
          output = await optimizeCode(code);
          break;
        case 'translate':
          output = await translateCode(code);
          break;
        case 'insights':
          output = await CodeInsight(code);
          break;
        default:
          output = 'Unknown feature';
      }

      setResult(output);
      toast({
        title: "Success!",
        description: "Code analysis completed"
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate. Check your API key and try again.';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveToFirebase = async () => {
    if (!snippetTitle.trim()) {
      setError('Please enter a title for your snippet');
      toast({
        title: "Error",
        description: "Please enter a title for your snippet",
        variant: "destructive"
      });
      return;
    }

    try {
      const newSnippet = {
        title: snippetTitle,
        code,
        language,
        feature,
        result,
        tags: snippetTags.split(',').map(t => t.trim()).filter(t => t),
        isPrivate,
        timestamp: new Date().toISOString()
      };

      await addDoc(collection(db, 'snippets'), newSnippet);
      await loadSnippets();
      
      toast({
        title: "Success!",
        description: "Snippet saved successfully"
      });
      
      setSnippetTitle('');
      setSnippetTags('');
    } catch (err) {
      console.error('Error saving snippet:', err);
      toast({
        title: "Error",
        description: "Failed to save snippet",
        variant: "destructive"
      });
    }
  };

  const deleteSnippet = async (id: string) => {
    if (confirm('Delete this snippet?')) {
      try {
        await deleteDoc(doc(db, 'snippets', id));
        await loadSnippets();
        toast({
          title: "Success",
          description: "Snippet deleted successfully"
        });
      } catch (err) {
        console.error('Error deleting snippet:', err);
        toast({
          title: "Error",
          description: "Failed to delete snippet",
          variant: "destructive"
        });
      }
    }
  };

  const loadSnippet = (snippet: Snippet) => {
    setCode(snippet.code);
    setLanguage(snippet.language);
    setFeature(snippet.feature);
    setResult(snippet.result);
    setShowLibrary(false);
    toast({
      title: "Loaded",
      description: `Snippet "${snippet.title}" loaded successfully`
    });
  };

  const shareSnippet = (snippet: Snippet) => {
    const shareUrl = `${window.location.origin}/snippet/${snippet.id}`;
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Link Copied!",
      description: "Share link copied to clipboard"
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Copied!",
      description: "Result copied to clipboard"
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-[hsl(266_60%_20%)] to-background p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2 bg-clip-text text-transparent bg-gradient-to-r from-secondary to-primary">
              AI Code Assistant Pro
            </h1>
            <p className="text-muted-foreground">Powered by Google Gemini AI + Firebase</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLibrary(!showLibrary)}
              className="px-4 py-2 bg-glass-bg hover:bg-muted rounded-lg transition-all flex items-center gap-2 text-foreground border border-glass-border"
            >
              <FileText className="w-5 h-5" />
              Library ({savedSnippets.length})
            </button>
          </div>
        </header>

        {showLibrary && (
          <CodeLibrary
            snippets={savedSnippets}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onLoad={loadSnippet}
            onDelete={deleteSnippet}
            onShare={shareSnippet}
          />
        )}

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {features.map(({ id, icon, label, color }) => (
            <FeatureButton
              key={id}
              id={id}
              icon={icon}
              label={label}
              color={color}
              isActive={feature === id}
              onClick={() => setFeature(id)}
            />
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <CodeInput
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            style={style}
            setStyle={setStyle}
            targetLanguage={targetLanguage}
            setTargetLanguage={setTargetLanguage}
            feature={feature}
            loading={loading}
            onGenerate={handleGenerate}
            featureLabel={features.find(f => f.id === feature)?.label || ''}
          />

          <CodeOutput
            result={result}
            loading={loading}
            error={error}
            copied={copied}
            onCopy={copyToClipboard}
            snippetTitle={snippetTitle}
            setSnippetTitle={setSnippetTitle}
            snippetTags={snippetTags}
            setSnippetTags={setSnippetTags}
            isPrivate={isPrivate}
            setIsPrivate={setIsPrivate}
            onSave={saveToFirebase}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
