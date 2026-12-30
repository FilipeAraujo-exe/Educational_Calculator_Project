/**
 * Química: massa molar de uma substância a partir da fórmula, composição em massa
 * e, com a massa da amostra, o número de mols e de moléculas.
 *   M = Σ (átomos × massa atômica)      n = m ÷ M      N = n · 6,02 × 10²³
 */
class MassaMolar extends Conteudo {
    static AVOGADRO = 6.02e23;

    constructor() {
        super({
            id: 'massa-molar',
            area: 'quimica',
            nivel: 1,
            nome: 'Massa molar',
            descricao: 'Massa molar de qualquer substância pela fórmula (H2O, Ca(OH)2, CuSO4·5H2O), a porcentagem de cada elemento e o número de mols da amostra.',
            dica: 'Escreva a fórmula com letras maiúsculas certas (NaCl, Fe2O3, Ca(OH)2). As massas atômicas são as arredondadas das provas (H = 1, C = 12, O = 16, Cl = 35,5).',
            campos: [
                Campo.texto('formula', 'Fórmula química', 'H2SO4', { largo: true }),
                Campo.numero('massa', 'Massa da amostra (g), opcional', '49', { positivo: true }),
            ],
        });
    }

    formulas() {
        return [
            'M = soma de (número de átomos × massa atômica)',
            'n = m ÷ M (mols = massa ÷ massa molar)',
            'N = n · 6,02 × 10²³ (número de moléculas)',
            '% do elemento = massa do elemento ÷ M × 100%',
        ];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const contagem = FormulaQuimica.contar(valores.formula);
        const nome = FormulaQuimica.html(valores.formula);
        const M = FormulaQuimica.massaMolar(contagem);
        const resultado = new Resultado();

        const linhas = [...contagem].map(([elemento, n]) => {
            const massa = FormulaQuimica.MASSAS[elemento];
            return `<span>${elemento}: ${n} × ${f(massa)} = ${f(n * massa)} (${Formatador.porcento((n * massa) / M)})</span>`;
        });
        resultado.passo(`Átomos de cada elemento em ${nome} (átomos × massa atômica):<div class="tabela">${linhas.join('')}</div>`);
        resultado.passo(`M = ${[...contagem].map(([elemento, n]) => f(n * FormulaQuimica.MASSAS[elemento])).join(' + ')} = <b>${f(M)}</b> g/mol`);
        resultado.passo(`Ou seja: 1 mol de ${nome} tem massa de ${f(M)} g e contém 6,02 × 10²³ moléculas.`, null);

        let resposta = `M(${nome}) = <mark>${f(M)}</mark> g/mol`;
        if (!Leitor.vazio(valores.massa)) {
            const m = Leitor.numero(valores.massa, 'Massa da amostra');
            if (m <= 0) throw new ErroEntrada('A massa da amostra precisa ser maior que zero.');
            const n = m / M;
            resultado
                .passo(`Número de mols: n = m ÷ M = ${f(m)} ÷ ${f(M)} ${Formatador.igualOuAprox(n)} mol`)
                .passo(`Número de moléculas: N = n · 6,02 × 10²³ = ${f(n)} · 6,02 × 10²³ ≅ ${Formatador.cientifica(n * MassaMolar.AVOGADRO)}`);
            resposta += ` &nbsp; n ${Formatador.ehExato(n) ? '=' : '≅'} <mark>${f(n)}</mark> mol`;
        }
        return resultado.definirResposta(resposta);
    }
}
