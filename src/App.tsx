import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from './components/Navbar';
import PokedexPage from './pages/PokedexPage';
import PokemonDetailPage from './pages/PokemonDetailPage';
import MovesPage from './pages/MovesPage';
import MoveDetailPage from './pages/MoveDetailPage';
import TypesPage from './pages/TypesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: 1000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<PokedexPage />} />
          <Route path="/pokemon/:id" element={<PokemonDetailPage />} />
          <Route path="/moves" element={<MovesPage />} />
          <Route path="/moves/:name" element={<MoveDetailPage />} />
          <Route path="/types" element={<TypesPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
