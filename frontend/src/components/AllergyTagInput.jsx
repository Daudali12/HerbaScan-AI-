import { Check, Plus, X } from 'lucide-react';
import { useState } from 'react';

export const COMMON_ALLERGENS = [
  'turmeric',
  'aloe vera',
  'tea tree oil',
  'honey',
  'lemon',
  'neem',
  'rosewater',
  'chamomile',
];

export default function AllergyTagInput({ value, onChange, label = 'Skin allergies' }) {
  const [draft, setDraft] = useState('');

  const addValues = (entries) => {
    const additions = entries
      .flatMap((entry) => entry.split(','))
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);

    if (additions.length === 0) return;

    const seen = new Set(value.map((item) => item.toLowerCase()));
    onChange([...value, ...additions.filter((item) => {
      if (seen.has(item)) return false;
      seen.add(item);
      return true;
    })]);
  };

  const addDraft = () => {
    addValues([draft]);
    setDraft('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addDraft();
    }
  };

  const handleChange = (event) => {
    const nextValue = event.target.value;
    if (nextValue.includes(',')) {
      const entries = nextValue.split(',');
      addValues(entries.slice(0, -1));
      setDraft(entries[entries.length - 1]);
      return;
    }
    setDraft(nextValue);
  };

  const removeValue = (allergy) => {
    onChange(value.filter((item) => item !== allergy));
  };

  return (
    <div className="allergy-input-group">
      <label className="field-label">{label}</label>
      <div className="tag-input-box" onClick={(event) => event.currentTarget.querySelector('input')?.focus()}>
        {value.map((allergy) => (
          <span className="allergy-chip" key={allergy}>
            {allergy}
            <button type="button" aria-label={`Remove ${allergy}`} onClick={() => removeValue(allergy)}>
              <X size={13} />
            </button>
          </span>
        ))}
        <input
          aria-label="Add an allergy"
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={addDraft}
          placeholder={value.length ? 'Add another…' : 'Type an ingredient and press Enter'}
        />
        {draft.trim() && (
          <button type="button" className="tag-add-button" onClick={addDraft} aria-label="Add allergy">
            <Plus size={16} />
          </button>
        )}
      </div>

      <div className="quick-picks">
        <span className="quick-picks-label">Common ingredients</span>
        <div className="quick-pick-list">
          {COMMON_ALLERGENS.map((allergen) => {
            const selected = value.some((item) => item.toLowerCase() === allergen);
            return (
              <button
                type="button"
                className={selected ? 'quick-pick selected' : 'quick-pick'}
                key={allergen}
                onClick={() => selected ? removeValue(value.find((item) => item.toLowerCase() === allergen)) : addValues([allergen])}
              >
                {selected ? <Check size={12} /> : <Plus size={12} />}
                {allergen}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
