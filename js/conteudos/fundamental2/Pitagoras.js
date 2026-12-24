/**
 * Teorema de Pitágoras: descobre o lado que ficou em branco.
 */
class Pitagoras extends Conteudo {
    constructor() {
        super({
            id: 'pitagoras',
            nivel: 2,
            nome: 'Teorema de Pitágoras',
            descricao: 'Triângulo retângulo: preencha duas medidas e deixe em branco a que você quer descobrir.',
            campos: [
                Campo.numero('a', 'Hipotenusa (a)', '', { positivo: true }),
                Campo.numero('b', 'Cateto (b)', '3', { positivo: true }),
                Campo.numero('c', 'Cateto (c)', '4', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const lados = ['a', 'b', 'c'];
        const emBranco = lados.filter((lado) => Leitor.vazio(valores[lado]));
        if (emBranco.length !== 1) throw new ErroEntrada('Preencha duas medidas e deixe uma em branco.');

        const medida = {};
        for (const lado of lados) {
            if (emBranco.includes(lado)) continue;
            medida[lado] = Leitor.numero(valores[lado], lado);
            if (medida[lado] <= 0) throw new ErroEntrada('As medidas devem ser maiores que zero.');
        }

        const procurado = emBranco[0];
        const resultado = new Resultado()
            .passo('Fórmula: a² = b² + c² (hipotenusa ao quadrado = soma dos quadrados dos catetos)');
        let x;

        if (procurado === 'a') {
            const soma = medida.b ** 2 + medida.c ** 2;
            x = Math.sqrt(soma);
            resultado
                .passo(`a² = ${f(medida.b)}² + ${f(medida.c)}² = ${f(medida.b ** 2)} + ${f(medida.c ** 2)} = ${f(soma)}`)
                .passo(`a = √${f(soma)} = <b>${f(x)}</b>`);
        } else {
            const outro = procurado === 'b' ? medida.c : medida.b;
            if (medida.a <= outro) throw new ErroEntrada('A hipotenusa precisa ser o maior lado.');
            const diferenca = medida.a ** 2 - outro ** 2;
            x = Math.sqrt(diferenca);
            resultado
                .passo(`${f(medida.a)}² = ${procurado}² + ${f(outro)}²`)
                .passo(`${procurado}² = ${f(medida.a ** 2)} − ${f(outro ** 2)} = ${f(diferenca)}`)
                .passo(`${procurado} = √${f(diferenca)} = <b>${f(x)}</b>`);
        }

        medida[procurado] = x;
        return resultado
            .definirResposta(`${procurado} = <mark>${f(x)}</mark>`)
            .comFigura(Desenhos.figura('triangulo-retangulo', [medida.a, medida.b, medida.c].map(f)));
    }
}
