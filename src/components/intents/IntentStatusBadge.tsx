import './IntentStatusBadge.css';
import type { IntentResponse } from '@/types/intents';

interface IntentStatusBadgeProps {
  status: IntentResponse['status'];
}

const IntentStatusBadge = ({ status }: IntentStatusBadgeProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'ACTIVE':
        return {
          label: 'Ativa',
          className: 'status-badge-active',
          icon: '✓',
        };
      case 'INACTIVE':
        return {
          label: 'Inativa',
          className: 'status-badge-inactive',
          icon: '○',
        };
      case 'SUGGESTED':
        return {
          label: 'Sugerida',
          className: 'status-badge-suggested',
          icon: '💡',
        };
      default:
        return {
          label: status,
          className: 'status-badge-default',
          icon: '',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={`status-badge ${config.className}`}>
      {config.icon && <span className="status-badge-icon">{config.icon}</span>}
      <span className="status-badge-label">{config.label}</span>
    </span>
  );
};

export default IntentStatusBadge;


