interface Props {
  size?: number;
  spinning?: boolean;
  className?: string;
}

export default function Pokeball({ size = 40, spinning = false, className = '' }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`${spinning ? 'pokeball-spin' : ''} ${className}`}
    >
      <circle cx="50" cy="50" r="48" fill="white" stroke="#333" strokeWidth="3" />
      <path d="M 2 50 A 48 48 0 0 1 98 50 Z" fill="#e53e3e" />
      <line x1="2" y1="50" x2="98" y2="50" stroke="#333" strokeWidth="4" />
      <circle cx="50" cy="50" r="12" fill="white" stroke="#333" strokeWidth="4" />
      <circle cx="50" cy="50" r="6" fill="#f0f0f0" />
    </svg>
  );
}
