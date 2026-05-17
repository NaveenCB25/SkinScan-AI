/**
 * Spinner.jsx — Animated loading indicator
 */

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  return (
    <div
      className={`${sizes[size]} rounded-full border-teal-500/30 border-t-teal-500 animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
