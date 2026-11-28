import {useEffect, useMemo, useState} from 'react';
import GameGrid from './components/GameGrid';
import GameDetail from './components/GameDetail';
import CreateGameModal from './components/CreateGameModal';
import CopiesWidget from './components/CopiesWidget';
import {fetchGames} from './api';
import {getDriveLetter} from './utils/format';
import {TIPO_ARQUIVO_COLORS, tipoArquivoLabel} from './utils/tipoArquivo';

const DRIVE_COLORS = {
    D: '#00D4FF',
    E: '#FF2E63',
    F: '#7CFF6B',
    G: '#d0ff00',
    H: '#B388FF',
    I: '#FF9F5A',
    J: '#ffa299',
    K: '#6aff83',
    L: '#00D',
    M: '#FFC93C',
    N: '#7CF',
    O: '#FF2E69',
    P: '#3cc1ff',
    Q: '#ff3cbe',
    R: 'rgb(208 255 0)',
};
const FALLBACK_COLOR = '#8892B0';

const PLATAFORMA_COLORS = {
    PS5: '#e75c75',
    PS4: '#0070D1',
    PS3: '',
    PS2: '',
    PS1: '',
    SWITCH: '#e60012',
    'Sem categoria': '#ffffff',
};

export default function App() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    const [query, setQuery] = useState('');
    const [selectedDrive, setSelectedDrive] = useState(null);
    const [selectedPlataforma, setSelectedPlataforma] = useState(null);
    const [selectedTipoArquivo, setSelectedTipoArquivo] = useState(null);

    const [selectedId, setSelectedId] = useState(null);
    const [showCreate, setShowCreate] = useState(false);

    const [viewMode, setViewMode] = useState(
        () => localStorage.getItem('ps5-view-mode') || 'cards-large'
    );

    useEffect(() => {
        localStorage.setItem('ps5-view-mode', viewMode);
    }, [viewMode]);

    async function carregarJogos() {
        setLoading(true);
        setErrorMsg(null);
        try {
            const data = await fetchGames();
            setGames(data);
        } catch (err) {
            console.error(err);
            setErrorMsg('Não foi possível carregar a lista de jogos.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        carregarJogos();
    }, []);

    const driveCounts = useMemo(() => {
        const counts = {};
        games.forEach((g) => {
            const drive = getDriveLetter(g.url);
            if (!drive) return;
            counts[drive] = (counts[drive] || 0) + 1;
        });
        return counts;
    }, [games]);

    const drives = useMemo(() => Object.keys(driveCounts).sort(), [driveCounts]);

    const plataformaCounts = useMemo(() => {
        const counts = {};
        games.forEach((g) => {
            const chave = g.plataforma || 'Sem categoria';
            counts[chave] = (counts[chave] || 0) + 1;
        });
        return counts;
    }, [games]);

    const plataformas = useMemo(
        () => Object.keys(plataformaCounts).sort(),
        [plataformaCounts]
    );

    const tipoArquivoCounts = useMemo(() => {
        const counts = {};
        games.forEach((g) => {
            const chave = g.tipoArquivo || 'Sem categoria';
            counts[chave] = (counts[chave] || 0) + 1;
        });
        return counts;
    }, [games]);

    const tiposArquivo = useMemo(
        () => Object.keys(tipoArquivoCounts).sort(),
        [tipoArquivoCounts]
    );

    const filtered = useMemo(() => {
        let lista = games;

        if (selectedDrive) {
            lista = lista.filter((g) => getDriveLetter(g.url) === selectedDrive);
        }
        if (selectedPlataforma) {
            lista = lista.filter(
                (g) => (g.plataforma || 'Sem categoria') === selectedPlataforma
            );
        }
        if (selectedTipoArquivo) {
            lista = lista.filter(
                (g) => (g.tipoArquivo || 'Sem categoria') === selectedTipoArquivo
            );
        }
        if (query.trim()) {
            const q = query.trim().toLowerCase();
            lista = lista.filter((g) => g.descricao.toLowerCase().includes(q) || (g.versao || '').toLowerCase().includes(q));
        }

        return [...lista].sort((a, b) =>
            a.descricao.localeCompare(b.descricao, 'pt-BR', {sensitivity: 'base'})
        );
    }, [games, selectedDrive, selectedPlataforma, selectedTipoArquivo, query]);

    function abrirJogo(id) {
        setSelectedId(id);
    }

    if (selectedId) {
        return (
            <div className="app-shell">
                <GameDetail
                    id={selectedId}
                    driveColors={DRIVE_COLORS}
                    fallbackColor={FALLBACK_COLOR}
                    onBack={() => {
                        setSelectedId(null);
                        carregarJogos();
                    }}
                />
                <CopiesWidget onOpenGame={abrirJogo}/>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <header className="topbar">
                <div className="brand">
                    <div className="brand-icon">🎮</div>
                    <div className="brand-title">
                        <span className="brand-name">Biblioteca</span>
                        <span className="brand-consoles">
                            <span className="console-badge ps5">PS5</span>
                            <span className="console-badge ps4">PS4</span>
                            <span className="console-badge ps3">PS3</span>
                            <span className="console-badge ps2">PS2</span>
                            <span className="console-badge ps1">PS1</span>
                            <span className="console-badge switch">SWITCH</span>
                        </span>
                    </div>
                </div>

                <input
                    className="search-input"
                    type="text"
                    placeholder="Buscar jogo pelo nome ou versão"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                <button className="refresh-btn" onClick={carregarJogos} disabled={loading}>
                    {loading ? 'Atualizando...' : 'Atualizar'}
                </button>

                <button className="refresh-btn" onClick={() => setShowCreate(true)}>
                    + Cadastrar Jogo
                </button>
            </header>

            <div className="toolbar-row">
                <div className="drive-filters">
                    <button
                        className={`drive-chip ${!selectedDrive ? 'active' : ''}`}
                        style={{'--drive-color': FALLBACK_COLOR}}
                        onClick={() => setSelectedDrive(null)}
                    >
                        Todos <span className="drive-chip-count">{games.length}</span>
                    </button>
                    {drives.map((d) => (
                        <button
                            key={d}
                            className={`drive-chip ${selectedDrive === d ? 'active' : ''}`}
                            style={{'--drive-color': DRIVE_COLORS[d] || FALLBACK_COLOR}}
                            onClick={() => setSelectedDrive(d)}
                        >
                            {d}: <span className="drive-chip-count">{driveCounts[d]}</span>
                        </button>
                    ))}
                </div>

                <div className="toolbar-right">
                    <div className="filters-group">
                        <button
                            className={`drive-chip ${!selectedPlataforma ? 'active' : ''}`}
                            style={{'--drive-color': FALLBACK_COLOR}}
                            onClick={() => setSelectedPlataforma(null)}
                        >
                            Todos <span className="drive-chip-count">{games.length}</span>
                        </button>
                        {plataformas.map((p) => (
                            <button
                                key={p}
                                className={`drive-chip ${selectedPlataforma === p ? 'active' : ''}`}
                                style={{'--drive-color': PLATAFORMA_COLORS[p] || FALLBACK_COLOR}}
                                onClick={() => setSelectedPlataforma(p)}
                            >
                                {p} <span className="drive-chip-count">{plataformaCounts[p]}</span>
                            </button>
                        ))}
                    </div>

                    <div className="filters-group">
                        <button
                            className={`drive-chip ${!selectedTipoArquivo ? 'active' : ''}`}
                            style={{'--drive-color': FALLBACK_COLOR}}
                            onClick={() => setSelectedTipoArquivo(null)}
                        >
                            Todos <span className="drive-chip-count">{games.length}</span>
                        </button>
                        {tiposArquivo.map((t) => (
                            <button
                                key={t}
                                className={`drive-chip ${selectedTipoArquivo === t ? 'active' : ''}`}
                                style={{'--drive-color': TIPO_ARQUIVO_COLORS[t] || FALLBACK_COLOR}}
                                onClick={() => setSelectedTipoArquivo(t)}
                            >
                                {tipoArquivoLabel(t)}{' '}
                                <span className="drive-chip-count">{tipoArquivoCounts[t]}</span>
                            </button>
                        ))}
                    </div>

                    <div className="view-mode-toggle">
                        <button
                            className={`view-mode-btn ${viewMode === 'cards-large' ? 'active' : ''}`}
                            onClick={() => setViewMode('cards-large')}
                            title="Cards grandes"
                        >
                            ▦
                        </button>
                        <button
                            className={`view-mode-btn ${viewMode === 'cards-small' ? 'active' : ''}`}
                            onClick={() => setViewMode('cards-small')}
                            title="Cards pequenos"
                        >
                            ▤
                        </button>
                        <button
                            className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
                            onClick={() => setViewMode('list')}
                            title="Lista"
                        >
                            ☰
                        </button>
                    </div>
                </div>
            </div>

            {errorMsg && <div className="state-msg error">{errorMsg}</div>}
            {!errorMsg && !loading && filtered.length === 0 && (
                <div className="state-msg">Nenhum jogo encontrado.</div>
            )}

            <GameGrid
                games={filtered}
                viewMode={viewMode}
                driveColors={DRIVE_COLORS}
                fallbackColor={FALLBACK_COLOR}
                onSelect={abrirJogo}
            />

            {showCreate && (
                <CreateGameModal
                    onClose={() => setShowCreate(false)}
                    onCreated={() => {
                        setShowCreate(false);
                        carregarJogos();
                    }}
                />
            )}

            <CopiesWidget onOpenGame={abrirJogo}/>
        </div>
    );
}