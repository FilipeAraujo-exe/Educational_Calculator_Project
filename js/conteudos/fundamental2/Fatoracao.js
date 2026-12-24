/**
 * Decomposição em fatores primos por divisões sucessivas.
 */
class Fatoracao extends Conteudo {
    constructor() {
        super({
            id: 'fatoracao',
            nivel: 2,
            nome: 'Fatoração em primos',
            descricao: 'Decomponha um número em fatores primos, pelo método das divisões sucessivas.',
            campos: [
                Campo.numero('n', 'Número inteiro (maior que 1)', '360', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const n = Leitor.inteiro(valores.n, 'Número inteiro (maior que 1)');
        if (n < 2 || n > 1e12) throw new ErroEntrada('Use um número inteiro entre 2 e 1 trilhão.');

        const fatores = Matematica.fatorar(n);
        const pares = Matematica.agruparPotencias(fatores);

        let atual = n;
        const divisoes = fatores.map((primo) => {
            const linha = `${f(atual)} ÷ ${primo} = ${f(atual / primo)}`;
            atual /= primo;
            return linha;
        });

        const quantidadeDivisores = pares.reduce((total, [, expoente]) => total * (expoente + 1), 1);

        const resultado = new Resultado(`${f(n)} = <mark>${Formatador.potencias(pares)}</mark>`)
            .passo('Divida pelo menor número primo possível, até chegar em 1:')
            .passo(divisoes.join('<br>'))
            .passo(`Junte os divisores: ${fatores.join(' × ')} = ${Formatador.potencias(pares)}`)
            .passo(`Quantidade de divisores: ${pares.map(([, e]) => `(${e}+1)`).join(' × ')} = ${quantidadeDivisores}`);

        if (fatores.length === 1) {
            resultado.passo(`${f(n)} é um número primo.`);
        }
        return resultado;
    }
}
