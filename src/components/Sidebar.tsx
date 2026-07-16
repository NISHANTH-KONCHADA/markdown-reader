import { useState, useRef } from 'react';
import { DocumentItem } from '../types';
import { 
  Plus, 
  Trash2, 
  UploadCloud, 
  BookOpen, 
  FileText, 
  Sparkles, 
  FolderOpen, 
  X,
  FileDown
} from 'lucide-react';
import { formatDate } from '../utils';

interface SidebarProps {
  documents: DocumentItem[];
  selectedId: string;
  onSelectDocument: (id: string) => void;
  onImportFile: (title: string, content: string) => void;
  onAddCustomDocument: () => void;
  onDeleteCustomDocument: (id: string) => void;
  onCloseMobileSidebar?: () => void;
}

export function Sidebar({
  documents,
  selectedId,
  onSelectDocument,
  onImportFile,
  onAddCustomDocument,
  onDeleteCustomDocument,
  onCloseMobileSidebar
}: SidebarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group documents by category
  const categories = documents.reduce((acc, doc) => {
    const cat = doc.category || (doc.isBuiltIn ? 'Built-In Guides' : 'My Documents');
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(doc);
    return acc;
  }, {} as { [key: string]: DocumentItem[] });

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        const title = file.name.replace(/\.[^/.]+$/, "");
        onImportFile(title, text);
      }
    };
    reader.readAsText(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex h-full flex-col bg-[#FCFAF7]/50 dark:bg-[#121211]/30 border-r border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5 select-none">
      
      {/* Header with Title and Mobile Close */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-[#1d1d1b]/5 dark:border-[#f4f0ea]/5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D1D1B] dark:bg-[#F4F0EA] text-[#FCFAF7] dark:text-[#121211] shadow-xs">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-sans font-semibold text-[#1D1D1B] dark:text-[#F4F0EA] tracking-tight leading-none text-sm">
              DocReader
            </h1>
            <span className="text-[9px] font-mono font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest mt-0.5 block">
              Editorial
            </span>
          </div>
        </div>

        {onCloseMobileSidebar && (
          <button
            id="close-mobile-sidebar-btn"
            onClick={onCloseMobileSidebar}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-[#1D1D1B] dark:text-[#F4F0EA] transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Action Buttons */}
      <div className="grid grid-cols-2 gap-2 p-4 shrink-0">
        <button
          id="add-custom-doc-btn"
          onClick={onAddCustomDocument}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[#1d1d1b]/10 hover:border-orange-500/40 dark:border-[#f4f0ea]/10 dark:hover:border-orange-400/40 bg-white/40 hover:bg-[#1D1D1B]/5 dark:bg-black/20 dark:hover:bg-white/5 text-[#1D1D1B] dark:text-[#F4F0EA] text-xs font-semibold shadow-xs transition-all duration-200 cursor-pointer active:scale-95 group"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D1D1B]/5 dark:bg-white/5 group-hover:scale-105 transition-transform text-[#1D1D1B] dark:text-[#F4F0EA]">
            <Plus className="h-4 w-4" />
          </div>
          <span className="font-sans">New Note</span>
        </button>

        <button
          id="import-file-btn"
          onClick={handleUploadClick}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[#1d1d1b]/10 hover:border-orange-500/40 dark:border-[#f4f0ea]/10 dark:hover:border-orange-400/40 bg-white/40 hover:bg-[#1D1D1B]/5 dark:bg-black/20 dark:hover:bg-white/5 text-[#1D1D1B] dark:text-[#F4F0EA] text-xs font-semibold shadow-xs transition-all duration-200 cursor-pointer active:scale-95 group"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D1D1B]/5 dark:bg-white/5 group-hover:scale-105 transition-transform text-[#1D1D1B] dark:text-[#F4F0EA]">
            <UploadCloud className="h-4 w-4" />
          </div>
          <span className="font-sans">Import MD</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.txt,.markdown"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleUploadClick}
        className={`
          mx-4 p-3 rounded-xl border border-dashed text-center transition-all duration-300 cursor-pointer mb-2
          ${isDragging 
            ? 'border-orange-500 bg-orange-50/20 dark:bg-orange-950/10 text-orange-600 dark:text-orange-400 scale-[1.01]' 
            : 'border-[#1d1d1b]/10 dark:border-[#f4f0ea]/10 hover:border-[#1d1d1b]/20 dark:hover:border-[#f4f0ea]/20 bg-[#1D1D1B]/2 dark:bg-white/2 text-slate-500 dark:text-slate-400'
          }
        `}
      >
        <FileDown className={`h-4.5 w-4.5 mx-auto mb-1.5 text-slate-400 transition-transform ${isDragging ? 'translate-y-0.5' : ''}`} />
        <span className="text-[10px] font-semibold block text-[#1D1D1B] dark:text-[#F4F0EA]">Drag & drop Markdown here</span>
        <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5 block">or browse files</span>
      </div>

      {/* Scrollable File List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
        {Object.entries(categories).map(([categoryName, docList]) => (
          <div key={categoryName} className="space-y-1">
            <div className="flex items-center gap-1.5 px-3 mb-1 select-none">
              {categoryName === 'My Documents' || categoryName === 'My Uploads' ? (
                <FolderOpen className="h-3 w-3 text-slate-400 dark:text-slate-500" />
              ) : categoryName === 'Reference' ? (
                <FileText className="h-3 w-3 text-slate-400 dark:text-slate-500" />
              ) : (
                <Sparkles className="h-3 w-3 text-orange-400" />
              )}
              <h2 className="text-[10px] uppercase tracking-[0.15em] font-bold text-gray-400 dark:text-gray-500 font-sans">
                {categoryName}
              </h2>
              <span className="text-[9px] font-mono bg-black/5 dark:bg-white/5 text-[#1D1D1B]/60 dark:text-[#F4F0EA]/60 px-1.5 rounded-full ml-auto">
                {docList.length}
              </span>
            </div>

            <div className="space-y-0.5">
              {docList.map((doc) => {
                const isSelected = doc.id === selectedId;
                return (
                  <div
                    key={doc.id}
                    className={`
                      group relative flex items-center justify-between rounded-xl px-3 py-2.5 transition-all duration-150 cursor-pointer border
                      ${isSelected 
                        ? 'bg-[#1D1D1B]/5 border-[#1d1d1b]/10 dark:bg-white/5 dark:border-white/10' 
                        : 'border-transparent hover:bg-black/2 dark:hover:bg-white/2'
                      }
                    `}
                    onClick={() => {
                      onSelectDocument(doc.id);
                      if (onCloseMobileSidebar) onCloseMobileSidebar();
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                      {/* Classy Dot Indicator */}
                      <div className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                        isSelected 
                          ? 'bg-orange-500 scale-100' 
                          : 'border border-[#1d1d1b]/20 dark:border-[#f4f0ea]/20 scale-75'
                      }`} />
                      
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-semibold truncate ${
                          isSelected 
                            ? 'text-[#1D1D1B] dark:text-[#F4F0EA]' 
                            : 'text-slate-600 dark:text-slate-400'
                        }`}>
                          {doc.title || 'Untitled'}
                        </p>
                      </div>
                    </div>

                    {/* Delete Custom Doc Button with Tap Target Enhancement */}
                    {!doc.isBuiltIn && (
                      <button
                        id={`delete-doc-${doc.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to delete "${doc.title}"?`)) {
                            onDeleteCustomDocument(doc.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center rounded-lg h-7 w-7 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer shrink-0"
                        title="Delete document"
                        aria-label={`Delete ${doc.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
