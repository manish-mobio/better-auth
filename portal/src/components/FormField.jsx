export function FormField({ label, error, children }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      {children}
      {error ? <div className="form-error">{error}</div> : null}
    </div>
  );
}
