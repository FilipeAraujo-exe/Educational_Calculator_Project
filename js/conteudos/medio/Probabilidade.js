/**
 * Probabilidade: evento simples, "A e B" (independentes), "A ou B" e condicional P(A | B).
 * Trabalha com frações exatas sempre que possível.
 */
class Probabilidade extends Conteudo {
    static EXEMPLOS = {
        simples: ['1', '6', ''],
        e: ['1/2', '1/6', ''],
        ou: ['1/2', '1/3', '1/6'],
        condicional: ['3', '10', ''],
    };

    constructor() {
        super({
            id: 'probabilidade',
            nivel: 3,
            nome: 'Probabilidade',
            descricao: 'Chance de um evento, de dois eventos acontecerem juntos (e), de um ou outro (ou) e probabilidade condicional (A sabendo que B).',
            campos: [
                Campo.selecao('tipo', 'Tipo de problema', [
                    ['simples', 'um evento só'],
                    ['e', 'A e B (independentes)'],
                    ['ou', 'A ou B'],
                    ['condicional', 'condicional: A sabendo que B aconteceu, P(A | B)'],
                ], 'simples'),
                Campo.texto('a', 'Casos favoráveis', '1'),
                Campo.texto('b', 'Casos possíveis', '6'),
                Campo.texto('c', 'P(A e B)', ''),
            ],
        });
    }

    rotulos(valores) {
        switch (valores.tipo) {
            case 'simples':
                return { a: 'Casos favoráveis', b: 'Casos possíveis (espaço amostral)', c: null };
            case 'e':
                return { a: 'P(A) (ex.: 1/2 ou 0,5)', b: 'P(B)', c: null };
            case 'condicional':
                return { a: 'Casos de A e B juntos (ou P(A e B))', b: 'Casos de B (ou P(B))', c: null };
            default:
                return { a: 'P(A)', b: 'P(B)', c: 'P(A e B) (0 se não podem ocorrer juntos)' };
        }
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            [valores.a, valores.b, valores.c] = ['', '', ''];
        }
        return valores;
    }

    calcular(valores) {
        switch (valores.tipo) {
            case 'simples': return this.simples(valores);
            case 'e': return this.intersecao(valores);
            case 'condicional': return this.condicional(valores);
            default: return this.uniao(valores);
        }
    }

    /** Lê uma probabilidade como fração [n, d] e confere se está entre 0 e 1. */
    lerProbabilidade(texto, rotulo) {
        const [n, d] = Matematica.simplificar(...Leitor.fracao(texto, rotulo));
        if (n < 0 || n > d) throw new ErroEntrada(`“${rotulo}” deve estar entre 0 e 1 (ex.: 1/2 ou 0,5).`);
        return [n, d];
    }

    /** Texto final: fração, decimal e porcentagem. */
    descrever(n, d) {
        const [sn, sd] = Matematica.simplificar(n, d);
        return `${Formatador.fracao(sn, sd)} ${Formatador.igualOuAprox(sn / sd)} = ${Formatador.porcento(sn / sd)}`;
    }

    simples(valores) {
        const f = Formatador.numero;
        const favoraveis = Leitor.inteiro(valores.a, 'Casos favoráveis');
        const possiveis = Leitor.inteiro(valores.b, 'Casos possíveis');
        if (possiveis <= 0) throw new ErroEntrada('O número de casos possíveis deve ser maior que zero.');
        if (favoraveis < 0 || favoraveis > possiveis) {
            throw new ErroEntrada('Os casos favoráveis devem estar entre 0 e o número de casos possíveis.');
        }

        const [sn, sd] = Matematica.simplificar(favoraveis, possiveis);
        const [cn, cd] = Matematica.simplificar(possiveis - favoraveis, possiveis);
        const resultado = new Resultado(`P = <mark>${Formatador.fracao(sn, sd)}</mark> = <mark>${Formatador.porcento(sn / sd)}</mark>`)
            .passo('Probabilidade = casos favoráveis ÷ casos possíveis')
            .passo(`P = ${Formatador.fracaoBruta(favoraveis, possiveis)}${sn !== favoraveis ? ' = ' + Formatador.fracao(sn, sd) : ''}`)
            .passo(`Em decimal: ${f(sn / sd)}. Em porcentagem: ${f(sn / sd)} × 100 = <b>${Formatador.porcento(sn / sd)}</b>`)
            .passo(`Probabilidade de NÃO acontecer (complementar): 1 − P = ${Formatador.fracao(cn, cd)} = ${Formatador.porcento(cn / cd)}`);

        if (favoraveis === 0) resultado.passo('P = 0: evento impossível.');
        if (favoraveis === possiveis) resultado.passo('P = 1: evento certo.');
        return resultado.passo('Exemplo: num dado comum há 6 casos possíveis; sair 5 é 1 caso favorável, então P = 1/6.');
    }

    intersecao(valores) {
        const [an, ad] = this.lerProbabilidade(valores.a, 'P(A)');
        const [bn, bd] = this.lerProbabilidade(valores.b, 'P(B)');
        const n = an * bn;
        const d = ad * bd;
        const [sn, sd] = Matematica.simplificar(n, d);

        return new Resultado(`P(A e B) = <mark>${Formatador.fracao(sn, sd)}</mark> = <mark>${Formatador.porcento(sn / sd)}</mark>`)
            .passo('Eventos independentes (um não muda a chance do outro): multiplique as probabilidades.')
            .passo(`P(A e B) = P(A) × P(B) = ${Formatador.fracao(an, ad)} × ${Formatador.fracao(bn, bd)} = ${Formatador.fracaoBruta(n, d)}`)
            .passo(`Resultado: ${this.descrever(n, d)}`)
            .passo('Exemplo: cara na moeda (1/2) e 6 no dado (1/6): 1/2 × 1/6 = 1/12.');
    }

    /** P(A | B) = P(A e B) ÷ P(B): o espaço amostral passa a ser só o evento B. */
    condicional(valores) {
        const [an, ad] = Leitor.fracao(valores.a, 'A e B');
        const [bn, bd] = Leitor.fracao(valores.b, 'B');
        if (bn <= 0) throw new ErroEntrada('B precisa ter chance maior que zero (B aconteceu).');
        if (an < 0 || an / ad > bn / bd + 1e-12) throw new ErroEntrada('“A e B” não pode ser maior que “B”: A e B juntos é uma parte de B.');
        const n = an * bd;
        const d = ad * bn;
        const [sn, sd] = Matematica.simplificar(n, d);
        const contagem = ad === 1 && bd === 1;

        const resultado = new Resultado(`P(A | B) = <mark>${Formatador.fracao(sn, sd)}</mark> = <mark>${Formatador.porcento(sn / sd)}</mark>`)
            .passo('Probabilidade condicional: a chance de A sabendo que B já aconteceu. O espaço amostral fica só com os casos de B.')
            .passo('P(A | B) = P(A e B) ÷ P(B)');
        if (contagem) {
            resultado.passo(`Contando casos: P(A | B) = casos de A e B ÷ casos de B = ${Formatador.fracaoBruta(an, bn)}`);
        } else {
            resultado.passo(`P(A | B) = ${Formatador.fracao(an, ad)} ÷ ${Formatador.fracao(bn, bd)} = ${Formatador.fracao(an, ad)} × ${Formatador.fracao(bd, bn)} = ${Formatador.fracaoBruta(n, d)}`);
        }
        return resultado
            .passo(`Resultado: ${this.descrever(n, d)}`)
            .passo('Se P(A | B) = P(A), os eventos são independentes (saber de B não muda a chance de A).')
            .passo('Exemplo: numa turma, 10 alunos usam óculos (B) e 3 deles são meninas de óculos (A e B): P(menina | óculos) = 3/10.');
    }

    uniao(valores) {
        const [an, ad] = this.lerProbabilidade(valores.a, 'P(A)');
        const [bn, bd] = this.lerProbabilidade(valores.b, 'P(B)');
        const [cn, cd] = Leitor.vazio(valores.c) ? [0, 1] : this.lerProbabilidade(valores.c, 'P(A e B)');

        if (cn / cd > Math.min(an / ad, bn / bd) + 1e-12) {
            throw new ErroEntrada('P(A e B) não pode ser maior que P(A) nem que P(B).');
        }

        // Soma com denominador comum: a/ad + b/bd − c/cd
        const m = [ad, bd, cd].reduce(Matematica.mmc);
        const n = an * (m / ad) + bn * (m / bd) - cn * (m / cd);
        if (n < 0 || n > m) throw new ErroEntrada('Os valores não formam probabilidades possíveis. Confira P(A e B).');
        const [sn, sd] = Matematica.simplificar(n, m);

        const resultado = new Resultado(`P(A ou B) = <mark>${Formatador.fracao(sn, sd)}</mark> = <mark>${Formatador.porcento(sn / sd)}</mark>`)
            .passo('P(A ou B) = P(A) + P(B) − P(A e B). Subtraímos P(A e B) para não contar duas vezes o que é comum.')
            .passo(`= ${Formatador.fracao(an, ad)} + ${Formatador.fracao(bn, bd)} − ${Formatador.fracao(cn, cd)}`)
            .passo(`Com denominador ${m}: ${Formatador.fracaoBruta(an * (m / ad), m)} + ${Formatador.fracaoBruta(bn * (m / bd), m)} − ${Formatador.fracaoBruta(cn * (m / cd), m)} = ${Formatador.fracaoBruta(n, m)}`)
            .passo(`Resultado: ${this.descrever(n, m)}`);

        if (cn === 0) resultado.passo('Como P(A e B) = 0, os eventos são mutuamente exclusivos: basta somar.');
        return resultado;
    }
}
