/**
 * Progressão aritmética: termo geral e soma dos termos.
 */
class ProgressaoAritmetica extends Conteudo {
    constructor() {
        super({
            id: 'pa',
            nivel: 3,
            nome: 'Progressão aritmética (PA)',
            descricao: 'Termo geral e soma dos termos de uma PA.',
            campos: [
                Campo.numero('a1', 'Primeiro termo (a₁)', '3'),
                Campo.numero('r', 'Razão (r)', '4'),
                Campo.numero('n', 'Número de termos (n)', '10', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const sub = Formatador.subscrito;
        const a1 = Leitor.numero(valores.a1, 'Primeiro termo');
        const r = Leitor.numero(valores.r, 'Razão');
        const n = Leitor.inteiro(valores.n, 'Número de termos');
        if (n < 1) throw new ErroEntrada('n deve ser pelo menos 1.');

        const an = a1 + (n - 1) * r;
        const soma = ((a1 + an) * n) / 2;
        const primeiros = Array.from({ length: Math.min(n, 8) }, (_, i) => f(a1 + i * r));
        const tipo = r > 0 ? 'crescente' : r < 0 ? 'decrescente' : 'constante';

        return new Resultado(`a${sub(n)} = <mark>${f(an)}</mark> &nbsp; S${sub(n)} = <mark>${f(soma)}</mark>`)
            .passo(`Termos: ${primeiros.join(', ')}${n > 8 ? ', …' : ''}`)
            .passo('Termo geral: aₙ = a₁ + (n − 1)·r')
            .passo(`a${sub(n)} = ${f(a1)} + (${n} − 1)·${p(r)} = ${f(a1)} + ${f((n - 1) * r)} = <b>${f(an)}</b>`)
            .passo(`Soma: Sₙ = (a₁ + aₙ)·n ÷ 2 = (${f(a1)} + ${p(an)})·${n} ÷ 2 = <b>${f(soma)}</b>`)
            .passo(`A PA é ${tipo}.`);
    }
}
