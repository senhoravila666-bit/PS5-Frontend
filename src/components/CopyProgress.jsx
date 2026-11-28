import { formatBytes, formatEta, formatSpeed } from '../utils/format.js';

export default function CopyProgress({ status, onPause, onResume, onCancel }) {
    if (!status) return null;

    const {
        status: estado,
        progresso,
        bytesCopiados,
        totalBytes,
        velocidadeBytesPorSegundo,
        tempoRestanteSegundos,
        mensagemErro,
    } = status;

    const isRunning = estado === 'RUNNING';
    const isPaused = estado === 'PAUSED';
    const isDone = estado === 'DONE';
    const isError = estado === 'ERROR';
    const isCancelled = estado === 'CANCELLED';
    const isActive = isRunning || isPaused;

    return (
        <div
            className={`copy-progress-card ${isDone ? 'done' : ''} ${isError ? 'error' : ''} ${isPaused ? 'paused' : ''} ${
                isCancelled ? 'cancelled' : ''
            }`}
        >
            <div className="copy-progress-header">
        <span className="copy-progress-title">
          {isDone && '✓ Cópia concluída'}
            {isError && '✕ Erro na cópia'}
            {isCancelled && '⊘ Cópia cancelada'}
            {isPaused && '⏸ Pausado'}
            {isRunning && 'Copiando...'}
        </span>
                {isActive && <span className="copy-progress-percent">{progresso}%</span>}
            </div>

            <div className="progress-track">
                <div className={`progress-fill ${isRunning ? 'animated' : ''}`} style={{ width: `${progresso}%` }} />
            </div>

            {isError ? (
                <p className="copy-progress-error-msg">{mensagemErro || 'Falha desconhecida ao copiar os arquivos.'}</p>
            ) : (
                <div className="copy-progress-stats">
          <span>
            {formatBytes(bytesCopiados)} de {formatBytes(totalBytes)}
          </span>
                    {isRunning && (
                        <>
                            <span className="dot">•</span>
                            <span>{formatSpeed(velocidadeBytesPorSegundo)}</span>
                            <span className="dot">•</span>
                            <span>{formatEta(tempoRestanteSegundos)}</span>
                        </>
                    )}
                </div>
            )}

            {isActive && (
                <div className="copy-progress-actions">
                    {isRunning && (
                        <button className="ghost-btn small" onClick={onPause}>
                            ⏸ Pausar
                        </button>
                    )}
                    {isPaused && (
                        <button className="copy-btn small" onClick={onResume}>
                            ▶ Continuar
                        </button>
                    )}
                    <button className="danger-btn small" onClick={onCancel}>
                        ✕ Cancelar
                    </button>
                </div>
            )}
        </div>
    );
}