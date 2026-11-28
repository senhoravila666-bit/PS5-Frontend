import GameCard from './GameCard.jsx';
import { getDriveLetter } from '../utils/format.js';

export default function GameGrid({ games, driveColors, fallbackColor, onSelect, viewMode = 'cards' }) {
    return (
        <div className={`game-grid ${viewMode}`}>
            {games.map((game) => {
                const drive = getDriveLetter(game.url);
                return (
                    <GameCard
                        key={game.id}
                        game={{ ...game, drive }}
                        color={driveColors[drive] || fallbackColor}
                        onClick={() => onSelect(game.id)}
                        viewMode={viewMode}
                    />
                );
            })}
        </div>
    );
}