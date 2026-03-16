import { useCallback } from 'react';

export default function FileUpload({ onFilesAdded }) {
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
      );
      if (droppedFiles.length) onFilesAdded(droppedFiles);
    },
    [onFilesAdded]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleInputChange = (e) => {
    const selected = Array.from(e.target.files).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (selected.length) onFilesAdded(selected);
    e.target.value = '';
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="border-2 border-dashed border-gray-400 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
    >
      <input
        type="file"
        accept=".pdf"
        multiple
        onChange={handleInputChange}
        className="hidden"
        id="pdf-upload"
      />
      <label htmlFor="pdf-upload" className="cursor-pointer">
        <div className="text-4xl mb-2">📄</div>
        <p className="text-gray-600 font-medium">
          Drag & drop PDF files here, or{' '}
          <span className="text-blue-600 underline">browse</span>
        </p>
        <p className="text-gray-400 text-sm mt-1">Only .pdf files accepted</p>
      </label>
    </div>
  );
}
