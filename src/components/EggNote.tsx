import type { RefObject } from 'react';
import type { EggNote as Note } from '../eggs/useEggs';

interface EggNoteProps {
  note: Note | null;
  countRef: RefObject<HTMLSpanElement | null>;
  found: number;
  total: number;
  onStop: () => void;
}

/** Says what a typed word did, how many have been found, and how to end it. */
export function EggNote({ note, countRef, found, total, onStop }: EggNoteProps) {
  return (
    <div className={`egg-note band--black${note ? ' is-open' : ''}`}>
      <p role="status">{note?.text}</p>
      {note && (
        <p className="egg-note__foot">
          <span ref={countRef} aria-hidden="true" />
          <span>{found === total ? `All ${total} found` : `${found} of ${total} found`}</span>
          {note.running && (
            <button type="button" className="link" onClick={onStop}>
              Stop
            </button>
          )}
        </p>
      )}
    </div>
  );
}
