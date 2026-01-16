import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadArea } from './components/UploadArea';
import { FileCard } from './components/FileCard';
import { FileMetadata } from './types';
import { generateFileDescription } from './services/aiService';
import { generateStandaloneHtml } from './services/exportService';
import { LayoutGrid, List, Search } from 'lucide-react';

function App() {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Initialize with some dummy data if empty (optional, removed for clean slate)
  useEffect(() => {
    // Note: In a real app, we would load from a backend. 
    // Here we start fresh on reload because we can't persist File objects easily in localStorage 
    // without IndexedDB, and we want to keep the code simple and robust.
    console.log("App initialized");
  }, []);

  const handleFilesSelected = useCallback(async (newFiles: File[]) => {
    const newFileEntries: FileMetadata[] = newFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      size: file.size,
      type: file.type || 'unknown',
      uploadDate: Date.now(),
      aiAnalyzing: true,
      fileReference: file,
      blobUrl: URL.createObjectURL(file)
    }));

    // Add to state immediately so user sees them
    setFiles(prev => [...newFileEntries, ...prev]);
    setIsProcessing(true);

    // Process AI for each file
    for (const entry of newFileEntries) {
      try {
        const aiResult = await generateFileDescription(entry.name, entry.type);
        
        setFiles(prev => prev.map(f => {
          if (f.id === entry.id) {
            return {
              ...f,
              aiAnalyzing: false,
              description: aiResult.description,
              category: aiResult.category
            };
          }
          return f;
        }));
      } catch (err) {
        console.error("Failed to analyze file", err);
        setFiles(prev => prev.map(f => {
          if (f.id === entry.id) {
            return { ...f, aiAnalyzing: false, description: "Analysis failed." };
          }
          return f;
        }));
      }
    }
    setIsProcessing(false);
  }, []);

  const handleDelete = (id: string) => {
    setFiles(prev => {
      const fileToDelete = prev.find(f => f.id === id);
      if (fileToDelete?.blobUrl) {
        URL.revokeObjectURL(fileToDelete.blobUrl);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const handleDownload = (file: FileMetadata) => {
    if (file.blobUrl) {
      const a = document.createElement('a');
      a.href = file.blobUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      alert("File source expired or unavailable.");
    }
  };

  const handleExport = async () => {
    if (files.length === 0) {
      alert("Please upload at least one file to export.");
      return;
    }

    setIsExporting(true);
    try {
      // 1. Generate the full HTML string with embedded files
      const htmlContent = await generateStandaloneHtml(files);

      // 2. Create a blob for the HTML file itself
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);

      // 3. Trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = 'orbit-share-bundle.html';
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export site. See console for details.");
    } finally {
      setIsExporting(false);
    }
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Header onExport={handleExport} isExporting={isExporting} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        
        {/* Hero / Upload Section */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-500 to-indigo-500">
              Share files at lightspeed.
            </h2>
            <p className="text-slate-400 text-lg">
              Upload your applications, documents, and media. <br className="hidden md:block"/>
              Gemini AI automatically organizes and describes your content.
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <UploadArea onFilesSelected={handleFilesSelected} />
          </div>
        </section>

        {/* Dashboard / File List */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold text-white">Your Files</h3>
              <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded-full">{files.length}</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative group w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-lg leading-5 bg-slate-900 text-slate-300 placeholder-slate-500 focus:outline-none focus:bg-slate-800 focus:ring-1 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-all"
                />
              </div>
              <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                <button className="p-1.5 bg-slate-700 text-white rounded shadow-sm">
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-white transition-colors">
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredFiles.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-slate-800/50 dashed-border">
              <div className="inline-flex items-center justify-center p-4 bg-slate-800 rounded-full mb-4">
                <LayoutGrid className="h-8 w-8 text-slate-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">No files uploaded yet</h3>
              <p className="text-slate-500 mt-1">Upload files above to get started with AI analysis.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredFiles.map(file => (
                <FileCard 
                  key={file.id} 
                  file={file} 
                  onDelete={handleDelete}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
