import { useState, useEffect } from 'react';
import { TocItem } from '../types';
import { BookOpen } from 'lucide-react';

interface TableOfContentsProps {
  headings: TocItem[];
  onSelect?: () => void;
  content: string; // to re-trigger observer on document change
}

export function TableOfContents({ headings, onSelect, content }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const headingElements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headingElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          const topVisible = visibleEntries.reduce((prev, current) => {
            return (prev.boundingClientRect.top < current.boundingClientRect.top) ? prev : current;
          });
          setActiveId(topVisible.target.id);
        }
      },
      {
        rootMargin: '-100px 0px -70% 0px',
        threshold: 0,
      }
    );

    headingElements.forEach((el) => observer.observe(el));

    return () => {
      headingElements.forEach((el) => observer.unobserve(el));
    };
  }, [headings, content]);

  const handleScrollTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
      if (onSelect) {
        onSelect();
      }
    }
  };

  if (headings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 rounded-2xl bg-white/10">
        <BookOpen className="h-4 w-4 text-slate-400 mb-2" />
        <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
          No headings found in this document. Add markdown headers to see the page outline.
        </p>
      </div>
    );
  }

  return (
    <nav className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-slate-400 dark:text-slate-500 font-sans">
          On This Page
        </h3>
        <span className="text-[9px] bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full font-mono text-slate-500 dark:text-slate-400 font-bold">
          {headings.length} OUTLINES
        </span>
      </div>

      <div className="space-y-3.5 max-h-[calc(100vh-320px)] overflow-y-auto pr-1 scrollbar-thin">
        {headings.map((item) => {
          const isActive = activeId === item.id;
          
          let depthPadding = "pl-4";
          if (item.level === 2) {
            depthPadding = "pl-6";
          } else if (item.level === 3) {
            depthPadding = "pl-8";
          } else if (item.level >= 4) {
            depthPadding = "pl-10";
          }

          return (
            <a
              id={`toc-link-${item.id}`}
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleScrollTo(e, item.id)}
              className={`
                block text-[13px] font-medium leading-relaxed transition-all duration-200 border-l-2 py-0.5 cursor-pointer
                ${depthPadding}
                ${isActive 
                  ? 'text-[#1D1D1B] dark:text-[#F4F0EA] border-[#1D1D1B] dark:border-[#F4F0EA] font-semibold' 
                  : 'text-gray-400 hover:text-black dark:text-gray-500 dark:hover:text-[#F4F0EA] border-transparent'
                }
              `}
            >
              <span className="truncate block">{item.text}</span>
            </a>
          );
        })}
      </div>

      {/* Elegant Editorial Tip box */}
      <div className="p-4 bg-orange-100/30 dark:bg-orange-950/10 rounded-2xl border border-orange-200/20 dark:border-orange-500/10 transition-all">
        <p className="text-[10px] font-bold text-orange-800 dark:text-orange-400 uppercase tracking-widest mb-1">
          Reading Tip
        </p>
        <p className="text-xs text-orange-700/80 dark:text-orange-300/80 leading-relaxed italic font-serif">
          Click any heading outline item to perform smooth scrolling instantly. Fully offline responsive.
        </p>
      </div>
    </nav>
  );
}
