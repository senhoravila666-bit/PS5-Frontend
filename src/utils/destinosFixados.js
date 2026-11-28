const CHAVE = 'destinosFixados';

export function carregarDestinos(storage) {
    try {
        const destinos = JSON.parse(storage.getItem(CHAVE) || '[]');
        return Array.isArray(destinos) ? [...new Set(destinos.filter((d) => typeof d === 'string' && d.trim()))] : [];
    } catch (e) {
        return [];
    }
}

export function salvarDestinos(storage, destinos) {
    storage.setItem(CHAVE, JSON.stringify(destinos));
}