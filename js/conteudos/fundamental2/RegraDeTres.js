/**
 * Regra de três simples, direta ou inversa.
 */
class RegraDeTres extends Conteudo {
    constructor() {
        super({
            id: 'regra-de-tres',
            nivel: 2,
            nome: 'Regra de três',
            descricao: 'Regra de três simples, direta ou inversa.',
            campos: [
                Campo.numero('a', 'Se A vale', '3'),
                Campo.numero('b', '… então B vale', '12'),
                Campo.numero('c', 'Quando A vale', '5'),
                Campo.selecao('tipo', 'As grandezas são', [
                    ['direta', 'diretamente proporcionais'],
                    ['inversa', 'inversamente proporcionais'],
                ], 'direta'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const a = Leitor.numero(valores.a, 'Se A vale');
        const b = Leitor.numero(valores.b, '… então B vale');
        const c = Leitor.numero(valores.c, 'Quando A vale');
        const resultado = new Resultado().passo(`Monte a tabela:<br>${f(a)} → ${f(b)}<br>${f(c)} → x`);
        let x;

        if (valores.tipo === 'direta') {
            if (a === 0) throw new ErroEntrada('O primeiro valor de A não pode ser zero.');
            x = (b * c) / a;
            resultado
                .passo('Diretamente proporcionais: se uma aumenta, a outra aumenta na mesma razão. Multiplique cruzado.')
                .passo(`${f(a)} · x = ${f(b)} · ${f(c)}`)
                .passo(`${f(a)} · x = ${f(b * c)}`)
                .passo(`x = ${f(b * c)} ÷ ${f(a)} = <b>${f(x)}</b>`);
        } else {
            if (c === 0) throw new ErroEntrada('O segundo valor de A não pode ser zero.');
            x = (a * b) / c;
            resultado
                .passo('Inversamente proporcionais: se uma aumenta, a outra diminui. Multiplique em linha (lado a lado).')
                .passo(`${f(c)} · x = ${f(a)} · ${f(b)}`)
                .passo(`${f(c)} · x = ${f(a * b)}`)
                .passo(`x = ${f(a * b)} ÷ ${f(c)} = <b>${f(x)}</b>`);
        }

        return resultado.definirResposta(`x = <mark>${f(x)}</mark>`);
    }
}
