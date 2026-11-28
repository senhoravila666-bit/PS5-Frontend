import { useEffect, useRef, useState } from 'react';
import {
    fetchGameDetail,
    startCopy,
    fetchCopyStatus,
    fetchAllCopies,
    pauseCopy,
    resumeCopy,
    cancelCopy,
    deleteGame,
    coverUrl,
} from '../api.js';
import { formatBytes, getDriveLetter } from '../utils/format.js';
import CopyProgress from './CopyProgress.jsx';
import DirectoryBrowserModal from './DirectoryBrowserModal.jsx';
import EditGameModal from './EditGameModal.jsx';
import { carregarDestinos, salvarDestinos } from '../utils/destinosFixados.js';

const POLL_INTERVAL_MS = 800;
const STATUS_FINALIZADOS = ['DONE', 'ERROR', 'CANCELLED'];

export default function GameDetail({ id, driveColors, fallbackColor, onBack }) {
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    const [showEdit, setShowEdit] = useState(false);

    const [destino, setDestino] = useState('');
    const [destinosFixados, setDestinosFixados] = useState(() => {
        try {
            return carregarDestinos(window.localStorage);
        } catch (e) {
            return [];
        }
    });
    const [erroAtalho, setErroAtalho] = useState(null);
    const [showBrowser, setShowBrowser] = useState(false);
    const [copyStatus, setCopyStatus] = useState(null);
    const [copyError, setCopyError] = useState(null);
    const timerRef = useRef(null);

    const [excluindo, setExcluindo] = useState(false);

    async function carregar() {
        setLoading(true);
        setErrorMsg(null);
        try {
            const data = await fetchGameDetail(id);
            setGame(data);

            // Recupera uma cópia já em andamento (ou recém-finalizada) deste jogo,
            // caso o usuário tenha saído da tela e voltado.
            try {
                const todasCopias = await fetchAllCopies();
                const copiaDoJogo = todasCopias.find((c) => c.jogoId === id);
                if (copiaDoJogo) setCopyStatus(copiaDoJogo);
            } catch (e) {
                // não crítico — só não recupera o progresso da cópia
            }
        } catch (e) {
            setErrorMsg(e.message || 'Não foi possível carregar os detalhes do jogo.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        carregar();
        return () => clearInterval(timerRef.current);
    }, [id]);

    useEffect(() => {
        if (!copyStatus || STATUS_FINALIZADOS.includes(copyStatus.status)) {
            clearInterval(timerRef.current);
            return;
        }
        timerRef.current = setInterval(async () => {
            try {
                const status = await fetchCopyStatus(copyStatus.jobId);
                setCopyStatus(status);
            } catch (e) {
                clearInterval(timerRef.current);
            }
        }, POLL_INTERVAL_MS);
        return () => clearInterval(timerRef.current);
    }, [copyStatus]);

    async function handleCopy() {
        if (!destino.trim()) return;
        setCopyError(null);
        try {
            const iniciado = await startCopy(id, destino.trim());
            setCopyStatus({ jobId: iniciado.jobId, status: 'RUNNING', progresso: 0, bytesCopiados: 0, totalBytes: 0 });
        } catch (e) {
            setCopyError(e.message || 'Falha ao iniciar a cópia.');
        }
    }

    function atualizarAtalhos(destinos) {
        try {
            salvarDestinos(window.localStorage, destinos);
            setDestinosFixados(destinos);
            setErroAtalho(null);
        } catch (e) {
            setErroAtalho('Não foi possível salvar os atalhos neste navegador.');
        }
    }

    async function handlePause() {
        try {
            await pauseCopy(copyStatus.jobId);
            setCopyStatus(await fetchCopyStatus(copyStatus.jobId));
        } catch (e) {
            setCopyError(e.message || 'Falha ao pausar a cópia.');
        }
    }

    async function handleResume() {
        try {
            await resumeCopy(copyStatus.jobId);
            setCopyStatus(await fetchCopyStatus(copyStatus.jobId));
        } catch (e) {
            setCopyError(e.message || 'Falha ao retomar a cópia.');
        }
    }

    async function handleCancel() {
        const confirmar = window.confirm('Cancelar a cópia? Os arquivos já copiados no destino serão removidos.');
        if (!confirmar) return;

        try {
            await cancelCopy(copyStatus.jobId);
            setCopyStatus(await fetchCopyStatus(copyStatus.jobId));
        } catch (e) {
            setCopyError(e.message || 'Falha ao cancelar a cópia.');
        }
    }

    async function handleExcluir() {
        const confirmar = window.confirm(
            `Remover "${game.descricao}" do catálogo? Isso NÃO apaga os arquivos em disco, só o registro.`
        );
        if (!confirmar) return;

        setExcluindo(true);
        try {
            await deleteGame(id);
            onBack();
        } catch (e) {
            setErrorMsg(e.message || 'Falha ao excluir o registro.');
            setExcluindo(false);
        }
    }

    if (loading) return <div className="state-msg">Carregando detalhes...</div>;
    if (errorMsg && !game) return <div className="state-msg error">{errorMsg}</div>;

    const drive = getDriveLetter(game.caminho);
    const color = driveColors[drive] || fallbackColor;
    const capa = coverUrl(game.imagemUrl);

    return (
        <div className="detail-page" style={{ '--drive-color': color }}>
            <button className="back-btn" onClick={onBack}>
                ← Voltar para a lista
            </button>

            <div className="detail-content">
                <div className="detail-cover">
                    {capa ? (
                        <img src={capa} alt={game.descricao} />
                    ) : (
                        <div className="cover-placeholder large">
                            <span>{game.descricao.slice(0, 1).toUpperCase()}</span>
                        </div>
                    )}
                </div>

                <div className="detail-info">
                    <span className="detail-drive-tag">Unidade {drive}:</span>
                    {game.plataforma && <span className="detail-plataforma-tag badge-plataforma">{game.plataforma}</span>}
                    {game.versao && <span className="detail-plataforma-tag badge-versao">{game.versao}</span>}

                    <h1>
                        {game.descricao}
                        <button className="edit-icon-btn" onClick={() => setShowEdit(true)} title="Editar jogo">
                            ✎
                        </button>
                    </h1>

                    <dl className="detail-stats">
                        <div>
                            <dt>Tamanho</dt>
                            <dd>{game.acessivel ? formatBytes(game.tamanhoBytes) : 'indisponível'}</dd>
                        </div>
                        <div>
                            <dt>Status do caminho</dt>
                            <dd className={game.acessivel ? 'ok' : 'warn'}>
                                {game.acessivel ? 'Acessível' : 'Não encontrado em disco'}
                            </dd>
                        </div>
                        <div>
                            <dt>Caminho de origem</dt>
                            <dd className="mono">{game.caminho}</dd>
                        </div>
                    </dl>

                    {!copyStatus && (
                        <div className="copy-form">
                            <div className="destino-picker">
                                <button type="button" className="ghost-btn" onClick={() => setShowBrowser(true)}>
                                    📁 Escolher pasta de destino
                                </button>
                                {destino ? (
                                    <span className="destino-selecionado mono">{destino}</span>
                                ) : (
                                    <span className="field-hint">Nenhuma pasta selecionada ainda</span>
                                )}
                            </div>
                            {destino && !destinosFixados.includes(destino) && (
                                <button type="button" className="ghost-btn small" onClick={() => atualizarAtalhos([...destinosFixados, destino])}>
                                    Fixar pasta de destino
                                </button>
                            )}
                            {destinosFixados.length > 0 && (
                                <div className="destinos-fixados">
                                    <span className="field-hint">Pastas fixadas</span>
                                    {destinosFixados.map((caminho) => (
                                        <div className="destino-atalho" key={caminho}>
                                            <button type="button" className="ghost-btn small destino-atalho-caminho" onClick={() => setDestino(caminho)} title={caminho}>
                                                📌 {caminho}
                                            </button>
                                            <button type="button" className="ghost-btn small" onClick={() => atualizarAtalhos(destinosFixados.filter((d) => d !== caminho))} aria-label={`Desafixar ${caminho}`}>
                                                Desafixar
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {erroAtalho && <p className="copy-progress-error-msg" role="alert">{erroAtalho}</p>}
                            <button className="copy-btn" onClick={handleCopy} disabled={!game.acessivel || !destino}>
                                Copiar para pasta de destino
                            </button>
                            {copyError && <p className="copy-progress-error-msg">{copyError}</p>}
                        </div>
                    )}

                    {showBrowser && (
                        <DirectoryBrowserModal
                            mostrarArquivos
                            onClose={() => setShowBrowser(false)}
                            onSelect={(caminho) => {
                                setDestino(caminho);
                                setShowBrowser(false);
                            }}
                        />
                    )}

                    {copyStatus && (
                        <CopyProgress status={copyStatus} onPause={handlePause} onResume={handleResume} onCancel={handleCancel} />
                    )}

                    {copyStatus && STATUS_FINALIZADOS.includes(copyStatus.status) && (
                        <button className="ghost-btn small" onClick={() => setCopyStatus(null)} style={{ marginTop: 12 }}>
                            Nova cópia
                        </button>
                    )}

                    <div className="danger-zone">
                        <button className="danger-btn" onClick={handleExcluir} disabled={excluindo}>
                            {excluindo ? 'Excluindo...' : 'Excluir do catálogo'}
                        </button>
                    </div>

                    {errorMsg && <p className="copy-progress-error-msg">{errorMsg}</p>}
                </div>
            </div>

            {showEdit && (
                <EditGameModal
                    game={game}
                    onClose={() => setShowEdit(false)}
                    onSaved={(atualizado) => {
                        setGame(atualizado);
                        setShowEdit(false);
                    }}
                />
            )}
        </div>
    );
}