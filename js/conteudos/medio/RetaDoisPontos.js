/**
 * Equação da reta por dois pontos, distância e ponto médio, com gráfico.
 */
class RetaDoisPontos extends Conteudo {
    constructor() {
        super({
            id: 'reta',
            nivel: 3,
            nome: 'Reta por dois pontos',
            descricao: 'Equação da reta (função afim), distância e ponto médio entre dois pontos.',
            campos: [
                Campo.numero('x1', 'x₁', '1'),
                Campo.numero('y1', 'y₁', '2'),
                Campo.numero('x2', 'x₂', '4'),
                Campo.numero('y2', 'y₂', '8'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const [x1, y1, x2, y2] = this.campos.map((campo) => Leitor.numero(valores[campo.id], campo.rotulo));
        if (x1 === x2 && y1 === y2) throw new ErroEntrada('Os dois pontos são iguais. Escolha pontos diferentes.');

        const distancia = Math.hypot(x2 - x1, y2 - y1);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const resultado = new Resultado().passo(`Pontos A(${f(x1)}; ${f(y1)}) e B(${f(x2)}; ${f(y2)})`);
        let funcao = null;

        if (x1 === x2) {
            resultado
                .passo(`Os dois pontos têm o mesmo x: é uma reta vertical, x = ${f(x1)} (não é função).`)
                .definirResposta(`x = <mark>${f(x1)}</mark>`);
        } else {
            const a = (y2 - y1) / (x2 - x1);
            const b = y1 - a * x1;
            const textoA = Matematica.saoInteiros(y2 - y1, x2 - x1) ? Formatador.fracao(y2 - y1, x2 - x1) : f(a);
            const comportamento = a > 0 ? 'crescente (a > 0)' : a < 0 ? 'decrescente (a < 0)' : 'constante (a = 0)';
            const raiz = a !== 0 ? ` e corta o eixo x em x = ${f(-b / a)}` : '';

            resultado
                .passo(`Coeficiente angular: a = (y₂ − y₁) ÷ (x₂ − x₁) = (${f(y2)} − ${p(y1)}) ÷ (${f(x2)} − ${p(x1)}) = ${f(y2 - y1)} ÷ ${f(x2 - x1)} = <b>${textoA}</b>`)
                .passo(`Coeficiente linear: b = y₁ − a·x₁ = ${f(y1)} − ${p(a)}·${p(x1)} = <b>${f(b)}</b>`)
                .passo(`A reta é ${comportamento}${raiz}.`, `y = ${Formatador.polinomio([[a, 'x'], [b, '']])}`)
                .definirResposta(`y = <mark>${Formatador.polinomio([[a, 'x'], [b, '']])}</mark>`);
            funcao = (x) => a * x + b;
        }

        resultado
            .passo(`Distância: d = √((x₂ − x₁)² + (y₂ − y₁)²) = √(${f((x2 - x1) ** 2)} + ${f((y2 - y1) ** 2)}) = ${RetaDoisPontos.raizExata((x2 - x1) ** 2 + (y2 - y1) ** 2)}`)
            .passo(`Ponto médio: M = ((x₁ + x₂) ÷ 2; (y₁ + y₂) ÷ 2) = <b>(${f(mx)}; ${f(my)})</b>`);

        const folga = Math.max(Math.abs(x2 - x1), 4) * 0.6;
        return resultado.comGrafico({
            intervaloX: [Math.min(x1, x2) - folga, Math.max(x1, x2) + folga],
            funcoes: funcao ? [funcao] : [],
            verticais: funcao ? [] : [x1],
            pontos: [
                { x: x1, y: y1, rotulo: 'A' },
                { x: x2, y: y2, rotulo: 'B' },
                { x: mx, y: my, rotulo: 'M' },
            ],
        });
    }

    /** Mostra √45 = 3√5 ≅ 6,7082 (ou √36 = 6, se for exata). */
    static raizExata(radicando) {
        const f = Formatador.numero;
        const valor = Math.sqrt(radicando);
        if (!Number.isInteger(radicando)) return `√${f(radicando)} ≅ <b>${f(valor)}</b>`;
        if (Number.isInteger(valor)) return `√${f(radicando)} = <b>${f(valor)}</b>`;

        const { fora, dentro } = Matematica.simplificarRaiz(radicando);
        const simplificada = fora > 1 ? ` = ${fora}√${dentro}` : '';
        return `√${f(radicando)}${simplificada} ≅ <b>${f(valor)}</b>`;
    }
}
