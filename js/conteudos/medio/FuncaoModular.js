/**
 * Função modular: f(x) = |a·x + b| + c.
 * Mostra o valor num ponto, o vértice do "V", a imagem, os zeros e o gráfico.
 */
class FuncaoModular extends Conteudo {
    constructor() {
        super({
            id: 'funcao-modular',
            nivel: 3,
            nome: 'Função modular',
            descricao: 'Calcule f(x) = |ax + b| + c: valor num ponto, vértice do gráfico em V, imagem, zeros e equação modular.',
            campos: [
                Campo.numero('a', 'a (número que multiplica o x)', '2'),
                Campo.numero('b', 'b (número somado dentro do módulo)', '-4'),
                Campo.numero('c', 'c (número somado fora do módulo; vazio = 0)', '-2'),
                Campo.numero('x', 'Valor de x para calcular f(x) (opcional)', '5'),
            ],
            dica: 'Ex.: f(x) = |x − 3| → a = 1, b = −3, c = 0. O módulo (valor absoluto) é a distância até o zero: |−5| = 5 e |5| = 5.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const P = Formatador.parenteses;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const c = Leitor.vazio(valores.c) ? 0 : Leitor.numero(valores.c, 'c');
        if (a === 0) throw new ErroEntrada('Com a = 0 não há x dentro do módulo: a função é constante.');

        const dentroTxt = Formatador.polinomio([[a, 'x'], [b, '']]);
        const lei = `f(x) = |${dentroTxt}|${c === 0 ? '' : c > 0 ? ` + ${f(c)}` : ` − ${f(-c)}`}`;
        const funcao = (x) => Math.abs(a * x + b) + c;
        const xv = -b / a;
        const resultado = new Resultado();

        resultado
            .passo(`Função: <b>${lei}</b>`)
            .passo('Definição de módulo: |u| = u se u ≥ 0, e |u| = −u se u &lt; 0. O módulo nunca é negativo.')
            .passo(`Por partes: se ${dentroTxt} ≥ 0, f(x) = ${Formatador.polinomio([[a, 'x'], [b + c, '']])}; ` +
                `se for &lt; 0, f(x) = ${Formatador.polinomio([[-a, 'x'], [-b + c, '']])}.`)
            .passo(`Vértice do V: o que está dentro do módulo vale zero quando ${dentroTxt} = 0 → x = ${f(xv)}. ` +
                `Nesse ponto f = 0 + ${P(c)} = ${f(c)} → <b>V(${f(xv)}, ${f(c)})</b>`)
            .passo(`Imagem: como |…| ≥ 0, f(x) ≥ ${f(c)} → <b>Im = [${f(c)}, +∞)</b>. O valor mínimo é ${f(c)}, em x = ${f(xv)}.`)
            .passo(`Decrescente para x &lt; ${f(xv)} e crescente para x &gt; ${f(xv)}. Domínio: todos os reais (D = ℝ).`);

        // Zeros: |ax + b| = −c
        let zeros = 'não tem';
        const pontos = [{ x: xv, y: c, rotulo: 'V' }];
        if (c > 0) {
            resultado.passo(`Zeros: |${dentroTxt}| = ${f(-c)} é impossível (módulo não dá negativo): a função <b>não tem zeros</b>.`);
        } else if (c === 0) {
            zeros = `x = ${f(xv)}`;
            resultado.passo(`Zeros: |${dentroTxt}| = 0 → só x = ${f(xv)} (o gráfico encosta no eixo x no vértice).`);
        } else {
            const x1 = (-c - b) / a;
            const x2 = (c - b) / a;
            const [menor, maior] = [Math.min(x1, x2), Math.max(x1, x2)];
            zeros = `x = ${f(menor)} ou x = ${f(maior)}`;
            resultado
                .passo(`Zeros: |${dentroTxt}| = ${f(-c)} → ${dentroTxt} = ${f(-c)} ou ${dentroTxt} = ${f(c)}`)
                .passo(`→ x = (${f(-c)} − ${P(b)}) ÷ ${P(a)} = ${f(x1)} ou x = (${f(c)} − ${P(b)}) ÷ ${P(a)} = ${f(x2)} → <b>${zeros}</b>`);
            pontos.push({ x: menor, y: 0, rotulo: '' }, { x: maior, y: 0, rotulo: '' });
        }

        let respostaX = '';
        if (!Leitor.vazio(valores.x)) {
            const x = Leitor.numero(valores.x, 'x');
            const dentro = a * x + b;
            const y = funcao(x);
            resultado.passo(`f(${f(x)}) = |${f(a)} · ${P(x)} + ${P(b)}| ${c < 0 ? '−' : '+'} ${f(Math.abs(c))} = |${f(dentro)}| ${c < 0 ? '−' : '+'} ${f(Math.abs(c))} = ${f(Math.abs(dentro))} ${c < 0 ? '−' : '+'} ${f(Math.abs(c))} = <b>${f(y)}</b>`);
            respostaX = `f(${f(x)}) = <mark>${f(y)}</mark> &nbsp; `;
            pontos.push({ x, y, rotulo: `f(${f(x)})` });
        }

        const largura = Math.max(4, ...pontos.map((p) => Math.abs(p.x - xv) + 2));
        return resultado
            .definirResposta(`${respostaX}Vértice = <mark>(${f(xv)}, ${f(c)})</mark> &nbsp; Im = <mark>[${f(c)}, +∞)</mark> &nbsp; Zeros: <mark>${zeros}</mark>`)
            .comGrafico({ intervaloX: [xv - largura, xv + largura], funcoes: [funcao], pontos });
    }
}
