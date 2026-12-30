/**
 * Descobre o que o aluno escreveu numa linha da calculadora de gráficos e devolve
 * um "item" pronto para o plano cartesiano desenhar.
 *
 *   y = 2x + 1   ·   f(x) = x² − 4   ·   x² − 4           → função (tipo 'funcao')
 *   s = 5 + 2t   ·   v(t) = 10 − 2t                      → função do tempo (t no eixo horizontal)
 *   y = x + 1 se x < 0; x² se x ≥ 0                      → função por partes
 *   x = 3                                                → reta vertical ('vertical')
 *   x² + y² = 25   ·   2x + 3y = 6                       → equação com x e y ('implicita')
 *   y > 2x − 1   ·   y ≤ x²                              → inequação ('regiao')
 *   x < 2                                                → faixa vertical ('regiaoVertical')
 *   x² + y² < 9                                          → região de x e y ('regiaoImplicita')
 *   (1; 2)   ·   A(1; 2) B(4; 6)                         → pontos ('pontos')
 *   polígono (0; 0) (4; 0) (4; 3)                        → polígono ('poligono')
 *   a = 2                                                → valor de um parâmetro ('parametro')
 *
 * Toda conta recebe um objeto "env" com x, y, t e os parâmetros (a, b, k...).
 * O item traz também "parametros": as letras que viram controles deslizantes.
 */
class InterpretadorDeLinha {
    static EIXOS = new Set(['x', 'y', 't']);

    static COMPARADORES = ['<=', '>=', '<', '>', '='];

    static interpretar(texto) {
        const limpo = InterpretadorDeLinha.limpar(texto);
        if (!limpo) return null;

        const pontos = InterpretadorDeLinha.pontos(limpo);
        if (pontos) return pontos;

        // Função por partes sem "y =": x + 1 se x < 0; x² se x ≥ 0
        const antesDoSe = limpo.split(/\s+se\s+/i)[0];
        if (antesDoSe !== limpo && !/[<>=]/.test(antesDoSe)) return InterpretadorDeLinha.funcao(limpo, 'y');

        const partes = InterpretadorDeLinha.separarComparacao(limpo);
        if (!partes) return InterpretadorDeLinha.funcao(limpo, 'y');

        const { esquerda, direita, sinal } = partes;
        if (sinal === '=') return InterpretadorDeLinha.igualdade(esquerda, direita);
        return InterpretadorDeLinha.desigualdade(esquerda, direita, sinal);
    }

    /** Tira espaços sobrando e troca ≤ ≥ ≠ pelos sinais do teclado. */
    static limpar(texto) {
        return String(texto ?? '')
            .replace(/≤/g, '<=')
            .replace(/≥/g, '>=')
            .replace(/⩽/g, '<=')
            .replace(/⩾/g, '>=')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /* ---------- Partes da linha ---------- */

    /** Acha o sinal de comparação fora de parênteses. Devolve null se não houver. */
    static separarComparacao(texto) {
        let profundidade = 0;
        const achados = [];
        for (let i = 0; i < texto.length; i++) {
            const c = texto[i];
            if (c === '(' || c === '[' || c === '{') profundidade++;
            else if (c === ')' || c === ']' || c === '}') profundidade--;
            else if (profundidade === 0 && '<>='.includes(c)) {
                const dois = texto.slice(i, i + 2);
                const sinal = dois === '<=' || dois === '>=' ? dois : c;
                achados.push({ i, sinal });
                if (sinal.length === 2) i++;
            }
        }
        if (!achados.length) return null;
        // Função por partes: as condições (depois de "se") podem ter os próprios sinais.
        const primeiro = achados[0];
        const antesDoSe = texto.slice(primeiro.i + primeiro.sinal.length);
        if (achados.length > 1 && !/\sse\s/i.test(antesDoSe)) {
            throw new ErroEntrada('Use um só sinal de comparação por linha (=, <, >, ≤ ou ≥).');
        }
        return {
            esquerda: texto.slice(0, primeiro.i).trim(),
            direita: texto.slice(primeiro.i + primeiro.sinal.length).trim(),
            sinal: primeiro.sinal,
        };
    }

    static expressao(texto) {
        if (!texto.trim()) throw new ErroEntrada('Falta um lado da equação.');
        return new ExpressaoMatematica(texto);
    }

    static parametrosDe(...expressoes) {
        const parametros = new Set();
        for (const expressao of expressoes) {
            for (const letra of expressao.variaveis) {
                if (!InterpretadorDeLinha.EIXOS.has(letra)) parametros.add(letra);
            }
        }
        return parametros;
    }

    static usa(expressao, ...letras) {
        return letras.some((letra) => expressao.variaveis.has(letra));
    }

    /* ---------- Tipos de linha ---------- */

    /** y = f(x). "nome" é o que aparece no eixo vertical (y, s, v...). */
    static funcao(texto, nome) {
        if (/\sse\s/i.test(` ${texto} `)) return InterpretadorDeLinha.porPartes(texto, nome);
        const expressao = InterpretadorDeLinha.expressao(texto);
        if (InterpretadorDeLinha.usa(expressao, 'y')) {
            throw new ErroEntrada('Para usar x e y juntos, escreva uma equação, por exemplo: x² + y² = 25.');
        }
        return {
            tipo: 'funcao',
            nome,
            doTempo: InterpretadorDeLinha.usa(expressao, 't') && !InterpretadorDeLinha.usa(expressao, 'x'),
            f: expressao.avaliar,
            parametros: InterpretadorDeLinha.parametrosDe(expressao),
        };
    }

    /** y = x + 1 se x < 0; x² se x ≥ 0 */
    static porPartes(texto, nome) {
        const pedacos = texto.split(';').map((parte) => parte.trim()).filter(Boolean);
        const partes = pedacos.map((pedaco) => {
            const [conta, condicao] = pedaco.split(/\s+se\s+/i);
            if (!condicao) throw new ErroEntrada('Em cada parte, escreva a conta e a condição: x² se x ≥ 0.');
            return { conta: InterpretadorDeLinha.expressao(conta), teste: InterpretadorDeLinha.condicao(condicao) };
        });
        const expressoes = partes.flatMap((parte) => [parte.conta, ...parte.teste.expressoes]);
        return {
            tipo: 'funcao',
            nome,
            porPartes: true,
            doTempo: expressoes.some((e) => e.variaveis.has('t')) && !expressoes.some((e) => e.variaveis.has('x')),
            f: (env) => {
                for (const parte of partes) if (parte.teste.vale(env)) return parte.conta.avaliar(env);
                return NaN;
            },
            parametros: InterpretadorDeLinha.parametrosDe(...expressoes),
        };
    }

    /** Condição como "x < 0" ou "0 ≤ x < 2". */
    static condicao(texto) {
        const limpo = InterpretadorDeLinha.limpar(texto);
        const pedacos = limpo.split(/(<=|>=|<|>|=)/).map((p) => p.trim());
        if (pedacos.length < 3) throw new ErroEntrada(`Não entendi a condição "${Formatador.escapar(texto)}".`);
        const expressoes = [];
        const sinais = [];
        for (let i = 0; i < pedacos.length; i++) {
            if (i % 2 === 0) expressoes.push(InterpretadorDeLinha.expressao(pedacos[i]));
            else sinais.push(pedacos[i]);
        }
        return {
            expressoes,
            vale: (env) => sinais.every((sinal, i) =>
                InterpretadorDeLinha.compara(expressoes[i].avaliar(env), sinal, expressoes[i + 1].avaliar(env))),
        };
    }

    static compara(a, sinal, b) {
        const folga = 1e-9;
        if (sinal === '<') return a < b - folga;
        if (sinal === '>') return a > b + folga;
        if (sinal === '<=') return a <= b + folga;
        if (sinal === '>=') return a >= b - folga;
        return Math.abs(a - b) <= folga;
    }

    static igualdade(esquerda, direita) {
        // y = ..., f(x) = ..., v(t) = ...
        const nomeDeFuncao = esquerda.match(/^([a-zA-Z])\s*\(\s*([xt])\s*\)$/);
        if (esquerda === 'y' || nomeDeFuncao) {
            return InterpretadorDeLinha.funcao(direita, nomeDeFuncao ? `${nomeDeFuncao[1]}(${nomeDeFuncao[2]})` : 'y');
        }
        if (direita === 'y' && !/\by\b/.test(esquerda)) return InterpretadorDeLinha.funcao(esquerda, 'y');

        // Uma letra sozinha à esquerda: s = 5 + 2t (função do tempo) ou a = 2 (parâmetro).
        if (/^[a-zA-Z]$/.test(esquerda) && esquerda !== 'x' && esquerda !== 'e') {
            const conta = InterpretadorDeLinha.expressao(direita);
            if (InterpretadorDeLinha.usa(conta, 'x', 't') && !InterpretadorDeLinha.usa(conta, 'y')) {
                return InterpretadorDeLinha.funcao(direita, esquerda);
            }
            if (!conta.variaveis.size) {
                return { tipo: 'parametro', nome: esquerda, valor: conta.avaliar({}), parametros: new Set() };
            }
        }

        const a = InterpretadorDeLinha.expressao(esquerda);
        const b = InterpretadorDeLinha.expressao(direita);
        // x = 3 (reta vertical)
        if (esquerda === 'x' && !InterpretadorDeLinha.usa(b, 'x', 'y', 't')) {
            return { tipo: 'vertical', valor: b.avaliar, parametros: InterpretadorDeLinha.parametrosDe(b) };
        }
        if (!InterpretadorDeLinha.usa(a, 'x', 'y') && !InterpretadorDeLinha.usa(b, 'x', 'y')) {
            throw new ErroEntrada('A equação precisa ter x ou y para virar gráfico.');
        }
        return {
            tipo: 'implicita',
            F: (env) => a.avaliar(env) - b.avaliar(env),
            parametros: InterpretadorDeLinha.parametrosDe(a, b),
        };
    }

    static INVERSO = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };

    static desigualdade(esquerda, direita, sinal) {
        const a = InterpretadorDeLinha.expressao(esquerda);
        const b = InterpretadorDeLinha.expressao(direita);
        const estrita = sinal === '<' || sinal === '>';
        // y > f(x) ou f(x) < y
        if (esquerda === 'y' && !InterpretadorDeLinha.usa(b, 'y')) {
            return { tipo: 'regiao', sinal, estrita, f: b.avaliar, parametros: InterpretadorDeLinha.parametrosDe(b) };
        }
        if (direita === 'y' && !InterpretadorDeLinha.usa(a, 'y')) {
            return { tipo: 'regiao', sinal: InterpretadorDeLinha.INVERSO[sinal], estrita, f: a.avaliar, parametros: InterpretadorDeLinha.parametrosDe(a) };
        }
        // x < 2 ou 2 < x
        if (esquerda === 'x' && !InterpretadorDeLinha.usa(b, 'x', 'y')) {
            return { tipo: 'regiaoVertical', sinal, estrita, valor: b.avaliar, parametros: InterpretadorDeLinha.parametrosDe(b) };
        }
        if (direita === 'x' && !InterpretadorDeLinha.usa(a, 'x', 'y')) {
            return { tipo: 'regiaoVertical', sinal: InterpretadorDeLinha.INVERSO[sinal], estrita, valor: a.avaliar, parametros: InterpretadorDeLinha.parametrosDe(a) };
        }
        if (!InterpretadorDeLinha.usa(a, 'x', 'y') && !InterpretadorDeLinha.usa(b, 'x', 'y')) {
            throw new ErroEntrada('A inequação precisa ter x ou y para virar gráfico.');
        }
        return {
            tipo: 'regiaoImplicita',
            sinal,
            estrita,
            F: (env) => a.avaliar(env) - b.avaliar(env),
            parametros: InterpretadorDeLinha.parametrosDe(a, b),
        };
    }

    /**
     * Pontos: (1; 2), (1, 2), A(1; 2) B(4; 6) ou polígono (0; 0) (4; 0) (4; 3).
     * Cada parêntese precisa ter ";" ou "," separando x e y.
     */
    static pontos(texto) {
        const poligono = /^pol[ií]gono\s*:?\s*/i.exec(texto);
        const resto = poligono ? texto.slice(poligono[0].length) : texto;
        if (!/^([A-Z]'*\s*)?\(/.test(resto)) return null;
        const grupos = [...resto.matchAll(/([A-Z]'*)?\s*\(([^()]*)\)/g)];
        const sobra = resto.replace(/([A-Z]'*)?\s*\(([^()]*)\)/g, '').replace(/[\s,;]+/g, '');
        if (!grupos.length || sobra || !grupos.every((g) => /[;,]/.test(g[2]))) return null;

        const lista = grupos.map((grupo) => {
            const dentro = grupo[2];
            let coordenadas;
            if (dentro.includes(';')) coordenadas = dentro.split(';');
            else if ((dentro.match(/,/g) || []).length === 1) coordenadas = dentro.split(',');
            else if (/,\s/.test(dentro)) coordenadas = dentro.split(/,\s+/);
            else throw new ErroEntrada('Separe x e y com ponto e vírgula: (2,5; 3).');
            if (coordenadas.length !== 2) throw new ErroEntrada('Cada ponto precisa de duas coordenadas: (x; y).');
            const [x, y] = coordenadas.map((c) => InterpretadorDeLinha.expressao(c));
            if (InterpretadorDeLinha.usa(x, 'x', 'y') || InterpretadorDeLinha.usa(y, 'x', 'y')) {
                throw new ErroEntrada('As coordenadas dos pontos precisam ser números (ou parâmetros, como a).');
            }
            return { nome: grupo[1] || '', x: x.avaliar, y: y.avaliar, expressoes: [x, y] };
        });
        if (poligono && lista.length < 3) throw new ErroEntrada('Um polígono precisa de pelo menos 3 pontos.');
        return {
            tipo: poligono ? 'poligono' : 'pontos',
            lista,
            parametros: InterpretadorDeLinha.parametrosDe(...lista.flatMap((ponto) => ponto.expressoes)),
        };
    }
}
