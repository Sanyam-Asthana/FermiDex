import Pokeball from './Pokeball';

interface Props {
  message?: string;
}

export default function LoadingSpinner({ message = 'Loading...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Pokeball size={60} spinning />
      <p className="text-gray-400 text-lg">{message}</p>
    </div>
  );
}
