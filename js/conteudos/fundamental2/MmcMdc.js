/**
 * MMC e MDC de vários números, pelo método da fatoração.
 */
class MmcMdc extends Conteudo {
    constructor() {
        super({
            id: 'mmc-mdc',
            nivel: 2,
            nome: 'MMC e MDC',
            descricao: 'Mínimo múltiplo comum e máximo divisor comum por fatoração. Separe os números por vírgula.',
            campos: [
                Campo.texto('lista', 'Números', '12, 18, 30', { largo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const numeros = String(valores.lista || '')
            .split(/[^\d]+/)
            .filter(Boolean)
            .map(Number);

        if (numeros.length < 2) throw new ErroEntrada('Digite pelo menos dois números inteiros positivos.');
        if (numeros.some((n) => n < 1 || n > 1e12)) throw new ErroEntrada('Use números inteiros positivos.');

        const resultado = new Resultado();

        // Fatoração de cada número, guardada como Map(base → expoente)
        const fatoracoes = numeros.map((n) => {
            const pares = Matematica.agruparPotencias(Matematica.fatorar(n));
            resultado.passo(`${f(n)} = ${Formatador.potencias(pares)}`);
            return new Map(pares);
        });

        // Maior expoente de cada primo (para o MMC)
        const maiores = new Map();
        for (const fatoracao of fatoracoes) {
            fatoracao.forEach((expoente, base) => {
                maiores.set(base, Math.max(maiores.get(base) || 0, expoente));
            });
        }
        const primos = [...maiores.keys()].sort((x, y) => x - y);

        // Primos comuns a todos, com o menor expoente (para o MDC)
        const comuns = primos
            .filter((base) => fatoracoes.every((fatoracao) => fatoracao.has(base)))
            .map((base) => [base, Math.min(...fatoracoes.map((fatoracao) => fatoracao.get(base)))]);

        const mmc = numeros.reduce(Matematica.mmc);
        const mdc = numeros.reduce(Matematica.mdc);

        resultado
            .passo(`MDC: use só os fatores que aparecem em todos, com o menor expoente: ${comuns.length ? Formatador.potencias(comuns) : 'nenhum fator comum'} = <b>${f(mdc)}</b>`)
            .passo(`MMC: use todos os fatores, com o maior expoente: ${Formatador.potencias(primos.map((base) => [base, maiores.get(base)]))} = <b>${f(mmc)}</b>`);

        if (numeros.length === 2) {
            resultado.passo(`Confira: MMC × MDC = ${f(mmc)} × ${f(mdc)} = ${f(mmc * mdc)}, que é igual a ${f(numeros[0])} × ${f(numeros[1])} ✓`);
        }
        if (mdc === 1) {
            resultado.passo('Como o MDC é 1, os números são primos entre si.');
        }

        return resultado.definirResposta(`MMC = <mark>${f(mmc)}</mark> &nbsp; MDC = <mark>${f(mdc)}</mark>`);
    }
}
