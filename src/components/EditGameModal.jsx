import { useState } from 'react';
import { updateGame } from '../api';
import DirectoryBrowserModal from './DirectoryBrowserModal';
import { TIPO_ARQUIVO_OPTIONS } from '../utils/tipoArquivo';

export default function EditGameModal({ game, onClose, onSaved }) {
    const [descricao, setDescricao] = useState(game.descricao || '');
    const [imagem, setImagem] = useState(game.imagem || '');
    const [url, setUrl] = useState(game.caminho || game.url || '');
    const [plataforma, setPlataforma] = useState(game.plataforma || 'PS5');
    const [tipoArquivo, setTipoArquivo] = useState(game.tipoArquivo || 'FOLDER');
    const [versao, setVersao] = useState(game.versao || '');

    const [showBrowser, setShowBrowser] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState(null);

    async function handleSubmit(e) {
        e.preventDefault();
        setErro(null);

        if (!descricao.trim() || !url.trim()) {
            setErro('Descrição e caminho são obrigatórios.');
            return;
        }

        setSalvando(true);
        try {
            const atualizado = await updateGame(game.id, {
                descricao: descricao.trim(),
                imagem: imagem.trim() || null,
                url: url.trim(),
                plataforma,
                tipoArquivo,
                versao: versao.trim() || null,
            });
            onSaved(atualizado);
        } catch (err) {
            console.error(err);
            setErro('Não foi possível salvar as alterações.');
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="modal-overlay" style={{ '--drive-color': 'var(--accent)' }}>
            <div className="modal">
                <h2>Editar Jogo</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Descrição</label>
                        <input
                            type="text"
                            value={descricao}
                            onChange={(e) => setDescricao(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Nome do arquivo de capa</label>
                        <input
                            type="text"
                            value={imagem}
                            onChange={(e) => setImagem(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Caminho em disco</label>
                        <div className="destino-picker">
                            <div className="destino-selecionado">
                                {url || 'Nenhum caminho selecionado'}
                            </div>
                            <button
                                type="button"
                                className="ghost-btn"
                                onClick={() => setShowBrowser(true)}
                            >
                                Selecionar pasta/arquivo
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Plataforma</label>
                        <div className="platform-versao-row">
                            <div className="platform-toggle" style={{ marginTop: 0 }}>
                                {['PS1', 'PS2', 'PS3', 'PS4', 'PS5', 'SWITCH'].map((p) => (
                                    <button
                                        type="button"
                                        key={p}
                                        className={`platform-toggle-btn ${plataforma === p ? 'active' : ''}`}
                                        onClick={() => setPlataforma(p)}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Versão</label>
                        <input
                            type="text"
                            className="versao-input"
                            placeholder="Versão (PPSA3#)"
                            value={versao}
                            onChange={(e) => setVersao(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Tipo de Arquivo</label>
                        <div className="platform-toggle tipo-toggle">
                            {TIPO_ARQUIVO_OPTIONS.map((opt) => (
                                <button
                                    type="button"
                                    key={opt.value}
                                    className={`platform-toggle-btn ${tipoArquivo === opt.value ? 'active' : ''}`}
                                    onClick={() => setTipoArquivo(opt.value)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {erro && <div className="state-msg error">{erro}</div>}

                    <div className="modal-actions">
                        <button type="button" className="ghost-btn" onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className="copy-btn" disabled={salvando}>
                            {salvando ? 'Salvando...' : 'Salvar alterações'}
                        </button>
                    </div>
                </form>
            </div>

            {showBrowser && (
                <DirectoryBrowserModal
                    mostrarArquivos
                    permitirArquivos
                    onSelect={(caminho) => {
                        setUrl(caminho);
                        setShowBrowser(false);
                    }}
                    onClose={() => setShowBrowser(false)}
                />
            )}
        </div>
    );
}