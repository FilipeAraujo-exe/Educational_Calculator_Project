/**
 * Análise combinatória: princípio multiplicativo e aditivo, fatorial, permutação,
 * arranjo e combinação (simples e com repetição) e anagramas com letras repetidas.
 */
class Combinatoria extends Conteudo {
    constructor() {
        super({
            id: 'combinatoria',
            nivel: 3,
            nome: 'Análise combinatória',
            descricao: 'Princípio multiplicativo e aditivo, fatorial, permutação, arranjo e combinação, simples e com repetição, e anagramas.',
            campos: [
                Campo.selecao('tipo', 'Tipo de problema', [
                    ['simples', 'permutação, arranjo e combinação simples (sem repetir)'],
                    ['anagrama', 'anagramas / permutação com elementos repetidos'],
                    ['arranjo-repeticao', 'arranjo com repetição (senhas, placas)'],
                    ['combinacao-repeticao', 'combinação com repetição'],
                    ['multiplicativo', 'princípio multiplicativo (etapas: “e”)'],
                    ['aditivo', 'princípio aditivo (casos separados: “ou”)'],
                ], 'simples'),
                Campo.numero('n', 'Total de elementos (n)', '6', { positivo: true }),
                Campo.numero('p', 'Escolhidos (p)', '3', { positivo: true }),
                Campo.texto('palavra', 'Palavra (ou elementos separados por espaço)', 'BANANA'),
                Campo.texto('etapas', 'Quantidade de opções de cada etapa (ex.: 3 4 2)', '3 4 2'),
            ],
        });
    }

    rotulos(valores) {
        const tipo = valores.tipo || 'simples';
        const comNP = ['simples', 'arranjo-repeticao', 'combinacao-repeticao'].includes(tipo);
        const rotulosNP = {
            simples: ['Total de elementos (n)', 'Escolhidos (p)'],
            'arranjo-repeticao': ['Opções para cada posição (n) (ex.: 10 algarismos)', 'Número de posições (p)'],
            'combinacao-repeticao': ['Tipos diferentes (n)', 'Quantos escolher (p)'],
        }[tipo];
        return {
            n: comNP ? rotulosNP[0] : null,
            p: comNP ? rotulosNP[1] : null,
            palavra: tipo === 'anagrama' ? 'Palavra (ou elementos separados por espaço)' : null,
            etapas: tipo === 'multiplicativo'
                ? 'Opções de cada etapa (ex.: 3 camisas, 4 calças, 2 sapatos → 3 4 2)'
                : tipo === 'aditivo' ? 'Opções de cada caso (ex.: 5 sucos ou 3 refrigerantes → 5 3)' : null,
        };
    }

    calcular(valores) {
        switch (valores.tipo) {
            case 'anagrama': return this.anagrama(valores.palavra);
            case 'arranjo-repeticao': return this.arranjoComRepeticao(valores);
            case 'combinacao-repeticao': return this.combinacaoComRepeticao(valores);
            case 'multiplicativo':
            case 'aditivo': return this.principio(valores.etapas, valores.tipo === 'multiplicativo');
            default: return this.simples(valores);
        }
    }

    lerNP(valores, permitirMaior) {
        const n = Leitor.inteiro(valores.n, 'n');
        const p = Leitor.inteiro(valores.p, 'p');
        if (n < 0 || p < 0) throw new ErroEntrada('Use números inteiros não negativos.');
        if (!permitirMaior && p > n) throw new ErroEntrada('p não pode ser maior que n.');
        if (n > 170) throw new ErroEntrada('n deve ser no máximo 170.');
        return [n, p];
    }

    /** Multiplicação decrescente curta: 6 × 5 × 4. */
    static decrescente(inicio, quantos) {
        return Array.from({ length: quantos }, (_, j) => inicio - j).join(' × ');
    }

    simples(valores) {
        const f = Formatador.numero;
        const [n, p] = this.lerNP(valores, false);
        const permutacao = Matematica.fatorial(n);
        const arranjo = permutacao / Matematica.fatorial(n - p);
        const combinacao = Combinatoria.combinacao(n, p);

        const contaFatorial = n > 1 && n <= 10 ? Combinatoria.decrescente(n, n) + ' = ' : '';
        const contaArranjo = p > 0 && p <= 10 ? Combinatoria.decrescente(n, p) + ' = ' : '';

        const resultado = new Resultado(`${n}! = <mark>${f(permutacao)}</mark> &nbsp; A = <mark>${f(arranjo)}</mark> &nbsp; C = <mark>${f(combinacao)}</mark>`)
            .passo(`Fatorial: ${n}! = ${contaFatorial}<b>${f(permutacao)}</b> (permutações de ${n} elementos)`)
            .passo(`Arranjo (a ordem importa): A(${n},${p}) = ${n}! ÷ (${n}−${p})! = ${contaArranjo}<b>${f(arranjo)}</b>`)
            .passo(`Combinação (a ordem não importa): C(${n},${p}) = ${n}! ÷ (${p}! · ${n - p}!) = ${f(arranjo)} ÷ ${f(Matematica.fatorial(p))} = <b>${f(combinacao)}</b>`)
            .passo('Dica: se trocar a ordem gera uma possibilidade nova (senha, pódio), use arranjo. Se não gera (grupo, comissão), use combinação.');

        if (permutacao > 9e15) resultado.passo('Valores muito grandes aparecem arredondados.');
        return resultado;
    }

    /** Permutação com repetição: n! ÷ (a! · b! · ...). */
    anagrama(texto) {
        const f = Formatador.numero;
        const limpo = String(texto || '').trim();
        if (!limpo) throw new ErroEntrada('Digite a palavra (ex.: BANANA) ou os elementos separados por espaço.');
        // Palavra: cada letra é um elemento (sem acento e sem diferença de maiúscula). Com espaço: cada item é um elemento.
        const elementos = /\s/.test(limpo)
            ? limpo.split(/\s+/)
            : [...limpo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()].filter((c) => /[A-Z0-9]/.test(c));
        const n = elementos.length;
        if (n === 0) throw new ErroEntrada('A palavra precisa ter letras.');
        if (n > 170) throw new ErroEntrada('Use no máximo 170 elementos.');

        const contagem = new Map();
        for (const e of elementos) contagem.set(e, (contagem.get(e) || 0) + 1);
        const repetidos = [...contagem].filter(([, k]) => k > 1);

        let total = Matematica.fatorial(n);
        for (const [, k] of repetidos) total /= Matematica.fatorial(k);
        total = Math.round(total);

        const nome = Formatador.escapar(limpo.toUpperCase());
        const resultado = new Resultado(`Anagramas de ${nome}: <mark>${f(total)}</mark>`)
            .passo(`${nome} tem ${n} elementos: ${[...contagem].map(([e, k]) => `${Formatador.escapar(e)} (${k})`).join(', ')}.`);

        if (!repetidos.length) {
            resultado.passo(`Nenhum se repete: é uma permutação simples. P${Formatador.subscrito(n)} = ${n}! = ${n <= 10 ? Combinatoria.decrescente(n, n) + ' = ' : ''}<b>${f(total)}</b>`);
        } else {
            const divisores = repetidos.map(([, k]) => `${k}!`).join(' · ');
            const valores = repetidos.map(([, k]) => f(Matematica.fatorial(k))).join(' · ');
            resultado
                .passo('Elementos repetidos: trocar duas letras iguais de lugar não forma um anagrama novo. Por isso dividimos pelo fatorial de cada repetição.')
                .passo(`P = ${n}! ÷ (${divisores}) = ${f(Matematica.fatorial(n))} ÷ (${valores}) = <b>${f(total)}</b>`);
        }
        return resultado.passo('Para anagramas que começam ou terminam com uma letra fixa, tire essa letra e calcule com as que sobram.');
    }

    /** Arranjo com repetição: nᵖ. */
    arranjoComRepeticao(valores) {
        const f = Formatador.numero;
        const [n, p] = this.lerNP(valores, true);
        const total = n ** p;
        const fatores = p <= 12 ? Array(p).fill(n).join(' × ') + ' = ' : '';
        return new Resultado(`Possibilidades: <mark>${f(total)}</mark>`)
            .passo(`Cada uma das ${p} posições pode ser qualquer uma das ${n} opções, e elas podem se repetir.`)
            .passo(`Princípio multiplicativo: ${n}<sup>${p}</sup> = ${fatores}<b>${f(total)}</b>`)
            .passo(`Sem repetir, seriam A(${n},${p}) = ${p <= n ? f(Matematica.fatorial(n) / Matematica.fatorial(n - p)) : '0 (não dá para escolher mais do que há)'}.`)
            .passo('Exemplo: senha de 4 algarismos (0 a 9) → 10⁴ = 10.000 senhas.');
    }

    /** Combinação com repetição: CR(n, p) = C(n + p − 1, p). */
    combinacaoComRepeticao(valores) {
        const f = Formatador.numero;
        const [n, p] = this.lerNP(valores, true);
        if (n === 0) throw new ErroEntrada('Precisa haver pelo menos 1 tipo.');
        const total = Combinatoria.combinacao(n + p - 1, p);
        return new Resultado(`CR(${n},${p}) = <mark>${f(total)}</mark>`)
            .passo(`Escolher ${p} itens entre ${n} tipos, podendo repetir o tipo e sem importar a ordem.`)
            .passo(`CR(n, p) = C(n + p − 1, p) = C(${n + p - 1}, ${p}) = ${n + p - 1}! ÷ (${p}! · ${n - 1}!) = <b>${f(total)}</b>`)
            .passo('Exemplo: comprar 3 picolés entre 4 sabores (pode repetir sabor) → CR(4,3) = C(6,3) = 20.');
    }

    /** Princípio multiplicativo (etapas em sequência, "e") ou aditivo (casos separados, "ou"). */
    principio(texto, multiplicativo) {
        const f = Formatador.numero;
        const numeros = Leitor.lista(texto, 'Opções');
        if (numeros.some((x) => !Number.isInteger(x) || x < 0)) throw new ErroEntrada('Use quantidades inteiras (ex.: 3 4 2).');
        const total = multiplicativo ? numeros.reduce((a, b) => a * b, 1) : numeros.reduce((a, b) => a + b, 0);
        const conta = numeros.map(f).join(multiplicativo ? ' × ' : ' + ');
        return new Resultado(`Total: <mark>${f(total)}</mark>`)
            .passo(multiplicativo
                ? 'Princípio multiplicativo: quando a escolha é feita em etapas (uma E outra), multiplique as opções de cada etapa.'
                : 'Princípio aditivo: quando os casos não acontecem juntos (um OU outro), some as opções de cada caso.')
            .passo(`${conta} = <b>${f(total)}</b>`)
            .passo(multiplicativo
                ? 'Exemplo: 3 camisas e 4 calças → 3 × 4 = 12 maneiras de se vestir.'
                : 'Exemplo: escolher 1 bebida entre 5 sucos ou 3 refrigerantes → 5 + 3 = 8 opções.');
    }

    /** C(n, p) calculada aos poucos para não estourar com números grandes. */
    static combinacao(n, p) {
        let c = 1;
        for (let j = 1; j <= p; j++) {
            c = (c * (n - p + j)) / j;
        }
        return Math.round(c);
    }
}
