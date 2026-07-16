import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  language?: string;
  value: string;
}

export function CodeBlock({ language = 'code', value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code: ', err);
    }
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 shadow-sm transition-all duration-300">
      {/* Code Block Header */}
      <div className="flex h-11 items-center justify-between border-b border-slate-900 bg-slate-900/60 px-4 py-2 text-xs font-mono tracking-wide text-slate-400 select-none">
        <span className="capitalize">{language}</span>
        <button
          id={`copy-btn-${language}`}
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400 animate-in fade-in zoom-in duration-200" />
              <span className="text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 transition-transform group-hover:scale-105" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Text Content */}
      <div className="overflow-x-auto p-4 scrollbar-thin scrollbar-thumb-slate-800">
        <pre className="font-mono text-sm leading-relaxed text-left focus:outline-none">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
}
