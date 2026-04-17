import { useId, useMemo, useState } from 'react';

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7Zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z"
        />
        <path fill="currentColor" d="M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M2.1 3.51 3.51 2.1l18.39 18.39-1.41 1.41-2.31-2.31A11.2 11.2 0 0 1 12 21C5 21 2 14 2 14s1.15-2.68 3.69-4.92L2.1 3.51Zm8.06 8.06a2 2 0 0 0 2.83 2.83l-2.83-2.83ZM12 7c1.85 0 3.45.53 4.82 1.28l-1.52 1.52A5 5 0 0 0 9.8 15.3l-1.52 1.52C7.53 15.45 7 13.85 7 12c0-2.76 2.24-5 5-5Zm10 7s-.86 2-2.75 3.99l-1.45-1.45C19 15.28 20 14 20 14s-3-7-10-7c-1.04 0-2.01.15-2.91.41L5.64 5.96A11.33 11.33 0 0 1 12 5c7 0 10 7 10 7Z"
      />
    </svg>
  );
}

export function PasswordInput({
  label,
  error,
  registerProps,
  autoComplete,
  placeholder = '••••••••',
  id,
}) {
  const reactId = useId();
  const inputId = useMemo(() => id || `pwd-${reactId}`, [id, reactId]);
  const [show, setShow] = useState(false);

  return (
    <div className="form-field">
      <label htmlFor={inputId}>{label}</label>
      <div className="pwd-wrap">
        <input
          {...registerProps}
          id={inputId}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
        />
        <button
          type="button"
          className="pwd-toggle"
          aria-label={show ? 'Hide password' : 'Show password'}
          onClick={() => setShow((s) => !s)}
        >
          <EyeIcon open={show} />
        </button>
      </div>
      {error ? <div className="form-error">{error}</div> : null}
    </div>
  );
}

