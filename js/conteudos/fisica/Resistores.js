/**
 * Física 3 · Eletricidade: associação de resistores em série e em paralelo.
 *   Série: Req = R₁ + R₂ + …      Paralelo: 1 ÷ Req = 1 ÷ R₁ + 1 ÷ R₂ + …
 * Com a tensão da fonte, calcula a corrente, a tensão e a potência de cada resistor.
 */
class Resistores extends Conteudo {
    constructor() {
        super({
            id: 'resistores',
            area: 'fisica',
            nivel: 3,
            nome: 'Associação de resistores',
            descricao: 'Resistência equivalente em série e em paralelo e, com a tensão da fonte, a corrente, a tensão e a potência em cada resistor.',
            dica: 'Separe as resistências por ponto e vírgula ou espaço (ex.: 10; 20; 30). A tensão é opcional.',
            campos: [
                Campo.selecao('tipo', 'Associação', [
                    ['serie', 'em série (um depois do outro)'],
                    ['paralelo', 'em paralelo (lado a lado)'],
                ], 'serie'),
                Campo.texto('lista', 'Resistências (Ω)', '10; 20; 30', { largo: true }),
                Campo.numero('U', 'Tensão da fonte U (V), opcional', '12', { positivo: true }),
            ],
        });
    }

    formulas(valores) {
        const fr = BibliotecaFormulas.fr;
        return valores.tipo === 'paralelo'
            ? [`${fr('1', 'R<sub>eq</sub>')} = ${fr('1', 'R₁')} + ${fr('1', 'R₂')} + …`, `Dois resistores: R<sub>eq</sub> = ${fr('R₁ · R₂', 'R₁ + R₂')}`, 'Todos têm a mesma tensão U; i = i₁ + i₂ + …']
            : ['R<sub>eq</sub> = R₁ + R₂ + …', 'Todos têm a mesma corrente i; U = U₁ + U₂ + …', 'i = U ÷ R<sub>eq</sub>'];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const resistencias = Leitor.lista(valores.lista, 'Resistências');
        if (resistencias.some((r) => r <= 0)) throw new ErroEntrada('As resistências precisam ser maiores que zero.');
        if (resistencias.length > 12) throw new ErroEntrada('Use no máximo 12 resistores.');
        const nomes = resistencias.map((_, i) => `R${Formatador.subscrito(i + 1)}`);
        const paralelo = valores.tipo === 'paralelo';
        const resultado = new Resultado();

        let req;
        if (paralelo) {
            const soma = resistencias.reduce((total, r) => total + 1 / r, 0);
            req = 1 / soma;
            resultado.passo(`1 ÷ R<sub>eq</sub> = ${resistencias.map((r) => `1 ÷ ${f(r)}`).join(' + ')} = ${f(soma)}`);
            if (resistencias.length === 2) {
                const [a, b] = resistencias;
                resultado.passo(`Com dois resistores, dá para fazer produto ÷ soma: R<sub>eq</sub> = ${f(a)} · ${f(b)} ÷ (${f(a)} + ${f(b)}) = ${f(a * b)} ÷ ${f(a + b)} ${Formatador.igualOuAprox(req)} Ω`);
            }
            resultado.passo(`R<sub>eq</sub> = 1 ÷ ${f(soma)} ${Formatador.igualOuAprox(req)} <b>${f(req)}</b> Ω`);
            resultado.passo('No paralelo, a resistência equivalente é sempre menor que a menor resistência.', null);
        } else {
            req = resistencias.reduce((total, r) => total + r, 0);
            resultado.passo(`R<sub>eq</sub> = ${resistencias.map(f).join(' + ')} = <b>${f(req)}</b> Ω`);
        }

        let resposta = `R<sub>eq</sub> ${Formatador.ehExato(req) ? '=' : '≅'} <mark>${f(req)}</mark> Ω`;
        if (!Leitor.vazio(valores.U)) {
            const U = Leitor.numero(valores.U, 'Tensão');
            if (U <= 0) throw new ErroEntrada('A tensão precisa ser maior que zero.');
            const i = U / req;
            resultado.passo(`Corrente total: i = U ÷ R<sub>eq</sub> = ${f(U)} ÷ ${f(req)} ${Formatador.igualOuAprox(i)} A`);
            const linhas = resistencias.map((r, k) => {
                const ik = paralelo ? U / r : i;
                const uk = paralelo ? U : r * i;
                return `<span>${nomes[k]} = ${f(r)} Ω: U = ${f(uk)} V; i = ${f(ik)} A; P = ${f(uk * ik)} W</span>`;
            });
            resultado.passo(`${paralelo ? 'No paralelo, cada um recebe a tensão toda: i = U ÷ R' : 'Na série, a corrente é a mesma em todos: U = R · i'}<div class="tabela">${linhas.join('')}</div>`);
            resultado.passo(`Potência total: P = U · i = ${f(U)} · ${f(i)} ${Formatador.igualOuAprox(U * i)} W`);
            resposta += ` &nbsp; i ${Formatador.ehExato(i) ? '=' : '≅'} <mark>${f(i)}</mark> A`;
        }
        return resultado.definirResposta(resposta);
    }
}
