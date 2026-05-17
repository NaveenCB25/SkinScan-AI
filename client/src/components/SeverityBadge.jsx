/**
 * SeverityBadge.jsx — Color-coded severity indicator
 */

export default function SeverityBadge({ severity }) {
  const config = {
    mild: {
      className: 'badge-mild',
      icon: '🟢',
      label: 'Mild',
    },
    moderate: {
      className: 'badge-moderate',
      icon: '🟡',
      label: 'Moderate',
    },
    severe: {
      className: 'badge-severe',
      icon: '🔴',
      label: 'Severe',
    },
  };

  const { className, icon, label } = config[severity] || config.mild;

  return (
    <span className={className}>
      <span>{icon}</span>
      {label}
    </span>
  );
}
