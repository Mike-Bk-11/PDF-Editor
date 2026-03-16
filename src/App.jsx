import { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload.jsx';
import InputForm from './components/InputForm.jsx';
import PDFPreview from './components/PDFPreview.jsx';
import FileList from './components/FileList.jsx';
import CoordinateEditor from './components/CoordinateEditor.jsx';
import { processBatchToZip, processSingle, MAX_FILES } from './services/batchProcessor.js';

export default function App() {
  const [mode, setMode] = useState('editor'); // 'editor' | 'production'
  const [files, setFiles] = useState([]);
  const [processedFiles, setProcessedFiles] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFilesAdded = useCallback((newFiles) => {
    const pdfFiles = newFiles.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (!pdfFiles.length) return;

    setFiles((prev) => {
      const updated = [...prev, ...pdfFiles];
      if (updated.length > MAX_FILES) {
        alert(`Maximum ${MAX_FILES} files allowed. Only the first ${MAX_FILES} will be kept.`);
        updated.length = MAX_FILES;
      }
      if (selectedIndex === null && updated.length > 0) {
        setSelectedIndex(0);
        setPreviewUrl(URL.createObjectURL(pdfFiles[0]));
      }
      return updated;
    });
    setProcessedFiles((prev) => [...prev, ...new Array(pdfFiles.length).fill(null)]);
  }, [selectedIndex]);

  const updatePreview = useCallback((idx, currentFiles, currentProcessed) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (idx === null) {
      setPreviewUrl(null);
      return;
    }
    const processed = currentProcessed?.[idx];
    if (processed) {
      const blob = new Blob([processed.bytes], { type: 'application/pdf' });
      setPreviewUrl(URL.createObjectURL(blob));
    } else {
      setPreviewUrl(URL.createObjectURL(currentFiles[idx]));
    }
  }, [previewUrl]);

  const handleSelect = useCallback((idx) => {
    setSelectedIndex(idx);
    setFiles((f) => {
      setProcessedFiles((p) => {
        updatePreview(idx, f, p);
        return p;
      });
      return f;
    });
  }, [updatePreview]);

  const handleRemove = useCallback((idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setProcessedFiles((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      if (prev === idx) {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        return null;
      }
      if (prev > idx) return prev - 1;
      return prev;
    });
  }, [previewUrl]);

  const handleProcess = useCallback(async (fields) => {
    if (files.length === 0) return;
    setProcessing(true);
    setProgress({ done: 0, total: files.length });

    try {
      const editorConfig = window.__editorCoords || {};
      // Use entity from fields if in batch mode, or from editor config
      const entity = fields.entity || editorConfig.entity || '';
      // Stream directly to ZIP download — no large in-memory array
      await processBatchToZip(files, fields, (done, total) => {
        setProgress({ done, total });
      }, editorConfig.coords, editorConfig.fontName, entity);

      // Mark all as done for the file list UI
      setProcessedFiles(files.map((f) => ({ name: f.name, bytes: null })));

      // Show preview of the first file
      if (files.length > 0) {
        const previewBytes = await processSingle(files[0], fields, editorConfig.coords, editorConfig.fontName, entity);
        setSelectedIndex(0);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        const blob = new Blob([previewBytes], { type: 'application/pdf' });
        setPreviewUrl(URL.createObjectURL(blob));
      }
    } catch (err) {
      console.error('Processing failed:', err);
      alert('Error processing PDFs: ' + err.message);
    } finally {
      setProcessing(false);
    }
  }, [files]);

  const handleDownloadAll = useCallback(async () => {
    // ZIP is already downloaded during processing
    alert('The ZIP was already downloaded when processing completed.');
  }, []);

  const previewFile =
    selectedIndex !== null ? (files[selectedIndex] || null) : null;

  const completedCount = processedFiles.filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">
            ACORD Certificate Editor
          </h1>
          <div className="flex items-center gap-3">
            {/* Mode Tabs */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setMode('editor')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  mode === 'editor'
                    ? 'bg-white shadow text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Coordinate Editor
              </button>
              <button
                onClick={() => setMode('production')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  mode === 'production'
                    ? 'bg-white shadow text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Batch Process
              </button>
            </div>

            {completedCount > 0 && (
              <button
                onClick={handleDownloadAll}
                className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Download All ZIP ({completedCount})
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Panel */}
          <div className="w-full lg:w-[420px] shrink-0 space-y-4">
            <FileUpload onFilesAdded={handleFilesAdded} />

            <FileList
              files={files}
              processedFiles={processedFiles}
              selectedIndex={selectedIndex}
              onSelect={handleSelect}
              onRemove={handleRemove}
            />

            {mode === 'editor' && files.length > 0 && (
              <>
                <hr className="border-gray-300" />
                <CoordinateEditor
                  file={selectedIndex !== null ? files[selectedIndex] : null}
                  onPreviewUrl={setPreviewUrl}
                />
              </>
            )}

            {mode === 'production' && files.length > 0 && (
              <>
                <hr className="border-gray-300" />
                <InputForm onProcess={handleProcess} disabled={processing} />
              </>
            )}

            {processing && (
              <div className="text-sm text-gray-500">
                Processing {progress.done} / {progress.total}...
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{
                      width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Panel — Preview */}
          <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-4 min-h-[700px]">
            <h2 className="text-sm font-semibold text-gray-600 mb-3">
              Preview
              {selectedIndex !== null && previewFile && (
                <span className="font-normal text-gray-400 ml-2">
                  — {previewFile.name}
                  {mode === 'editor' && (
                    <span className="text-purple-500 ml-1">(live edit)</span>
                  )}
                  {mode === 'production' && processedFiles[selectedIndex] && (
                    <span className="text-green-600 ml-1">(modified)</span>
                  )}
                </span>
              )}
            </h2>
            <PDFPreview pdfUrl={previewUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}
