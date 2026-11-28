import { coverUrl } from '../api.js';
import { formatBytes } from "../utils/format.js";

export default function GameCard({ game, color, onClick, viewMode = 'cards' }) {
    const capa = coverUrl(game.imagemUrl);
    const inicial = game.descricao.slice(0, 1).toUpperCase();

    if (viewMode === 'list') {
        return (
            <button className="game-row" style={{ '--drive-color': color }} onClick={onClick}>
                <div className="game-row-thumb">
                    {capa ? (
                        <img src={capa} alt={game.descricao} loading="lazy" />
                    ) : (
                        <div className="cover-placeholder">
                            <span>{inicial}</span>
                        </div>
                    )}
                </div>
                <span className="game-row-name">{game.descricao}</span>
                {game.plataforma && <span className="badge">{game.plataforma}</span>}
                {game.versao && <span className="badge badge-versao">{game.versao}</span>}
                {game.drive && <span className="badge">{game.drive}:</span>}
                {game.tipoArquivo && <span className="badge">{game.tipoArquivo}</span>}
                {game.tamanho > 0 && <span className="badge badge-tamanho">{formatBytes(game.tamanho)}</span>}
            </button>
        );
    }

    return (
        <button
            className={`game-card ${viewMode === 'cards-small' ? 'small' : ''}`}
            style={{ '--drive-color': color }}
            onClick={onClick}
        >
            <div className="card-cover">
                {capa ? (
                    <img src={capa} alt={game.descricao} loading="lazy" />
                ) : (
                    <div className="cover-placeholder">
                        <span>{inicial}</span>
                    </div>
                )}
                <span className="drive-tag">{game.drive}:</span>
            </div>
            <div className="card-name">{game.descricao}</div>
            <div className="card-badges">
                {game.tipoArquivo && <span className="badge badge-tipo">{game.tipoArquivo}</span>}
                {game.tamanhoBytes > 0 && (<span className="badge badge-tamanho">
                {game.acessivel ? formatBytes(game.tamanhoBytes) : 'indisponível'}</span>)}
                {game.versao && <span className="badge badge-versao">{game.versao}</span>}
                {game.plataforma && <span className="badge badge-plataforma">{game.plataforma}</span>}
            </div>
        </button>
    );
}