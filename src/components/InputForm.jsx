import { useState } from 'react';
import { ENTITIES } from '../services/pdfCoordinates.js';

const INSURANCE_ROWS = [
  { key: 'insuranceA', label: 'A — General Liability' },
  { key: 'insuranceC', label: 'C — Auto Liability' },
  { key: 'insuranceB', label: 'B — Umbrella / Excess' },
  { key: 'insuranceD', label: 'D — Workers Comp' },
  { key: 'insuranceE', label: 'E — Professional Liability' },
];

const DEFAULT_ROW = { addlInsd: 'keep', subrWvd: 'keep', policyEff: '', policyExp: '' };

function TriStateToggle({ label, value, onChange }) {
  const options = [
    { val: 'keep', text: 'Keep', bg: 'bg-gray-200 text-gray-600' },
    { val: 'add', text: 'Add Y', bg: 'bg-green-600 text-white' },
    { val: 'remove', text: 'Remove', bg: 'bg-red-500 text-white' },
  ];
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-600 w-20 shrink-0">{label}</span>
      <div className="flex rounded-md overflow-hidden border border-gray-300">
        {options.map((o) => (
          <button
            key={o.val}
            type="button"
            onClick={() => onChange(o.val)}
            className={`px-2 py-1 text-[10px] font-semibold transition-colors ${
              value === o.val ? o.bg : 'bg-white text-gray-400 hover:bg-gray-50'
            }`}
          >
            {o.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function InsuranceRowInput({ label, row, onChange }) {
  const update = (key, val) => onChange({ ...row, [key]: val });
  return (
    <div className="border border-gray-200 rounded-md p-3 space-y-2">
      <h4 className="text-xs font-bold text-gray-700 uppercase">{label}</h4>
      <TriStateToggle label="ADDL INSD" value={row.addlInsd} onChange={(v) => update('addlInsd', v)} />
      <TriStateToggle label="SUBR WVD" value={row.subrWvd} onChange={(v) => update('subrWvd', v)} />
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="text-[10px] text-gray-500">Policy EFF</label>
          <input
            type="text"
            value={row.policyEff}
            onChange={(e) => update('policyEff', e.target.value)}
            placeholder="MM/DD/YYYY"
            className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
          />
        </div>
        <div className="flex-1">
          <label className="text-[10px] text-gray-500">Policy EXP</label>
          <input
            type="text"
            value={row.policyExp}
            onChange={(e) => update('policyExp', e.target.value)}
            placeholder="MM/DD/YYYY"
            className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
          />
        </div>
      </div>
    </div>
  );
}

export default function InputForm({ onProcess, disabled }) {
  const [entity, setEntity] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [certificateHolder, setCertificateHolder] = useState('');
  const [dateError, setDateError] = useState('');
  const [insuranceRows, setInsuranceRows] = useState(
    Object.fromEntries(INSURANCE_ROWS.map((r) => [r.key, { ...DEFAULT_ROW }]))
  );

  const validateDate = (value) => {
    if (!value) {
      setDateError('');
      return true;
    }
    const regex = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;
    if (!regex.test(value)) {
      setDateError('Format must be MM/DD/YYYY');
      return false;
    }
    setDateError('');
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (date && !validateDate(date)) return;

    // Build insurance fields: convert 'keep'->undefined, 'add'->true, 'remove'->false
    const insFields = {};
    for (const { key } of INSURANCE_ROWS) {
      const row = insuranceRows[key];
      const converted = {};
      converted.addlInsd = row.addlInsd === 'keep' ? undefined : row.addlInsd === 'add';
      converted.subrWvd = row.subrWvd === 'keep' ? undefined : row.subrWvd === 'add';
      converted.policyEff = row.policyEff || undefined;
      converted.policyExp = row.policyExp || undefined;
      // Only include row if user changed something
      if (converted.addlInsd !== undefined || converted.subrWvd !== undefined || converted.policyEff || converted.policyExp) {
        insFields[key] = converted;
      }
    }

    onProcess({
      entity: entity || undefined,
      date: date || undefined,
      description: description.trim() || undefined,
      certificateHolder: certificateHolder.trim() || undefined,
      ...insFields,
    });
  };

  const isValid = !dateError;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Entity Selector */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Entity
        </label>
        <select
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          <option value="">Default (no entity)</option>
          {ENTITIES.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Date (MM/DD/YYYY)
        </label>
        <input
          type="text"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            if (dateError) validateDate(e.target.value);
          }}
          onBlur={() => validateDate(date)}
          placeholder="03/10/2026"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        {dateError && (
          <p className="text-red-500 text-xs mt-1">{dateError}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Description of Operations
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="PROJECT: All 7-Eleven and Speedway convenient store locations..."
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Certificate Holder
        </label>
        <textarea
          value={certificateHolder}
          onChange={(e) => setCertificateHolder(e.target.value)}
          rows={4}
          placeholder={"Company Name, LLC\n123 Main Street, Suite 100\nCity, ST 12345"}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        />
      </div>

      {/* Insurance Row Controls */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-700">Insurance Rows</h3>
        {INSURANCE_ROWS.map((r) => (
          <InsuranceRowInput
            key={r.key}
            label={r.label}
            row={insuranceRows[r.key]}
            onChange={(v) => setInsuranceRows((prev) => ({ ...prev, [r.key]: v }))}
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={!isValid || disabled}
        className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {disabled ? 'Processing...' : 'Process All PDFs'}
      </button>
    </form>
  );
}
