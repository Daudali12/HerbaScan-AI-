import { AlertTriangle, Check, LoaderCircle, X } from 'lucide-react';

export default function ConfirmModal({ analysis, onConfirm, onReject, submitting, error }) {
  if (!analysis) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-observations"
      >
        <span className="confirm-modal-icon"><AlertTriangle size={22} /></span>
        <p className="eyebrow">PLEASE CHECK THIS RESULT</p>
        <h2 id="confirm-title">Do you actually have <span>{analysis.detectedIllness}</span> on your face?</h2>
        <p id="confirm-observations" className="confirm-observations">{analysis.observations}</p>
        <div className="estimate-note">
          {analysis.userReported
            ? 'You reported this concern after the scan returned Healthy Skin · Not a medical diagnosis'
            : `AI visual estimate · ${Math.round(analysis.confidence * 100)}% model confidence · Not a medical diagnosis`}
        </div>
        {error && <div className="form-error modal-error" role="alert">{error}</div>}
        <div className="confirm-actions">
          <button className="button button-primary" type="button" onClick={onConfirm} disabled={submitting}>
            {submitting ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
            {submitting ? 'Saving…' : 'Yes, Confirm'}
          </button>
          <button className="button button-quiet" type="button" onClick={onReject} disabled={submitting}>
            <X size={16} /> No, Not Present
          </button>
        </div>
      </section>
    </div>
  );
}