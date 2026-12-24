/**
 * Potências, incluindo expoente zero, negativo e decimal.
 */
class Potenciacao extends Conteudo {
    constructor() {
        super({
            id: 'potencia',
            nivel: 2,
            nome: 'Potenciação',
            descricao: 'Calcule potências, inclusive com expoente zero e negativo.',
            campos: [
                Campo.numero('b', 'Base', '2'),
                Campo.numero('e', 'Expoente', '5'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const b = Leitor.numero(valores.b, 'Base');
        const e = Leitor.numero(valores.e, 'Expoente');

        if (b === 0 && e <= 0) throw new ErroEntrada('Zero elevado a zero ou a expoente negativo não é definido.');
        const r = b ** e;
        if (isNaN(r)) throw new ErroEntrada('Base negativa com expoente decimal não dá número real.');

        if (!isFinite(r)) throw new ErroEntrada('O resultado é grande demais para calcular. Use um expoente menor.');
        const fr = Formatador.numeroOuCientifica;
        const resultado = new Resultado(`${p(b)}<sup>${f(e)}</sup> ${Formatador.ehExato(r) ? '=' : '≅'} <mark>${fr(r)}</mark>`);

        if (e === 0) {
            resultado.passo('Todo número diferente de zero elevado a zero é igual a 1.');
        } else if (Number.isInteger(e) && e > 0) {
            resultado.passo(`O expoente ${f(e)} diz quantas vezes a base se multiplica.`);
            const expandido = e <= 12 ? Array(e).fill(p(b)).join(' × ') + ' = ' : '';
            resultado.passo(`${p(b)}<sup>${f(e)}</sup> = ${expandido}<b>${fr(r)}</b>`);
            if (b < 0) {
                resultado.passo(`Base negativa: expoente ${e % 2 ? 'ímpar dá resultado negativo' : 'par dá resultado positivo'}.`);
            }
        } else if (Number.isInteger(e) && e < 0) {
            const umSobre = (denominador) => `<span class="fracao"><span>1</span><span>${denominador}</span></span>`;
            resultado
                .passo('Expoente negativo: inverta a base e troque o sinal do expoente.')
                .passo(`${p(b)}<sup>${f(e)}</sup> = ${umSobre(`${p(b)}<sup>${f(-e)}</sup>`)} = ${umSobre(fr(b ** -e))} ${Formatador.ehExato(r) ? '=' : '≅'} <b>${fr(r)}</b>`);
        } else {
            resultado
                .passo('Expoente decimal ou fracionário: a<sup>m/n</sup> = raiz n-ésima de a<sup>m</sup>.')
                .passo(`${p(b)}<sup>${f(e)}</sup> ${Formatador.ehExato(r) ? '=' : '≅'} <b>${fr(r)}</b>`);
        }
        return resultado;
    }
}
