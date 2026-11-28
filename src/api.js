const BASE_URL = 'http://localhost:8080/api';

async function handle(res, mensagemErro) {
    if (!res.ok) {
        let detalhe = mensagemErro;
        try {
            const corpo = await res.json();
            if (corpo?.mensagem) detalhe = corpo.mensagem;
        } catch (e) {
            // resposta sem corpo JSON, mantém a mensagem padrão
        }
        throw new Error(detalhe);
    }
    if (res.status === 204) return null;
    return res.json();
}

export async function fetchGames() {
    const res = await fetch(`${BASE_URL}/jogos`);
    return handle(res, 'Falha ao listar jogos');
}

/** Cadastra um novo jogo no catálogo. payload: { descricao, imagem, url }. */
export async function createGame(payload) {
    const res = await fetch(`${BASE_URL}/jogos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return handle(res, 'Falha ao cadastrar jogo');
}

export async function fetchGameDetail(id) {
    const res = await fetch(`${BASE_URL}/jogos/${id}`);
    return handle(res, 'Falha ao carregar detalhes do jogo');
}

export async function updateDescricao(id, descricao) {
    const res = await fetch(`${BASE_URL}/jogos/${id}/descricao`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ descricao }),
    });
    return handle(res, 'Falha ao atualizar descrição');
}

/** Edita o jogo por completo: descricao, imagem (nome do arquivo de capa) e url (caminho). */
export async function updateGame(id, payload) {
    const res = await fetch(`${BASE_URL}/jogos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return handle(res, 'Falha ao atualizar o jogo');
}

export async function deleteGame(id) {
    const res = await fetch(`${BASE_URL}/jogos/${id}`, { method: 'DELETE' });
    return handle(res, 'Falha ao excluir jogo');
}

/** Inicia a cópia em background. Retorna { jobId, origem, destino }. */
export async function startCopy(id, destino) {
    const res = await fetch(`${BASE_URL}/jogos/${id}/copiar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destino }),
    });
    return handle(res, 'Falha ao iniciar cópia');
}

/** Consulta o progresso de um job de cópia. */
export async function fetchCopyStatus(jobId) {
    const res = await fetch(`${BASE_URL}/copias/${jobId}`);
    return handle(res, 'Falha ao consultar status da cópia');
}

/** Lista todas as cópias conhecidas (de qualquer jogo), mais recente primeiro. */
export async function fetchAllCopies() {
    const res = await fetch(`${BASE_URL}/copias`);
    return handle(res, 'Falha ao listar cópias');
}

/** Remove do histórico as cópias já concluídas, com erro ou canceladas. */
export async function clearFinishedCopies() {
    const res = await fetch(`${BASE_URL}/copias/finalizadas`, { method: 'DELETE' });
    return handle(res, 'Falha ao limpar cópias finalizadas');
}

export async function pauseCopy(jobId) {
    const res = await fetch(`${BASE_URL}/copias/${jobId}/pausar`, { method: 'POST' });
    return handle(res, 'Falha ao pausar a cópia');
}

export async function resumeCopy(jobId) {
    const res = await fetch(`${BASE_URL}/copias/${jobId}/retomar`, { method: 'POST' });
    return handle(res, 'Falha ao retomar a cópia');
}

export async function cancelCopy(jobId) {
    const res = await fetch(`${BASE_URL}/copias/${jobId}/cancelar`, { method: 'POST' });
    return handle(res, 'Falha ao cancelar a cópia');
}

/** Lista unidades (sem 'caminho') ou subpastas de um caminho, para navegação. */
export async function fetchDiretorios(caminho) {
    const url = caminho
        ? `${BASE_URL}/diretorios?caminho=${encodeURIComponent(caminho)}`
        : `${BASE_URL}/diretorios`;
    const res = await fetch(url);
    return handle(res, 'Falha ao listar pastas');
}

/** Monta a URL absoluta da capa a partir do imagemUrl relativo retornado pela API. */
export function coverUrl(imagemUrl) {
    if (!imagemUrl) return null;
    return `http://localhost:8080${imagemUrl}`;
}