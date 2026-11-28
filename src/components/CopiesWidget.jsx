import { useEffect, useRef, useState } from 'react';
import { fetchAllCopies, pauseCopy, resumeCopy, cancelCopy, clearFinishedCopies } from '../api.js';
import CopyProgress from './CopyProgress.jsx';

const POLL_INTERVAL_MS = 2000;
const STATUS_ATIVOS = ['RUNNING', 'PAUSED'];
const STATUS_FINALIZADOS = ['DONE', 'ERROR', 'CANCELLED'];

export default function CopiesWidget({ onOpenGame }) {
    const [copias, setCopias] = useState([]);
    const [aberto, setAberto] = useState(false);
    const timerRef = useRef(null);

    async function carregar() {
        try {
            const data = await fetchAllCopies();
            setCopias(data);
        } catch (e) {
            // painel é auxiliar — falha silenciosa não deve atrapalhar o resto do app
        }
    }

    useEffect(() => {
        carregar();
        timerRef.current = setInterval(carregar, POLL_INTERVAL_MS);
        return () => clearInterval(timerRef.current);
    }, []);

    async function handlePause(jobId) {
        await pauseCopy(jobId);
        carregar();
    }

    async function handleResume(jobId) {
        await resumeCopy(jobId);
        carregar();
    }

    async function handleCancel(jobId) {
        const confirmar = window.confirm('Cancelar a cópia? Os arquivos já copiados no destino serão removidos.');
        if (!confirmar) return;
        await ancelCopy(jobId);
        carregar();
    }

    async function handleLimparFinalizadas() {
        await clearFinishedCopies();
        carregar();
    }

    if (copias.length === 0) return null;

    const ativos = copias.filter((c) => STATUS_ATIVOS.includes(c.status)).length;
    const temFinalizados = copias.some((c) => STATUS_FINALIZADOS.includes(c.status));

    return (
        <div className="copies-widget">
            {aberto && (
                <div className="copies-panel">
                    <div className="copies-panel-header">
                        <span>Cópias</span>
                        <div className="copies-panel-header-actions">
                            {temFinalizados && (
                                <button className="ghost-btn small" onClick={handleLimparFinalizadas}>
                                    Limpar concluídas
                                </button>
                            )}
                            <button className="ghost-btn small" onClick={() => setAberto(false)}>
                                Fechar
                            </button>
                        </div>
                    </div>
                    <div className="copies-panel-list">
                        {copias.map((c) => (
                            <div key={c.jobId} className="copies-panel-item" style={{ '--drive-color': 'var(--accent)' }}>
                                <button
                                    className="copies-panel-item-title"
                                    onClick={() => {
                                        onOpenGame(c.jogoId);
                                        setAberto(false);
                                    }}
                                    title="Ver detalhes do jogo"
                                >
                                    {c.jogoDescricao || 'Jogo'}
                                </button>
                                <CopyProgress
                                    status={c}
                                    onPause={() => handlePause(c.jobId)}
                                    onResume={() => handleResume(c.jobId)}
                                    onCancel={() => handleCancel(c.jobId)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <button className="copies-fab" onClick={() => setAberto((v) => !v)}>
                📦 {ativos > 0 ? `${ativos} cópia(s) em andamento` : 'Cópias'}
            </button>
        </div>
    );
}