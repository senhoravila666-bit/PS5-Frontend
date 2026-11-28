export function formatBytes(bytes) {
    if (bytes === null || bytes === undefined) return '—';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let value = bytes;
    while (value >= 1024 && i < units.length - 1) {
        value /= 1024;
        i++;
    }
    return `${value.toFixed(2)} ${units[i]}`;
}

export function formatSpeed(bytesPerSecond) {
    if (!bytesPerSecond || bytesPerSecond <= 0) return 'calculando...';
    return `${formatBytes(bytesPerSecond)}/s`;
}

export function formatEta(seconds) {
    if (seconds === null || seconds === undefined) return 'calculando...';
    if (seconds < 1) return 'menos de 1s';

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    if (h > 0) return `${h}h ${m}min restantes`;
    if (m > 0) return `${m}min ${s}s restantes`;
    return `${s}s restantes`;
}

/** Extrai a letra da unidade a partir de um caminho Windows (ex: "D:\Games\..." -> "D"). */
export function getDriveLetter(pathStr) {
    if (!pathStr) return '?';
    const match = pathStr.match(/^([A-Za-z]):/);
    return match ? match[1].toUpperCase() : '?';
}

/** Versão compacta de formatBytes para badges (1 casa decimal). Ex: "138.5 GB" */
export function formatBytesCompact(bytes) {
    if (bytes === null || bytes === undefined) return '—';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let value = bytes;
    while (value >= 1024 && i < units.length - 1) {
        value /= 1024;
        i++;
    }
    return `${value.toFixed(1)} ${units[i]}`;
}