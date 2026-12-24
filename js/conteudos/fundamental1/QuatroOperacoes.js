/**
 * Adição, subtração, multiplicação e divisão, com conta armada e prova real.
 */
class QuatroOperacoes extends Conteudo {
    constructor() {
        super({
            id: 'operacoes',
            nivel: 1,
            nome: 'Quatro operações',
            descricao: 'Adição, subtração, multiplicação e divisão, com conta armada e prova real.',
            campos: [
                Campo.numero('a', 'Primeiro número', '347'),
                Campo.selecao('op', 'Operação', [
                    ['+', '+ adição'],
                    ['-', '− subtração'],
                    ['*', '× multiplicação'],
                    ['/', '÷ divisão'],
                ], '*'),
                Campo.numero('b', 'Segundo número', '23'),
            ],
        });
    }

    calcular(valores) {
        const a = Leitor.numero(valores.a, 'Primeiro número');
        const b = Leitor.numero(valores.b, 'Segundo número');

        switch (valores.op) {
            case '+': return this.somar(a, b);
            case '-': return this.subtrair(a, b);
            case '*': return this.multiplicar(a, b);
            default: return this.dividir(a, b);
        }
    }

    /** Adiciona a conta armada como passo, quando os números permitem. */
    armar(resultado, podeArmar, desenho) {
        if (podeArmar) {
            resultado.passo(`Conta armada:${desenho()}`);
        }
    }

    somar(a, b) {
        const f = Formatador.numero;
        const r = a + b;
        const resultado = new Resultado(`${f(a)} + ${f(b)} = <mark>${f(r)}</mark>`)
            .passo('Arme a conta: unidade embaixo de unidade, dezena embaixo de dezena (e vírgula embaixo de vírgula). Some da direita para a esquerda; se passar de 9, “vai um” para a casa seguinte.');
        this.armar(resultado, ContaArmada.podeArmar(a, b), () => ContaArmada.adicao(a, b));
        return resultado
            .passo(`${f(a)} + ${f(b)} = <b>${f(r)}</b>`)
            .passo(`Prova real: ${f(r)} − ${f(b)} = ${f(a)} ✓`);
    }

    subtrair(a, b) {
        const f = Formatador.numero;
        const r = a - b;
        const resultado = new Resultado(`${f(a)} − ${f(b)} = <mark>${f(r)}</mark>`)
            .passo('Arme a conta: unidade embaixo de unidade. Se o algarismo de cima for menor, “empreste” 1 da casa vizinha.');
        this.armar(resultado, ContaArmada.podeArmar(a, b) && a >= b, () => ContaArmada.subtracao(a, b));
        resultado.passo(`${f(a)} − ${f(b)} = <b>${f(r)}</b>`);
        if (r < 0) {
            resultado.passo('Como o segundo número é maior, o resultado é negativo.');
        }
        return resultado.passo(`Prova real: ${f(r)} + ${f(b)} = ${f(a)} ✓`);
    }

    multiplicar(a, b) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const r = a * b;
        const resultado = new Resultado(`${f(a)} × ${p(b)} = <mark>${f(r)}</mark>`);
        this.armar(resultado, ContaArmada.podeArmar(a, b) && b < 1e6, () => ContaArmada.multiplicacao(a, b));

        // Para inteiros com 2 ou mais algarismos, decompõe: 23 = 20 + 3
        if (Number.isInteger(b) && b >= 10 && b < 1e7) {
            const partes = String(b)
                .split('')
                .reverse()
                .map((algarismo, casa) => Number(algarismo) * 10 ** casa)
                .filter(Boolean)
                .reverse();

            resultado.passo(`Decomponha o ${f(b)} em partes: ${partes.map(f).join(' + ')}`, null);
            for (const parte of partes) {
                resultado.passo(`${f(a)} × ${f(parte)} = ${f(a * parte)}`, null);
            }
            resultado.passo(`Some as partes: ${partes.map((parte) => f(a * parte)).join(' + ')} = <b>${f(r)}</b>`, null);
        } else {
            resultado.passo(`${f(a)} × ${p(b)} = <b>${f(r)}</b>`);
        }

        if (b !== 0) {
            resultado.passo(`Prova real: ${f(r)} ÷ ${p(b)} = ${f(a)} ✓`);
        }
        return resultado;
    }

    dividir(a, b) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        if (b === 0) {
            throw new ErroEntrada('Não existe divisão por zero. Troque o segundo número.');
        }
        const r = a / b;

        // Divisão de inteiros positivos: mostra quociente e resto.
        if (Matematica.saoInteiros(a, b) && a >= 0 && b > 0) {
            const quociente = Math.floor(a / b);
            const resto = a - quociente * b;
            const resposta = resto
                ? `${f(a)} ÷ ${f(b)} = <mark>${f(quociente)}</mark>, resto <mark>${f(resto)}</mark> (${Formatador.igualOuAprox(r)})`
                : `${f(a)} ÷ ${f(b)} = <mark>${f(quociente)}</mark>`;

            const resultado = new Resultado(resposta)
                .passo('Método da chave: veja quantas vezes o divisor cabe em cada parte do dividendo, da esquerda para a direita, subtraia e “abaixe” o próximo algarismo.');
            this.armar(resultado, ContaArmada.podeArmar(a, b), () => ContaArmada.divisao(a, b));
            resultado
                .passo(`O ${f(b)} cabe ${f(quociente)} vezes em ${f(a)}, pois ${f(b)} × ${f(quociente)} = ${f(b * quociente)}.`, `${f(b)} × ${f(quociente)} = ${f(b * quociente)}`)
                .passo(`Resto: ${f(a)} − ${f(b * quociente)} = ${f(resto)}`)
                .passo(`Quociente = ${f(quociente)} e resto = ${f(resto)}${resto === 0 ? ' (divisão exata)' : ''}`)
                .passo(`Prova real: ${f(quociente)} × ${f(b)} + ${f(resto)} = ${f(a)} ✓`);
            if (resto) {
                resultado.passo(`Continuando a divisão com vírgula: ${f(a)} ÷ ${f(b)} ${Formatador.igualOuAprox(r)}`);
            }
            return resultado;
        }

        const sinal = Formatador.ehExato(r) ? '=' : '≅';
        return new Resultado(`${f(a)} ÷ ${p(b)} ${sinal} <mark>${f(r)}</mark>`)
            .passo(`${f(a)} ÷ ${p(b)} ${sinal} <b>${f(r)}</b>`)
            .passo(`Prova real: ${f(r)} × ${p(b)} ${sinal} ${f(a)} ✓`);
    }
}
