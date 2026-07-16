import { useState, useEffect, useMemo, useRef } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Menu, 
  Search, 
  Moon, 
  Sun, 
  ChevronUp, 
  ChevronDown, 
  Edit3, 
  Clock, 
  Calendar, 
  Eye, 
  FileEdit,
  ArrowUpRight,
  List,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen
} from 'lucide-react';

import { BUILT_IN_DOCUMENTS } from './data';
import { DocumentItem, ThemeMode } from './types';
import { 
  calculateReadingTime, 
  extractHeadings, 
  formatDate, 
  generateHeadingId, 
  highlightChildren 
} from './utils';

import { CodeBlock } from './components/CodeBlock';
import { Sidebar } from './components/Sidebar';
import { TableOfContents } from './components/TableOfContents';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('reader-theme') as ThemeMode;
    return saved || 'system';
  });

  // Documents state loaded from LocalStorage
  const [documents, setDocuments] = useState<DocumentItem[]>(() => {
    const saved = localStorage.getItem('reader-documents');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback to default
      }
    }
    return BUILT_IN_DOCUMENTS;
  });

  // Selected document state
  const [selectedId, setSelectedId] = useState<string>(() => {
    const lastOpened = localStorage.getItem('reader-last-opened-id');
    if (lastOpened) {
      // Confirm the file actually exists in our current list
      const savedDocs = localStorage.getItem('reader-documents');
      if (savedDocs) {
        try {
          const parsed = JSON.parse(savedDocs) as DocumentItem[];
          if (parsed.some(d => d.id === lastOpened)) {
            return lastOpened;
          }
        } catch {
          // ignore
        }
      }
    }
    return BUILT_IN_DOCUMENTS[0].id;
  });

  // Editing mode states
  const [isEditing, setIsEditing] = useState(false);
  const [mobileEditTab, setMobileEditTab] = useState<'edit' | 'preview'>('preview');

  // Search states within document
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [totalSearchMatches, setTotalSearchMatches] = useState(0);

  // Responsive Drawer/Sheet toggles
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  // Visual Scroll progress state
  const [scrollProgress, setScrollProgress] = useState(0);

  // Active document resolution
  const activeDoc = useMemo(() => {
    const found = documents.find((doc) => doc.id === selectedId);
    if (found) return found;
    return documents[0] || BUILT_IN_DOCUMENTS[0];
  }, [documents, selectedId]);

  // Document Reading Time
  const readingTime = useMemo(() => {
    return calculateReadingTime(activeDoc.content);
  }, [activeDoc.content]);

  // Extract headings for Table of Contents
  const headings = useMemo(() => {
    return extractHeadings(activeDoc.content);
  }, [activeDoc.content]);

  // Synchronize themes
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (mode: 'light' | 'dark') => {
      if (mode === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      applyTheme(systemTheme);

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    } else {
      applyTheme(theme);
    }
    localStorage.setItem('reader-theme', theme);
  }, [theme]);

  // Sync documents and last opened document to LocalStorage
  useEffect(() => {
    localStorage.setItem('reader-documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('reader-last-opened-id', selectedId);
    // Reset search when switching documents
    setSearchQuery('');
    setIsEditing(false);
    setMobileEditTab('preview');
    // Scroll page back to top smoothly on switch
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedId]);

  // Track window scroll progress for reading indicator
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress((scrollTop / docHeight) * 100);
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedId, isEditing]);

  // Reset active search match index when query changes
  useEffect(() => {
    setActiveSearchIndex(0);
  }, [searchQuery]);

  // Perform search highlighting, match counting, and active element scrolling
  useEffect(() => {
    if (!searchQuery) {
      setTotalSearchMatches(0);
      return;
    }

    // Delay a tiny bit to let React complete rendering the text marks
    const timeoutId = setTimeout(() => {
      const marks = document.querySelectorAll('mark[data-search-match="true"]');
      setTotalSearchMatches(marks.length);

      marks.forEach((mark, index) => {
        if (index === activeSearchIndex) {
          mark.classList.add('active-search-match');
          // Scroll the current highlighted match to the center of the viewport
          mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          mark.classList.remove('active-search-match');
        }
      });
    }, 80);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, activeSearchIndex, selectedId, isEditing, mobileEditTab]);

  // Core Actions
  const handleImportFile = (title: string, content: string) => {
    const newDoc: DocumentItem = {
      id: `custom-${Date.now()}`,
      title,
      content,
      category: 'My Documents',
      createdAt: new Date().toISOString(),
      isBuiltIn: false,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedId(newDoc.id);
    setSidebarOpen(false);
  };

  const handleAddCustomDocument = () => {
    const newDoc: DocumentItem = {
      id: `custom-${Date.now()}`,
      title: 'Untitled Note',
      content: `# Untitled Note\n\nWrite your content here in markdown...`,
      category: 'My Documents',
      createdAt: new Date().toISOString(),
      isBuiltIn: false,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedId(newDoc.id);
    setIsEditing(true);
    setSidebarOpen(false);
  };

  const handleDeleteCustomDocument = (id: string) => {
    const updated = documents.filter((doc) => doc.id !== id);
    setDocuments(updated);
    
    // Fallback if the active file was deleted
    if (selectedId === id && updated.length > 0) {
      setSelectedId(updated[0].id);
    }
  };

  const handleStartEdit = () => {
    if (activeDoc.isBuiltIn) {
      // If editing a template/built-in, clone it into "My Documents" first!
      const clonedId = `custom-clone-${activeDoc.id}-${Date.now()}`;
      const clonedDoc: DocumentItem = {
        ...activeDoc,
        id: clonedId,
        title: `${activeDoc.title} (Custom Copy)`,
        isBuiltIn: false,
        category: 'My Documents',
        createdAt: new Date().toISOString(),
      };
      setDocuments((prev) => [clonedDoc, ...prev]);
      setSelectedId(clonedId);
      setIsEditing(true);
    } else {
      setIsEditing(true);
    }
  };

  const handleContentChange = (newContent: string) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === selectedId) {
          // Dynamic Header Sync: Automatically rename document title in sidebar
          // if they edit the main H1 header line (e.g. # Document Title)
          let title = doc.title;
          const firstH1Match = newContent.match(/^#\s+(.+)$/m);
          if (firstH1Match) {
            title = firstH1Match[1].trim();
          }
          return {
            ...doc,
            content: newContent,
            title,
          };
        }
        return doc;
      })
    );
  };

  const handleNextSearchMatch = () => {
    if (totalSearchMatches > 0) {
      setActiveSearchIndex((prev) => (prev + 1) % totalSearchMatches);
    }
  };

  const handlePrevSearchMatch = () => {
    if (totalSearchMatches > 0) {
      setActiveSearchIndex((prev) => (prev - 1 + totalSearchMatches) % totalSearchMatches);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF7] dark:bg-[#121211] text-[#1D1D1B] dark:text-[#F4F0EA] transition-colors duration-300">
      
      {/* ─── SCROLL PROGRESS INDICATOR ─── */}
      <div 
        className="fixed top-0 left-0 h-[3px] bg-orange-500 dark:bg-orange-400 z-[100] transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* ─── APP TOP NAVIGATION ─── */}
      <header className="sticky top-0 z-40 flex h-16 w-full shrink-0 items-center justify-between border-b border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5 bg-[#FCFAF7]/90 dark:bg-[#121211]/90 backdrop-blur-md px-4 md:px-6">
        
        {/* Mobile Side Menu Trigger */}
        <div className="flex items-center gap-2">
          <button
            id="mobile-sidebar-toggle-btn"
            onClick={() => setSidebarOpen(true)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[#1D1D1B] dark:text-[#F4F0EA] transition-all cursor-pointer"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Desktop Logo Badge */}
          <div className="hidden md:flex items-center gap-2 font-display text-base font-semibold text-[#1D1D1B] dark:text-[#F4F0EA]">
            <BookOpen className="h-4.5 w-4.5 text-orange-600 dark:text-orange-400" />
            <span>Markdown Reader</span>
            <span className="text-[9px] bg-orange-100 dark:bg-orange-950/50 text-orange-850 dark:text-orange-400 px-1.5 py-0.5 rounded font-mono font-bold tracking-wider uppercase ml-1">
              v1.0
            </span>
          </div>
        </div>

        {/* Dynamic Context Control Area (Search and Mode buttons) */}
        <div className="flex items-center gap-2 max-w-xl flex-1 justify-end">
          
          {/* SEARCH BOX FOR READING VIEW */}
          {!isEditing && (
            <div className="relative flex items-center gap-1.5">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 h-3.5 w-3.5 text-slate-450 pointer-events-none" />
                <input
                  id="document-text-search-input"
                  type="text"
                  placeholder="Find in document..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-44 sm:w-56 rounded-xl border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 pl-9 pr-8 bg-transparent text-xs text-[#1D1D1B] dark:text-[#F4F0EA] placeholder-slate-400 dark:placeholder-slate-550 focus:bg-[#FCFAF7] dark:focus:bg-[#121211] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all duration-200 font-sans"
                />
                {searchQuery && (
                  <button
                    id="clear-search-query-btn"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Cycle through matches with visual counters */}
              {searchQuery && totalSearchMatches > 0 && (
                <div className="flex items-center gap-0.5 bg-black/5 dark:bg-white/5 px-1.5 py-1 rounded-lg border border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5 text-[11px] font-mono shrink-0">
                  <span className="text-[#1D1D1B]/60 dark:text-[#F4F0EA]/60 pr-1 font-bold">
                    {activeSearchIndex + 1}/{totalSearchMatches}
                  </span>
                  <button
                    id="prev-search-match-btn"
                    onClick={handlePrevSearchMatch}
                    className="p-1 text-[#1D1D1B]/60 hover:text-[#1D1D1B] dark:text-[#F4F0EA]/60 dark:hover:text-[#F4F0EA] hover:bg-black/5 dark:hover:bg-white/5 rounded cursor-pointer"
                    title="Previous match"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    id="next-search-match-btn"
                    onClick={handleNextSearchMatch}
                    className="p-1 text-[#1D1D1B]/60 hover:text-[#1D1D1B] dark:text-[#F4F0EA]/60 dark:hover:text-[#F4F0EA] hover:bg-black/5 dark:hover:bg-white/5 rounded cursor-pointer"
                    title="Next match"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* EDIT MODE TOGGLE BUTTON */}
          <button
            id="edit-read-toggle-btn"
            onClick={() => {
              if (isEditing) {
                setIsEditing(false);
              } else {
                handleStartEdit();
              }
            }}
            className={`
              flex h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs transition-all duration-200 cursor-pointer active:scale-95 border
              ${isEditing 
                ? 'bg-[#1D1D1B] text-[#FCFAF7] hover:bg-[#1d1d1b]/90 border-[#1D1D1B] dark:bg-[#F4F0EA] dark:text-[#121211] dark:hover:bg-white border-transparent' 
                : 'bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[#1D1D1B] dark:text-[#F4F0EA]'
              }
            `}
          >
            {isEditing ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Reader Mode</span>
              </>
            ) : (
              <>
                <Edit3 className="h-3.5 w-3.5" />
                <span>{activeDoc.isBuiltIn ? 'Clone & Edit' : 'Edit Note'}</span>
              </>
            )}
          </button>

          {/* SYSTEM/THEME TOGGLE BUTTON */}
          <button
            id="theme-mode-toggle-btn"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[#1D1D1B] dark:text-[#F4F0EA] transition-all cursor-pointer"
            title={`Theme: ${theme}`}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Sun className="h-4 w-4" />
            ) : theme === 'dark' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <div className="relative">
                <Sun className="h-4 w-4" />
                <div className="absolute -bottom-0.5 -right-0.5 bg-orange-500 rounded-full h-1.5 w-1.5 border border-[#FCFAF7] dark:border-[#121211]" />
              </div>
            )}
          </button>

          {/* Mobile TOC outline Trigger */}
          <button
            id="mobile-toc-toggle-btn"
            onClick={() => setTocOpen(true)}
            className="xl:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[#1D1D1B] dark:text-[#F4F0EA] transition-all cursor-pointer"
            aria-label="Open document outline"
          >
            <List className="h-4 w-4" />
          </button>

        </div>
      </header>

      {/* ─── MAIN WEB APPLICATION SHELL ─── */}
      <div className="flex-1 flex w-full max-w-[1920px] mx-auto relative">

        {/* 1. SIDEBAR (DESKTOP) */}
        <aside className="hidden md:block w-80 shrink-0 border-r border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5 bg-[#FCFAF7]/20 dark:bg-[#121211]/5">
          <Sidebar
            documents={documents}
            selectedId={selectedId}
            onSelectDocument={setSelectedId}
            onImportFile={handleImportFile}
            onAddCustomDocument={handleAddCustomDocument}
            onDeleteCustomDocument={handleDeleteCustomDocument}
          />
        </aside>

        {/* SIDEBAR DRAWER (MOBILE) */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            {/* Overlay backdrop */}
            <div 
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity duration-300"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Drawer body */}
            <div className="relative w-80 max-w-[85vw] h-full shadow-2xl transition-transform animate-in slide-in-from-left duration-300">
              <Sidebar
                documents={documents}
                selectedId={selectedId}
                onSelectDocument={setSelectedId}
                onImportFile={handleImportFile}
                onAddCustomDocument={handleAddCustomDocument}
                onDeleteCustomDocument={handleDeleteCustomDocument}
                onCloseMobileSidebar={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* 2. CORE WORKSPACE (READING CANVAS OR EDITOR) */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#FCFAF7] dark:bg-[#121211]">
          
          {isEditing ? (
            /* ────────────────────────────────────────── */
            /* ─── EDITING MODE (Split / Tabbed view) ─── */
            /* ────────────────────────────────────────── */
            <div className="flex-1 flex flex-col h-[calc(100vh-64px)] overflow-hidden">
              
              {/* Mobile Editor Mode Switch Tabs */}
              <div className="flex border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 md:hidden bg-black/2 dark:bg-white/2 shrink-0">
                <button
                  id="mobile-edit-tab-editor-btn"
                  onClick={() => setMobileEditTab('edit')}
                  className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${mobileEditTab === 'edit' ? 'border-orange-500 text-orange-600 bg-[#FCFAF7] dark:bg-[#121211]' : 'border-transparent text-slate-500'}`}
                >
                  Markdown Editor
                </button>
                <button
                  id="mobile-edit-tab-preview-btn"
                  onClick={() => setMobileEditTab('preview')}
                  className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${mobileEditTab === 'preview' ? 'border-orange-500 text-orange-600 bg-[#FCFAF7] dark:bg-[#121211]' : 'border-transparent text-slate-500'}`}
                >
                  Live Preview
                </button>
              </div>

              {/* Editing split workspace */}
              <div className="flex-1 flex overflow-hidden">
                {/* TEXT EDITOR WINDOW (Markdown Textarea) */}
                <div className={`
                  flex-1 h-full flex flex-col bg-transparent border-r border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10
                  ${mobileEditTab === 'edit' ? 'flex' : 'hidden md:flex'}
                `}>
                  <div className="flex items-center justify-between px-6 py-2 bg-black/5 dark:bg-white/5 border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[11px] font-mono text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <FileEdit className="h-3 w-3" />
                      Draft Editor (Markdown Supported)
                    </span>
                    <span>{activeDoc.content.length} characters</span>
                  </div>
                  <textarea
                    id="markdown-textarea-editor"
                    value={activeDoc.content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    className="flex-1 w-full p-6 bg-transparent resize-none font-mono text-sm leading-relaxed text-[#1D1D1B] dark:text-[#F4F0EA] placeholder-gray-400 focus:outline-none focus:ring-0"
                    placeholder="# Enter markdown title..."
                  />
                </div>

                {/* LIVE PREVIEW WINDOW (Reader view on change) */}
                <div className={`
                  flex-1 h-full overflow-y-auto bg-transparent
                  ${mobileEditTab === 'preview' ? 'block' : 'hidden md:block'}
                `}>
                  <div className="flex items-center justify-between px-6 py-2 bg-black/5 dark:bg-white/5 border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 text-[11px] font-mono text-slate-500 shrink-0">
                    <span className="flex items-center gap-1.5">
                      <Eye className="h-3 w-3" />
                      Live Reader Preview
                    </span>
                    <span className="text-orange-600 dark:text-orange-400 font-bold">Updates live</span>
                  </div>
                  <div className="px-6 py-8 md:px-12 max-w-2xl mx-auto">
                    {/* Rendered preview output */}
                    <div className="prose prose-slate dark:prose-invert prose-headings:font-display">
                      <Markdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code(props) {
                            const { className, children, ...rest } = props;
                            const match = /language-(\w+)/.exec(className || '');
                            return match ? (
                              <CodeBlock language={match[1]} value={String(children).replace(/\n$/, '')} />
                            ) : (
                              <code className={`${className} bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded text-xs font-mono font-medium text-orange-600 dark:text-orange-400`} {...rest}>
                                {children}
                              </code>
                            );
                          },
                          h1({ children }) {
                            return (
                              <h1 className="font-display text-2xl md:text-3xl font-bold mt-2 mb-6 text-[#1D1D1B] dark:text-[#F4F0EA] border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 pb-3">
                                {children}
                              </h1>
                            );
                          },
                          h2({ children }) {
                            return <h2 className="font-display text-xl font-semibold mt-8 mb-4 text-[#1D1D1B] dark:text-[#F4F0EA]">{children}</h2>;
                          },
                          h3({ children }) {
                            return <h3 className="font-display text-lg font-medium mt-6 mb-3 text-[#1D1D1B] dark:text-[#F4F0EA]">{children}</h3>;
                          },
                          p({ children }) {
                            return <p className="text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 leading-relaxed text-base font-serif mb-4">{children}</p>;
                          },
                          blockquote({ children }) {
                            return (
                              <blockquote className="border-l-2 border-orange-500 bg-orange-100/15 dark:bg-orange-950/5 px-5 py-3 italic my-4 text-slate-600 dark:text-slate-400 font-serif text-[15px] leading-relaxed">
                                {children}
                              </blockquote>
                            );
                          },
                          table(props) {
                            return (
                              <div className="overflow-x-auto my-6 border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 rounded-xl">
                                <table className="min-w-full divide-y divide-[#1d1d1b]/10 dark:divide-[#f4f0ea]/10 table-auto">
                                  {props.children}
                                </table>
                              </div>
                            );
                          },
                          thead(props) {
                            return <thead className="bg-black/2 dark:bg-white/2">{props.children}</thead>;
                          },
                          tbody(props) {
                            return <tbody className="divide-y divide-[#1d1d1b]/10 dark:divide-[#f4f0ea]/10 bg-transparent">{props.children}</tbody>;
                          },
                          tr(props) {
                            return <tr className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">{props.children}</tr>;
                          },
                          th(props) {
                            return (
                              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                {props.children}
                              </th>
                            );
                          },
                          td(props) {
                            return (
                              <td className="px-4 py-3 text-sm text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 whitespace-nowrap">
                                {props.children}
                              </td>
                            );
                          },
                        }}
                      >
                        {activeDoc.content}
                      </Markdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ────────────────────────────────────────── */
            /* ─── PURE READER VIEW (Distraction-free) ── */
            /* ────────────────────────────────────────── */
            <div className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-16">
              <article className="max-w-3xl mx-auto">
                
                {/* ─── HEADER METADATA BLOCK ─── */}
                <header className="mb-10 pb-8 border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-400 dark:text-slate-500 mb-4 font-mono select-none">
                    <span className="bg-orange-100 dark:bg-orange-950/40 text-orange-800 dark:text-orange-400 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide">
                      {activeDoc.category || (activeDoc.isBuiltIn ? 'System Guide' : 'Draft Note')}
                    </span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{readingTime} min read</span>
                    </div>
                    <span className="text-slate-200 dark:text-slate-800">•</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Created {formatDate(activeDoc.createdAt)}</span>
                    </div>
                  </div>

                  <h1 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight text-[#1D1D1B] dark:text-[#F4F0EA] leading-tight">
                    {activeDoc.title}
                  </h1>
                </header>

                {/* ─── RENDERED MARKDOWN DOCUMENT ─── */}
                <div id="reader-content-area" className="prose prose-slate dark:prose-invert prose-headings:font-display">
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      // Recursive children highlighter wraps plain text in `<mark>` if search term matches
                      p(props) {
                        return (
                          <p className="text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 leading-[1.75] text-[17px] md:text-[18px] mb-6 font-serif">
                            {highlightChildren(props.children, searchQuery)}
                          </p>
                        );
                      },
                      li(props) {
                        return (
                          <li className="text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 leading-[1.75] text-[16px] md:text-[17px] my-2 font-serif">
                            {highlightChildren(props.children, searchQuery)}
                          </li>
                        );
                      },
                      ul(props) {
                        return <ul className="list-disc pl-5 space-y-2 mb-6 text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90">{props.children}</ul>;
                      },
                      ol(props) {
                        return <ol className="list-decimal pl-5 space-y-2 mb-6 text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90">{props.children}</ol>;
                      },
                      code(props) {
                        const { className, children, ...rest } = props;
                        const match = /language-(\w+)/.exec(className || '');
                        return match ? (
                          <CodeBlock language={match[1]} value={String(children).replace(/\n$/, '')} />
                        ) : (
                          <code className="bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded text-xs font-mono font-medium text-orange-600 dark:text-orange-400" {...rest}>
                            {children}
                          </code>
                        );
                      },
                      h1(props) {
                        const text = typeof props.children === 'string' ? props.children : String(props.children);
                        const id = generateHeadingId(text);
                        return (
                          <h1 id={id} className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1D1D1B] dark:text-[#F4F0EA] mt-12 mb-6 border-b border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 pb-4 scroll-mt-20">
                            {highlightChildren(props.children, searchQuery)}
                          </h1>
                        );
                      },
                      h2(props) {
                        const text = typeof props.children === 'string' ? props.children : String(props.children);
                        const id = generateHeadingId(text);
                        return (
                          <h2 id={id} className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#1D1D1B] dark:text-[#F4F0EA] mt-10 mb-4 scroll-mt-20">
                            {highlightChildren(props.children, searchQuery)}
                          </h2>
                        );
                      },
                      h3(props) {
                        const text = typeof props.children === 'string' ? props.children : String(props.children);
                        const id = generateHeadingId(text);
                        return (
                          <h3 id={id} className="font-display text-xl font-medium tracking-tight text-[#1D1D1B] dark:text-[#F4F0EA] mt-8 mb-3 scroll-mt-20">
                            {highlightChildren(props.children, searchQuery)}
                          </h3>
                        );
                      },
                      h4(props) {
                        const text = typeof props.children === 'string' ? props.children : String(props.children);
                        const id = generateHeadingId(text);
                        return (
                          <h4 id={id} className="font-display text-lg font-medium text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 mt-6 mb-2 scroll-mt-20">
                            {highlightChildren(props.children, searchQuery)}
                          </h4>
                        );
                      },
                      blockquote(props) {
                        return (
                          <blockquote className="border-l-2 border-orange-500 bg-orange-100/15 dark:bg-orange-950/5 px-5 py-4 my-6 rounded-r-xl italic text-[#1D1D1B]/80 dark:text-[#F4F0EA]/80 font-serif text-[16px] leading-[1.7]">
                            {highlightChildren(props.children, searchQuery)}
                          </blockquote>
                        );
                      },
                      table(props) {
                        return (
                          <div className="overflow-x-auto my-6 border border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 rounded-xl">
                            <table className="min-w-full divide-y divide-[#1d1d1b]/10 dark:divide-[#f4f0ea]/10 table-auto">
                              {props.children}
                            </table>
                          </div>
                        );
                      },
                      thead(props) {
                        return <thead className="bg-black/2 dark:bg-white/2">{props.children}</thead>;
                      },
                      tbody(props) {
                        return <tbody className="divide-y divide-[#1d1d1b]/10 dark:divide-[#f4f0ea]/10 bg-transparent">{props.children}</tbody>;
                      },
                      tr(props) {
                        return <tr className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">{props.children}</tr>;
                      },
                      th(props) {
                        return (
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            {highlightChildren(props.children, searchQuery)}
                          </th>
                        );
                      },
                      td(props) {
                        return (
                          <td className="px-4 py-3 text-sm text-[#1D1D1B]/90 dark:text-[#F4F0EA]/90 whitespace-nowrap">
                            {highlightChildren(props.children, searchQuery)}
                          </td>
                        );
                      },
                      a(props) {
                        return (
                          <a 
                            href={props.href} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center gap-0.5 text-orange-600 dark:text-orange-400 underline underline-offset-4 hover:text-orange-800 dark:hover:text-orange-300 transition-colors cursor-pointer font-medium"
                          >
                            {highlightChildren(props.children, searchQuery)}
                            <ArrowUpRight className="h-3 w-3 shrink-0" />
                          </a>
                        );
                      }
                    }}
                  >
                    {activeDoc.content}
                  </Markdown>
                </div>
              </article>
            </div>
          )}
        </main>

        {/* 3. TABLE OF CONTENTS / OUTLINE (DESKTOP) */}
        {!isEditing && (
          <aside className="hidden xl:block w-72 shrink-0 border-l border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5 p-6 h-[calc(100vh-64px)] sticky top-16">
            <TableOfContents
              headings={headings}
              content={activeDoc.content}
            />
          </aside>
        )}

        {/* TABLE OF CONTENTS DRAWER (MOBILE) */}
        {tocOpen && (
          <div className="xl:hidden fixed inset-0 z-50 flex justify-end">
            {/* Overlay backdrop */}
            <div 
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity duration-300"
              onClick={() => setTocOpen(false)}
            />
            {/* Drawer body */}
            <div className="relative w-80 max-w-[85vw] h-full bg-[#FCFAF7] dark:bg-[#121211] border-l border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 p-6 shadow-2xl transition-transform animate-in slide-in-from-right duration-300">
              <button
                id="close-mobile-toc-btn"
                onClick={() => setTocOpen(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-[#1D1D1B] dark:text-[#F4F0EA] transition-colors cursor-pointer"
                aria-label="Close outline"
              >
                <X className="h-4 w-4" />
              </button>
              
              <div className="mt-8">
                <TableOfContents
                  headings={headings}
                  content={activeDoc.content}
                  onSelect={() => setTocOpen(false)}
                />
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
