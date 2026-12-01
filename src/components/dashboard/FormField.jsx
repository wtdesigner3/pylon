export function FormField({
  label,
  required = false,
  hint = "",
  error = "",
  className = "",
  children,
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-[#121417]">
          {label}
          {required && <span className="ml-1 text-[#DB2A27]">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-[11px] text-slate-400">{hint}</p>}
      {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}
