/**
 * Progressão geométrica: termo geral, soma finita e soma infinita.
 */
class ProgressaoGeometrica extends Conteudo {
    constructor() {
        super({
            id: 'pg',
            nivel: 3,
            nome: 'Progressão geométrica (PG)',
            descricao: 'Termo geral, soma finita e soma infinita de uma PG.',
            campos: [
                Campo.numero('a1', 'Primeiro termo (a₁)', '2'),
                Campo.numero('q', 'Razão (q)', '3'),
                Campo.numero('n', 'Número de termos (n)', '6', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const sub = Formatador.subscrito;
        const a1 = Leitor.numero(valores.a1, 'Primeiro termo');
        const q = Leitor.numero(valores.q, 'Razão');
        const n = Leitor.inteiro(valores.n, 'Número de termos');
        if (n < 1) throw new ErroEntrada('n deve ser pelo menos 1.');

        const an = a1 * q ** (n - 1);
        const soma = q === 1 ? a1 * n : (a1 * (q ** n - 1)) / (q - 1);
        const primeiros = Array.from({ length: Math.min(n, 8) }, (_, i) => f(a1 * q ** i));

        const resultado = new Resultado(`a${sub(n)} = <mark>${f(an)}</mark> &nbsp; S${sub(n)} = <mark>${f(soma)}</mark>`)
            .passo(`Termos: ${primeiros.join(', ')}${n > 8 ? ', …' : ''}`)
            .passo('Termo geral: aₙ = a₁ · qⁿ⁻¹')
            .passo(`a${sub(n)} = ${f(a1)} · ${p(q)}<sup>${n - 1}</sup> = ${f(a1)} · ${f(q ** (n - 1))} = <b>${f(an)}</b>`);

        if (q === 1) {
            resultado.passo(`Como q = 1, todos os termos são iguais: Sₙ = n · a₁ = <b>${f(soma)}</b>`);
        } else {
            resultado.passo(`Soma: Sₙ = a₁·(qⁿ − 1) ÷ (q − 1) = ${f(a1)}·(${p(q)}<sup>${n}</sup> − 1) ÷ (${p(q)} − 1) = <b>${f(soma)}</b>`);
        }

        if (Math.abs(q) < 1) {
            resultado.passo(`Como −1 < q < 1, a soma infinita existe: S∞ = a₁ ÷ (1 − q) = ${f(a1)} ÷ ${f(1 - q)} = <b>${f(a1 / (1 - q))}</b>`);
        }
        return resultado;
    }
}
