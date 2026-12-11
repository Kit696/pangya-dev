import { GolfScene } from './components/scene/GolfScene';
import { GameHUD } from './components/ui/GameHUD';

export default function App() {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-300">
      <GolfScene />
      <GameHUD />
    </div>
  );
}
