export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-3xl border border-stone-200 bg-white/90 p-6 shadow-sm ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
