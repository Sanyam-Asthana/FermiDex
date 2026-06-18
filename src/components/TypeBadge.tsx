import { capitalize } from '../utils/typeColors';

interface Props {
  type: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function TypeBadge({ type, size = 'md' }: Props) {
  const sizeClass = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  }[size];

  return (
    <span
      className={`type-${type.toLowerCase()} ${sizeClass} rounded-full font-semibold text-white inline-block shadow-sm`}
      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
    >
      {capitalize(type)}
    </span>
  );
}
