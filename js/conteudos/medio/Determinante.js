/**
 * Determinante de matriz quadrada:
 *   - 2×2: diagonal principal − diagonal secundária;
 *   - 3×3: regra de Sarrus;
 *   - 3×3 ou maior: regra de Chió, que diminui a ordem da matriz de 1 em 1.
 */
class Determinante extends Conteudo {
    constructor() {
        super({
            id: 'determinante',
            nivel: 3,
            nome: 'Determinante de matriz',
            descricao: 'Determinante de matriz 2×2, 3×3 (regra de Sarrus) e 4×4 ou maior (regra de Chió). Separe as linhas por ponto e vírgula.',
            campos: [
                Campo.selecao('metodo', 'Método', [
                    ['auto', 'automático (Sarrus ou Chió)'],
                    ['chio', 'regra de Chió'],
                ], 'auto'),
                Campo.texto('m', 'Matriz (linhas separadas por ;)', '1 2 0 3; 2 1 4 1; 0 3 1 2; 1 0 2 5', { largo: true }),
            ],
        });
    }

    lerMatriz(texto) {
        const matriz = String(texto || '')
            .trim()
            .split(/[;\n]+/)
            .map((linha) => linha.trim())
            .filter(Boolean)
            .map((linha) => linha.split(/\s+/).map((x) => Leitor.numero(x, 'Matriz')));

        const n = matriz.length;
        if (!n || matriz.some((linha) => linha.length !== n)) {
            throw new ErroEntrada('A matriz precisa ser quadrada (mesmo número de linhas e colunas). Ex.: 1 2; 3 4');
        }
        if (n > 6) {
            throw new ErroEntrada('Use matrizes de até 6×6.');
        }
        return matriz;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const matriz = this.lerMatriz(valores.m);
        const resultado = new Resultado().passo(`Matriz:${Determinante.desenhar(matriz)}`);

        let det;
        if (matriz.length === 1) {
            det = matriz[0][0];
            resultado.passo('Matriz 1×1: o determinante é o próprio elemento.');
        } else if (matriz.length === 2) {
            det = this.determinante2x2(matriz, resultado);
        } else if (matriz.length === 3 && valores.metodo !== 'chio') {
            det = this.sarrus(matriz, resultado);
        } else {
            det = this.chio(matriz, resultado);
        }

        return resultado
            .passo(det === 0 ? 'Determinante zero: a matriz não tem inversa.' : 'Determinante diferente de zero: a matriz tem inversa.')
            .definirResposta(`det = <mark>${f(det)}</mark>`);
    }

    /** Desenha a matriz entre barras, com as colunas alinhadas. */
    static desenhar(matriz) {
        const textos = matriz.map((linha) => linha.map(Formatador.numero));
        const largura = Math.max(...textos.flat().map((t) => t.length));
        const linhas = textos.map((linha) => '| ' + linha.map((t) => t.padStart(largura)).join('  ') + ' |');
        return `<div class="armada matriz">${linhas.map((linha) => `<span>${linha}</span>`).join('')}</div>`;
    }

    /**
     * Regra de Chió: com a₁₁ = 1, apaga a 1ª linha e a 1ª coluna e troca cada
     * elemento que sobra por aᵢⱼ − aᵢ₁ · a₁ⱼ. A matriz diminui 1 ordem e o
     * determinante não muda. Repete até chegar em 2×2.
     */
    chio(matriz, resultado) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        let m = matriz.map((linha) => [...linha]);
        let fator = 1; // o det original = fator × det da matriz atual
        let primeiraVez = true;

        while (m.length > 2) {
            const n = m.length;
            // 1) Precisa de um 1 na posição a₁₁.
            if (m[0][0] !== 1) {
                const achado = Determinante.acharUm(m);
                if (achado) {
                    const [i, j] = achado;
                    if (i !== 0) {
                        [m[0], m[i]] = [m[i], m[0]];
                        fator = -fator;
                        resultado.passo(`Troque a linha 1 com a linha ${i + 1} para levar o 1 para a₁₁: o determinante troca de sinal.`, null);
                    }
                    if (j !== 0) {
                        m.forEach((linha) => { [linha[0], linha[j]] = [linha[j], linha[0]]; });
                        fator = -fator;
                        resultado.passo(`Troque a coluna 1 com a coluna ${j + 1}: o determinante troca de sinal de novo.`, null);
                    }
                } else {
                    // Nenhum 1: coloca um elemento diferente de zero em a₁₁ e o tira da 1ª linha.
                    const linhaNaoNula = m.findIndex((linha) => linha[0] !== 0);
                    if (linhaNaoNula === -1) {
                        resultado.passo('A 1ª coluna só tem zeros: o determinante é 0.');
                        return 0;
                    }
                    if (linhaNaoNula !== 0) {
                        [m[0], m[linhaNaoNula]] = [m[linhaNaoNula], m[0]];
                        fator = -fator;
                        resultado.passo(`Troque a linha 1 com a linha ${linhaNaoNula + 1}: o determinante troca de sinal.`, null);
                    }
                    const pivo = m[0][0];
                    m[0] = m[0].map((x) => x / pivo);
                    fator *= pivo;
                    resultado.passo(`Não há nenhum 1. Coloque o ${f(pivo)} em evidência na 1ª linha (divida a linha por ${f(pivo)}): det = ${f(pivo)} · det(nova matriz)`);
                }
                resultado.passo(`Matriz com a₁₁ = 1:${Determinante.desenhar(m)}`);
            }

            // 2) Abaixa a ordem: bᵢⱼ = aᵢⱼ − aᵢ₁ · a₁ⱼ.
            const nova = [];
            const contas = [];
            for (let i = 1; i < n; i++) {
                const linha = [];
                for (let j = 1; j < n; j++) {
                    const valor = m[i][j] - m[i][0] * m[0][j];
                    linha.push(valor);
                    contas.push(`${p(m[i][j])} − ${p(m[i][0])} · ${p(m[0][j])} = ${f(valor)}`);
                }
                nova.push(linha);
            }
            if (primeiraVez) {
                resultado.passo('Regra de Chió: com a₁₁ = 1, apague a 1ª linha e a 1ª coluna. Cada elemento que sobra vira (elemento) − (o da sua linha na 1ª coluna) · (o da sua coluna na 1ª linha).', null);
                primeiraVez = false;
            }
            resultado.passo(`Contas:<div class="tabela">${contas.map((conta) => `<span>${conta}</span>`).join('')}</div>`);
            const igualdade = fator === 1 ? 'o determinante é o mesmo desta' : `det = ${f(fator)} · det desta`;
            resultado.passo(
                `A matriz cai de ${n}×${n} para ${n - 1}×${n - 1} (${igualdade}):${Determinante.desenhar(nova)}`,
                `Nova matriz ${n - 1}×${n - 1}:${Determinante.desenhar(nova)}`
            );
            m = nova;
        }

        const det2 = this.determinante2x2(m, resultado);
        const det = fator * det2;
        if (fator !== 1) {
            resultado.passo(`det = ${f(fator)} · ${p(det2)} = <b>${f(det)}</b>`);
        }
        return det;
    }

    /** Posição [linha, coluna] do primeiro elemento igual a 1, ou null. */
    static acharUm(m) {
        for (let i = 0; i < m.length; i++) {
            const j = m[i].indexOf(1);
            if (j !== -1) return [i, j];
        }
        return null;
    }

    determinante2x2([[a, b], [c, d]], resultado) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const det = a * d - b * c;
        resultado.passo(`det = diagonal principal − diagonal secundária = ${p(a)}·${p(d)} − ${p(b)}·${p(c)} = ${f(a * d)} − ${p(b * c)} = <b>${f(det)}</b>`);
        return det;
    }

    sarrus(matriz, resultado) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const elemento = (linha, coluna) => matriz[linha][coluna % 3];
        const colunas = [0, 1, 2];

        const principais = colunas.map((j) => elemento(0, j) * elemento(1, j + 1) * elemento(2, j + 2));
        const secundarias = colunas.map((j) => elemento(0, j + 2) * elemento(1, j + 1) * elemento(2, j));
        const somaPrincipais = principais.reduce((x, y) => x + y, 0);
        const somaSecundarias = secundarias.reduce((x, y) => x + y, 0);
        const det = somaPrincipais - somaSecundarias;

        const textoPrincipais = colunas.map((j) => `${p(elemento(0, j))}·${p(elemento(1, j + 1))}·${p(elemento(2, j + 2))}`).join(' + ');
        const textoSecundarias = colunas.map((j) => `${p(elemento(0, j + 2))}·${p(elemento(1, j + 1))}·${p(elemento(2, j))}`).join(' + ');

        resultado
            .passo('Regra de Sarrus: repita as duas primeiras colunas ao lado da matriz.')
            .passo(`Diagonais principais: ${textoPrincipais} = ${principais.map(p).join(' + ')} = ${f(somaPrincipais)}`)
            .passo(`Diagonais secundárias: ${textoSecundarias} = ${secundarias.map(p).join(' + ')} = ${f(somaSecundarias)}`)
            .passo(`det = ${f(somaPrincipais)} − ${p(somaSecundarias)} = <b>${f(det)}</b>`);
        return det;
    }
}
