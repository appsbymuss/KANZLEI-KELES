export function CornerMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 240 240"
      fill="none"
      preserveAspectRatio="none"
    >
      <path d="M239 1H105C47 1 1 47 1 105v134M239 19H107c-48 0-88 40-88 88v132" stroke="currentColor" strokeOpacity=".55" />
      <path d="M239 37H109c-38 0-70 32-70 70v132" stroke="currentColor" strokeOpacity=".28" />
    </svg>
  );
}
