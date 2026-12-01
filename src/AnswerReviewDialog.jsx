import React, { useEffect, useId, useRef } from "react";

export default function AnswerReviewDialog({ children, onClose, returnFocusRef }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const previous = returnFocusRef?.current || document.activeElement;
    dialog.current.showModal();
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={dialog} className="answer-review-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="answer-review-dialog-header">
      <h2 id={titleId}>Answer review</h2>
      <button type="button" className="secondary-button" onClick={onClose} autoFocus aria-label="Close answer review">Close</button>
    </header>
    {children}
  </dialog>;
}
