import { useState, useEffect, useRef, useCallback } from 'react';
import DEFAULT_COORDINATES, { ENTITIES, getEntityCoords } from '../services/pdfCoordinates.js';
import { modifyPdf, FONT_OPTIONS } from '../services/pdfService.js';

function NumInput({ label, value, onChange, min = 0, max = 800, step = 1 }) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs text-gray-500 w-20 shrink-0">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1.5 accent-blue-600"
      />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-16 text-xs border rounded px-1 py-0.5 text-center"
      />
    </div>
  );
}

function FieldSection({ title, color, coords, onChange }) {
  const update = (key, val) => onChange({ ...coords, [key]: val });
  const updateClear = (key, val) =>
    onChange({ ...coords, clear: { ...coords.clear, [key]: val } });

  return (
    <div className={`border-l-4 ${color} pl-3 py-2 space-y-1.5`}>
      <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">{title}</h4>

      <div className="text-[10px] font-semibold text-gray-400 mt-1">TEXT POSITION</div>
      <NumInput label="X" value={coords.x} onChange={(v) => update('x', v)} max={612} />
      <NumInput label="Y" value={coords.y} onChange={(v) => update('y', v)} max={792} />
      <NumInput label="Font Size" value={coords.fontSize} onChange={(v) => update('fontSize', v)} min={4} max={24} step={0.5} />

      {coords.lineHeight !== undefined && (
        <NumInput label="Line Height" value={coords.lineHeight} onChange={(v) => update('lineHeight', v)} min={4} max={30} step={0.5} />
      )}
      {coords.maxWidth !== undefined && (
        <NumInput label="Max Width" value={coords.maxWidth} onChange={(v) => update('maxWidth', v)} max={612} />
      )}

      <div className="text-[10px] font-semibold text-gray-400 mt-2">CLEAR RECTANGLE</div>
      <NumInput label="Clear X" value={coords.clear.x} onChange={(v) => updateClear('x', v)} max={612} />
      <NumInput label="Clear Y" value={coords.clear.y} onChange={(v) => updateClear('y', v)} max={792} />
      <NumInput label="Clear W" value={coords.clear.width} onChange={(v) => updateClear('width', v)} max={612} />
      <NumInput label="Clear H" value={coords.clear.height} onChange={(v) => updateClear('height', v)} max={400} />
    </div>
  );
}

function InsuranceSubField({ label, fieldCoords, onChange }) {
  const update = (key, val) => onChange({ ...fieldCoords, [key]: val });
  const updateClear = (key, val) =>
    onChange({ ...fieldCoords, clear: { ...fieldCoords.clear, [key]: val } });

  return (
    <div className="space-y-1 ml-2">
      <div className="text-[10px] font-semibold text-gray-500">{label}</div>
      <NumInput label="X" value={fieldCoords.x} onChange={(v) => update('x', v)} max={612} />
      <NumInput label="Y" value={fieldCoords.y} onChange={(v) => update('y', v)} max={792} />
      <NumInput label="Font Size" value={fieldCoords.fontSize} onChange={(v) => update('fontSize', v)} min={4} max={24} step={0.5} />
      <NumInput label="Clr X" value={fieldCoords.clear.x} onChange={(v) => updateClear('x', v)} max={612} />
      <NumInput label="Clr Y" value={fieldCoords.clear.y} onChange={(v) => updateClear('y', v)} max={792} />
      <NumInput label="Clr W" value={fieldCoords.clear.width} onChange={(v) => updateClear('width', v)} max={200} />
      <NumInput label="Clr H" value={fieldCoords.clear.height} onChange={(v) => updateClear('height', v)} max={100} />
    </div>
  );
}

function InsuranceRowSection({ title, color, rowCoords, onChange }) {
  const updateSub = (subKey, val) => onChange({ ...rowCoords, [subKey]: val });

  return (
    <div className={`border-l-4 ${color} pl-3 py-2 space-y-2`}>
      <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">{title}</h4>
      <InsuranceSubField label="ADDL INSD" fieldCoords={rowCoords.addlInsd} onChange={(v) => updateSub('addlInsd', v)} />
      <InsuranceSubField label="SUBR WVD" fieldCoords={rowCoords.subrWvd} onChange={(v) => updateSub('subrWvd', v)} />
      <InsuranceSubField label="POLICY EFF" fieldCoords={rowCoords.policyEff} onChange={(v) => updateSub('policyEff', v)} />
      <InsuranceSubField label="POLICY EXP" fieldCoords={rowCoords.policyExp} onChange={(v) => updateSub('policyExp', v)} />
    </div>
  );
}

export default function CoordinateEditor({ file, onPreviewUrl }) {
  const [entity, setEntity] = useState('');
  const [coords, setCoords] = useState(structuredClone(DEFAULT_COORDINATES));
  const [fontName, setFontName] = useState('TimesRoman');
  const [sampleFields] = useState({
    date: '03/15/2026',
    description:
      'PROJECT: All 7-Eleven and Speedway convenient store locations.\nBarron Construction & Renovation LLC, Barron Facility Services LLC, 7-Eleven and Speedway shall be named as additional insured on the Commercial General Liability & Commercial Auto policies.\nThe General Liability (including Completed Operations) & Auto Policy include blanket automatic additional insured endorsement.',
    certificateHolder: 'Acme Corporation\n1500 Commerce Drive, Suite 200\nDallas, TX 75201',
    insuranceA: { addlInsd: true, subrWvd: true, policyEff: '03/13/2026', policyExp: '03/13/2027' },
    insuranceC: { addlInsd: true, subrWvd: true, policyEff: '3/14/2026', policyExp: '3/14/2027' },
    insuranceB: { addlInsd: false, subrWvd: false, policyEff: '03/13/2026', policyExp: '03/13/2027' },
    insuranceD: { addlInsd: false, subrWvd: false, policyEff: '10/10/2025', policyExp: '10/10/2026' },
    insuranceE: { addlInsd: false, subrWvd: false, policyEff: '04/08/2025', policyExp: '04/08/2026' },
  });
  const [showJson, setShowJson] = useState(false);
  const debounceRef = useRef(null);
  const prevUrlRef = useRef(null);

  const renderPreview = useCallback(async () => {
    if (!file) return;
    try {
      const arrayBuf = await file.arrayBuffer();
      const freshBytes = new Uint8Array(arrayBuf);
      const modifiedBytes = await modifyPdf(freshBytes, sampleFields, coords, fontName);
      const blob = new Blob([modifiedBytes], { type: 'application/pdf' });
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
      const url = URL.createObjectURL(blob);
      prevUrlRef.current = url;
      onPreviewUrl(url);
    } catch (err) {
      console.error('Live preview error:', err);
    }
  }, [file, coords, fontName, sampleFields, onPreviewUrl]);

  // Debounced live render — fires 300ms after last change
  useEffect(() => {
    if (!file) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(renderPreview, 300);
    return () => clearTimeout(debounceRef.current);
  }, [file, coords, fontName, renderPreview]);

  const exportJson = () => {
    const json = JSON.stringify(coords, null, 2);
    navigator.clipboard.writeText(json);
    alert('Coordinates JSON copied to clipboard!');
  };

  const getCoordinatesForApp = () => coords;

  // Expose coords, font, and entity to parent
  useEffect(() => {
    window.__editorCoords = { coords, fontName, entity };
  }, [coords, fontName, entity]);

  // When entity changes, load its coordinates
  const handleEntityChange = (newEntity) => {
    setEntity(newEntity);
    setCoords(getEntityCoords(newEntity));
  };

  return (
    <div className="space-y-4 text-sm max-h-[85vh] overflow-y-auto pr-1">
      {/* Entity Selector */}
      <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
        <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wide">
          Entity
        </label>
        <select
          value={entity}
          onChange={(e) => handleEntityChange(e.target.value)}
          className="w-full border rounded px-2 py-1.5 text-sm bg-white"
        >
          <option value="">Default (no entity)</option>
          {ENTITIES.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
      </div>

      {/* Font Selector */}
      <div className="bg-gray-50 rounded-lg p-3 border">
        <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wide">
          Font
        </label>
        <select
          value={fontName}
          onChange={(e) => setFontName(e.target.value)}
          className="w-full border rounded px-2 py-1.5 text-sm bg-white"
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Date Field */}
      <FieldSection
        title="Date"
        color="border-red-400"
        coords={coords.date}
        onChange={(v) => setCoords((c) => ({ ...c, date: v }))}
      />

      {/* Description Field */}
      <FieldSection
        title="Description of Operations"
        color="border-green-400"
        coords={coords.description}
        onChange={(v) => setCoords((c) => ({ ...c, description: v }))}
      />

      {/* Certificate Holder Field */}
      <FieldSection
        title="Certificate Holder"
        color="border-blue-400"
        coords={coords.certificateHolder}
        onChange={(v) => setCoords((c) => ({ ...c, certificateHolder: v }))}
      />

      {/* Insurance Row A — Commercial General Liability */}
      <InsuranceRowSection
        title="Row A — General Liability"
        color="border-orange-400"
        rowCoords={coords.insuranceA}
        onChange={(v) => setCoords((c) => ({ ...c, insuranceA: v }))}
      />

      {/* Insurance Row C — Auto Liability */}
      <InsuranceRowSection
        title="Row C — Auto Liability"
        color="border-yellow-400"
        rowCoords={coords.insuranceC}
        onChange={(v) => setCoords((c) => ({ ...c, insuranceC: v }))}
      />

      {/* Insurance Row B — Umbrella / Excess */}
      <InsuranceRowSection
        title="Row B — Umbrella / Excess"
        color="border-teal-400"
        rowCoords={coords.insuranceB}
        onChange={(v) => setCoords((c) => ({ ...c, insuranceB: v }))}
      />

      {/* Insurance Row D — Workers Comp */}
      <InsuranceRowSection
        title="Row D — Workers Comp"
        color="border-pink-400"
        rowCoords={coords.insuranceD}
        onChange={(v) => setCoords((c) => ({ ...c, insuranceD: v }))}
      />

      {/* Insurance Row E — Professional Liability */}
      <InsuranceRowSection
        title="Row E — Professional Liability"
        color="border-purple-400"
        rowCoords={coords.insuranceE}
        onChange={(v) => setCoords((c) => ({ ...c, insuranceE: v }))}
      />

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={exportJson}
          className="flex-1 bg-purple-600 text-white py-2 rounded-md text-xs font-medium hover:bg-purple-700"
        >
          Copy Coordinates JSON
        </button>
        <button
          onClick={() => setShowJson(!showJson)}
          className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-md text-xs font-medium hover:bg-gray-300"
        >
          {showJson ? 'Hide' : 'Show'} JSON
        </button>
      </div>

      <button
        onClick={() => setCoords(getEntityCoords(entity))}
        className="w-full bg-gray-100 text-gray-600 py-1.5 rounded-md text-xs hover:bg-gray-200"
      >
        Reset to {entity || 'Default'} Coordinates
      </button>

      {showJson && (
        <pre className="bg-gray-900 text-green-400 rounded-md p-3 text-[10px] overflow-auto max-h-60">
          {JSON.stringify(coords, null, 2)}
        </pre>
      )}
    </div>
  );
}
