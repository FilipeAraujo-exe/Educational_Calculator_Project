/**
 * Química: pilhas com a tabela de potenciais-padrão de redução embutida.
 * Escolhendo dois pares, monta ânodo, cátodo, ΔE°, equação global e notação da pilha;
 * ou diz se um metal reage com uma solução de íons (reação espontânea?).
 */
class Pilha extends Conteudo {
    /** [id, forma oxidada, coef., forma reduzida, coef., elétrons, E° (V), metal?] */
    static PARES = [
        ['Li', 'Li⁺', 1, 'Li', 1, 1, -3.04, true],
        ['K', 'K⁺', 1, 'K', 1, 1, -2.93, true],
        ['Ca', 'Ca²⁺', 1, 'Ca', 1, 2, -2.87, true],
        ['Na', 'Na⁺', 1, 'Na', 1, 1, -2.71, true],
        ['Mg', 'Mg²⁺', 1, 'Mg', 1, 2, -2.37, true],
        ['Al', 'Al³⁺', 1, 'Al', 1, 3, -1.66, true],
        ['Zn', 'Zn²⁺', 1, 'Zn', 1, 2, -0.76, true],
        ['Cr', 'Cr³⁺', 1, 'Cr', 1, 3, -0.74, true],
        ['Fe', 'Fe²⁺', 1, 'Fe', 1, 2, -0.44, true],
        ['Ni', 'Ni²⁺', 1, 'Ni', 1, 2, -0.25, true],
        ['Sn', 'Sn²⁺', 1, 'Sn', 1, 2, -0.14, true],
        ['Pb', 'Pb²⁺', 1, 'Pb', 1, 2, -0.13, true],
        ['H2', 'H⁺', 2, 'H₂', 1, 2, 0, false],
        ['Cu', 'Cu²⁺', 1, 'Cu', 1, 2, 0.34, true],
        ['I2', 'I₂', 1, 'I⁻', 2, 2, 0.54, false],
        ['Ag', 'Ag⁺', 1, 'Ag', 1, 1, 0.8, true],
        ['Hg', 'Hg²⁺', 1, 'Hg', 1, 2, 0.85, true],
        ['Br2', 'Br₂', 1, 'Br⁻', 2, 2, 1.07, false],
        ['Cl2', 'Cl₂', 1, 'Cl⁻', 2, 2, 1.36, false],
        ['Au', 'Au³⁺', 1, 'Au', 1, 3, 1.5, true],
        ['F2', 'F₂', 1, 'F⁻', 2, 2, 2.87, false],
    ];

    constructor() {
        const opcoes = Pilha.PARES.map(([id, ox, , red, , , E]) => [id, `${ox} / ${red} (E° = ${Formatador.numero(E)} V)`]);
        super({
            id: 'pilha',
            area: 'quimica',
            nivel: 2,
            nome: 'Pilhas: tabela de potenciais (escolha os metais)',
            descricao: 'Escolha dois pares da tabela de potenciais-padrão de redução: a calculadora diz quem é ânodo e cátodo, calcula ΔE°, monta as semirreações, a equação global e a notação da pilha, ou diz se um metal reage com a solução de outro.',
            dica: 'Quem tem o maior potencial de redução sofre redução (cátodo, polo +); o menor sofre oxidação (ânodo, polo −).',
            campos: [
                Campo.selecao('tipo', 'O que fazer', [['pilha', 'montar a pilha'], ['reage', 'um metal reage com a solução de íons do outro?']], 'pilha'),
                Campo.selecao('a', 'Par 1 (na reação: o metal sólido)', opcoes, 'Zn'),
                Campo.selecao('b', 'Par 2 (na reação: os íons na solução)', opcoes, 'Cu'),
            ],
        });
    }

    rotulos(valores) {
        const reage = valores.tipo === 'reage';
        return { tipo: 'O que fazer', a: reage ? 'Substância sólida / reduzida (ex.: placa de metal)' : 'Par 1', b: reage ? 'Íons da solução / forma oxidada' : 'Par 2' };
    }

    formulas() {
        return ['ΔE° = E°(cátodo) − E°(ânodo) = E°red(maior) − E°red(menor)', 'ΔE° > 0: reação espontânea (pilha)', 'Ânodo: oxidação, polo −, perde massa (corrói)', 'Cátodo: redução, polo +, ganha massa (deposita)', 'Elétrons vão do ânodo para o cátodo pelo fio'];
    }

    static termo(coef, especie) {
        return `${coef > 1 ? `${coef} ` : ''}${especie}`;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const achar = (id) => Pilha.PARES.find((p) => p[0] === id) || Pilha.PARES[0];
        let A = achar(valores.a);
        let B = achar(valores.b);
        if (A === B) throw new ErroEntrada('Escolha dois pares diferentes.');
        const resultado = new Resultado();

        if (valores.tipo === 'reage') {
            // A na forma reduzida (sólido) + B na forma oxidada (íons): espontânea se E°(B) > E°(A)
            const dE = B[6] - A[6];
            resultado
                .passo(`${A[3]} só pode oxidar (vira ${A[1]}); ${B[1]} só pode reduzir (vira ${B[3]})`)
                .passo(`ΔE° = E°(${B[1]}/${B[3]}) − E°(${A[1]}/${A[3]}) = ${f(B[6])} − (${f(A[6])}) = ${f(dE)} V`);
            if (dE > 0) {
                resultado.passo(`Como ΔE° > 0, a reação acontece: ${A[3]} se desgasta e ${B[3]} se forma${B[7] ? ' (deposita sobre a placa)' : ''}`);
                return resultado.definirResposta(`<mark>Reage</mark> (espontânea, ΔE° = ${f(dE)} V)`);
            }
            resultado.passo(`Como ΔE° < 0, não acontece: ${A[3]} tem menor tendência a se oxidar que ${B[3]}${B[7] && A[7] ? ` (dá para guardar solução de ${B[1]} num recipiente de ${A[3]})` : ''}`);
            return resultado.definirResposta(`<mark>Não reage</mark> (ΔE° = ${f(dE)} V)`);
        }

        const [anodo, catodo] = A[6] < B[6] ? [A, B] : [B, A];
        const dE = catodo[6] - anodo[6];
        const m = Matematica.mmc(anodo[5], catodo[5]);
        const ka = m / anodo[5];
        const kc = m / catodo[5];
        const semiA = `${Pilha.termo(anodo[4], anodo[3])} → ${Pilha.termo(anodo[2], anodo[1])} + ${anodo[5]} e⁻`;
        const semiC = `${Pilha.termo(catodo[2], catodo[1])} + ${catodo[5]} e⁻ → ${Pilha.termo(catodo[4], catodo[3])}`;
        const global = `${Pilha.termo(ka * anodo[4], anodo[3])} + ${Pilha.termo(kc * catodo[2], catodo[1])} → ${Pilha.termo(ka * anodo[2], anodo[1])} + ${Pilha.termo(kc * catodo[4], catodo[3])}`;
        const eletrodo = (p) => (p[7] ? p[3] : 'Pt');
        const notacao = `${eletrodo(anodo)} | ${anodo[7] ? anodo[1] : `${anodo[3]}, ${anodo[1]}`} || ${catodo[7] ? catodo[1] : `${catodo[1]}, ${catodo[3]}`} | ${eletrodo(catodo)}`;
        resultado
            .passo(`Maior potencial de redução: ${catodo[1]}/${catodo[3]} (${f(catodo[6])} V) → cátodo (redução, polo +)`)
            .passo(`Menor: ${anodo[1]}/${anodo[3]} (${f(anodo[6])} V) → ânodo (oxidação, polo −)`)
            .passo(`ΔE° = E°(cátodo) − E°(ânodo) = ${f(catodo[6])} − (${f(anodo[6])}) = ${f(dE)} V`)
            .passo(`Ânodo: ${semiA}${ka > 1 ? ` (× ${ka})` : ''}`)
            .passo(`Cátodo: ${semiC}${kc > 1 ? ` (× ${kc})` : ''}`)
            .passo(`Equação global (${m} elétrons trocados): <b>${global}</b>`)
            .passo(`Notação: ${notacao}`);
        if (anodo[7]) resultado.passo(`A placa de ${anodo[3]} é corroída (perde massa) e a solução de ${anodo[1]} fica mais concentrada.`, null);
        if (catodo[7]) resultado.passo(`${catodo[3]} se deposita na placa do cátodo (ganha massa) e a solução de ${catodo[1]} fica mais diluída.`, null);
        resultado.passo('Os elétrons vão do ânodo para o cátodo pelo fio; a ponte salina fecha o circuito com íons.', null);
        return resultado.definirResposta(`ΔE° = <mark>${f(dE)} V</mark> &nbsp; ânodo: ${anodo[7] ? anodo[3] : `${anodo[1]}/${anodo[3]}`}; cátodo: ${catodo[7] ? catodo[3] : `${catodo[1]}/${catodo[3]}`}`);
    }
}
