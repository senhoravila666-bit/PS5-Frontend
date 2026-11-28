import { useEffect, useState } from 'react';
import { fetchDiretorios } from '../api.js';

/**
 * mostrarArquivos: exibe arquivos .rar/.zip/.7z/.iso na lista (padrão: acompanha permitirArquivos).
 * permitirArquivos: permite CLICAR num arquivo pra selecioná-lo (fecha o modal com esse caminho).
 *   - Cadastrar jogo: permitirArquivos=true (arquivo pode ser a origem do jogo).
 *   - Destino de cópia: mostrarArquivos=true, permitirArquivos=false — vê os arquivos pra se
 *     situar, mas só pastas podem ser escolhidas como destino (senão a cópia quebra).
 */
export default function DirectoryBrowserModal({
                                                  onClose,
                                                  onSelect,
                                                  permitirArquivos = false,
                                                  mostrarArquivos = permitirArquivos,
                                              }) {
    const [caminhoAtual, setCaminhoAtual] = useState(null);
    const [caminhoPai, setCaminhoPai] = useState(null);
    const [itens, setItens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);

    async function carregar(caminho) {
        setLoading(true);
        setErro(null);
        try {
            const data = await fetchDiretorios(caminho);
            setCaminhoAtual(data.caminhoAtual);
            setCaminhoPai(data.caminhoPai);
            setItens(data.subDiretorios || []);
        } catch (e) {
            setErro(e.message || 'Falha ao listar pastas.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        carregar(null); // começa mostrando as unidades disponíveis
    }, []);

    function voltar() {
        carregar(caminhoPai || null);
    }

    function handleClickItem(item) {
        if (item.tipo === 'PASTA') {
            carregar(item.caminho);
        } else if (permitirArquivos) {
            onSelect(item.caminho);
        }
        // arquivo + !permitirArquivos: só exibição, clique não faz nada
    }

    const itensExibidos = mostrarArquivos ? itens : itens.filter((i) => i.tipo === 'PASTA');

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal browser-modal" onClick={(e) => e.stopPropagation()}>
                <h2>{permitirArquivos ? 'Escolher pasta ou arquivo do jogo' : 'Escolher pasta de destino'}</h2>

                <div className="browser-path-bar">
                    {caminhoAtual && (
                        <button className="ghost-btn small" onClick={voltar}>
                            ← Voltar
                        </button>
                    )}
                    <span className="browser-current-path mono">{caminhoAtual || 'Unidades disponíveis'}</span>
                </div>

                <div className="browser-list">
                    {loading && <div className="state-msg">Carregando...</div>}
                    {!loading && erro && <div className="state-msg error">{erro}</div>}
                    {!loading && !erro && itensExibidos.length === 0 && (
                        <div className="state-msg">Nada encontrado aqui.</div>
                    )}
                    {!loading &&
                        !erro &&
                        itensExibidos.map((item) => {
                            const clicavel = item.tipo === 'PASTA' || permitirArquivos;
                            return (
                                <button
                                    key={item.caminho}
                                    className={`browser-item ${item.tipo === 'ARQUIVO' ? 'browser-item-file' : ''} ${
                                        !clicavel ? 'browser-item-disabled' : ''
                                    }`}
                                    onClick={() => handleClickItem(item)}
                                    disabled={!clicavel}
                                    title={!clicavel ? 'Arquivos não podem ser o destino de uma cópia' : undefined}
                                >
                                    {item.tipo === 'PASTA' ? '📁' : '📄'} {item.nome}
                                </button>
                            );
                        })}
                </div>

                <div className="modal-actions">
                    <button className="ghost-btn" onClick={onClose}>
                        Cancelar
                    </button>
                    <button className="copy-btn" onClick={() => onSelect(caminhoAtual)} disabled={!caminhoAtual}>
                        Selecionar esta pasta
                    </button>
                </div>
            </div>
        </div>
    );
}