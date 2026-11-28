import { test } from 'node:test';
import { deepStrictEqual, throws } from 'node:assert';
import { carregarDestinos, salvarDestinos } from './destinosFixados.js';

test('persiste e recupera destinos fixados', () => {
    const dados = new Map();
    const storage = { getItem: (chave) => dados.get(chave), setItem: (chave, valor) => dados.set(chave, valor) };
    salvarDestinos(storage, ['D:\\Jogos', 'E:\\Backup']);
    deepStrictEqual(carregarDestinos(storage), ['D:\\Jogos', 'E:\\Backup']);
    salvarDestinos(storage, ['E:\\Backup']);
    deepStrictEqual(carregarDestinos(storage), ['E:\\Backup']);
});

test('ignora dados inválidos e duplicados', () => {
    deepStrictEqual(carregarDestinos({ getItem: () => '{' }), []);
    deepStrictEqual(carregarDestinos({ getItem: () => '{}' }), []);
    deepStrictEqual(carregarDestinos({ getItem: () => '["D:\\\\Jogos", "D:\\\\Jogos", null, ""]' }), ['D:\\Jogos']);
    deepStrictEqual(carregarDestinos({ getItem: () => { throw new Error(); } }), []);
});

test('propaga falha ao salvar para informar o usuário', () => {
    throws(() => salvarDestinos({ setItem: () => { throw new Error(); } }, ['D:\\Jogos']));
});