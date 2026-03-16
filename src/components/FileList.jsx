import { saveAs } from 'file-saver';

export default function FileList({
  files,
  processedFiles,
  selectedIndex,
  onSelect,
  onRemove,
}) {
  if (files.length === 0) return null;

  const handleDownload = (file) => {
    const blob = new Blob([file.bytes], { type: 'application/pdf' });
    saveAs(blob, file.name);
  };

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">
        Uploaded Files ({files.length})
      </h3>
      <ul className="space-y-1 max-h-48 overflow-y-auto">
        {files.map((file, idx) => {
          const processed = processedFiles[idx];
          const isSelected = idx === selectedIndex;

          return (
            <li
              key={`${file.name}-${idx}`}
              onClick={() => onSelect(idx)}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-blue-100 border border-blue-400'
                  : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate">{file.name}</span>
                {processed ? (
                  <span className="text-green-600 text-xs font-medium whitespace-nowrap">
                    ✓ Done
                  </span>
                ) : (
                  <span className="text-gray-400 text-xs whitespace-nowrap">
                    Pending
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 ml-2 shrink-0">
                {processed && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(processed);
                    }}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium px-1"
                    title="Download"
                  >
                    ⬇
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(idx);
                  }}
                  className="text-red-400 hover:text-red-600 text-xs px-1"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
