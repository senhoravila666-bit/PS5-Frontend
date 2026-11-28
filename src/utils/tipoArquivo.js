export const TIPO_ARQUIVO_OPTIONS = [
    { value: 'FOLDER', label: 'FOLDER' },
    { value: 'FPKG', label: 'FPKG' },
    { value: 'LZ4', label: 'LZ4' },
    { value: 'EXFAT', label: 'exFAT' },
    { value: 'ZSTD', label: 'ZSTD' },
    {value: 'NSP', label: 'NSP' },
    {value: 'NUP', label: 'NUP' },
];

export const TIPO_ARQUIVO_LABELS = TIPO_ARQUIVO_OPTIONS.reduce((acc, o) => {
    acc[o.value] = o.label;
    return acc;
}, {});

export const TIPO_ARQUIVO_COLORS = {
    FOLDER: '#00D4FF',
    FPKG: '#FF6B6B',
    LZ4: '#6BCB77',
    ZSTD: '#ff3700',
    EXFAT: '#FFD93D',
    NSP: '#ff3cbe',
    NUP: '#074dff',
    'Sem categoria': '#8892B0',
};

export function tipoArquivoLabel(valor) {
    return TIPO_ARQUIVO_LABELS[valor] || valor || 'Sem categoria';
}