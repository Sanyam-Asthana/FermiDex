import { Link, useLocation } from 'react-router-dom';
import Pokeball from './Pokeball';

export default function Navbar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Pokédex' },
    { path: '/moves', label: 'Moves' },
    { path: '/types', label: 'Types' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
        <Link to="/" className="flex items-center gap-3 mr-4">
          <Pokeball size={36} />
          <span className="text-xl font-bold text-white">
            Poké<span className="text-pokered">Dex</span>
          </span>
        </Link>

        <div className="flex gap-1">
          {navItems.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                location.pathname === path
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="ml-auto text-xs text-gray-500">
          Gen I–IX · 1025 Pokémon
        </div>
      </div>
    </nav>
  );
}
