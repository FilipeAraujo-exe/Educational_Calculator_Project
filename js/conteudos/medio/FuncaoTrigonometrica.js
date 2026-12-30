/**
 * Função seno e função cosseno: y = a + b·sen(c·x + d) ou y = a + b·cos(c·x + d).
 * Mostra amplitude, período, imagem, máximo e mínimo, os 5 pontos principais e o gráfico.
 */
class FuncaoTrigonometrica extends Conteudo {
    /** Ângulos (c·x + d) dos 5 pontos principais de um período. */
    static ANGULOS = [0, 0.5, 1, 1.5, 2];

    constructor() {
        super({
            id: 'funcao-trigonometrica',
            nivel: 3,
            nome: 'Função seno e cosseno',
            descricao: 'Período, imagem, amplitude e gráfico de y = a + b·sen(cx + d) e y = a + b·cos(cx + d).',
            campos: [
                Campo.selecao('funcao', 'Função', [
                    ['sen', 'Seno: y = a + b·sen(c·x + d)'],
                    ['cos', 'Cosseno: y = a + b·cos(c·x + d)'],
                ], 'sen'),
                Campo.texto('a', 'a (sobe ou desce o gráfico)', '1'),
                Campo.texto('b', 'b (amplitude; negativo vira de cabeça para baixo)', '2'),
                Campo.texto('c', 'c (muda o período)', '2'),
                Campo.texto('d', 'd (desloca para os lados, em radianos: aceita π, ex.: π/2)', '0'),
            ],
            dica: 'Sem algum número, use 1 para b e c e 0 para a e d. Ex.: y = 3·sen x → a = 0, b = 3, c = 1, d = 0.',
        });
    }

    /** Lê um número que pode ter π: "π/2", "2π", "−3π/4", "pi", "1,5". */
    static lerComPi(valor, rotulo, vazio) {
        const texto = Leitor.normalizar(valor).replace(/pi/gi, 'π').replace(/\*/g, '');
        if (texto === '' && vazio !== undefined) return vazio;
        const pi = texto.match(/^([-+]?)(\d+\.?\d*)?π(?:\/(\d+\.?\d*))?$/);
        if (pi) {
            const n = pi[2] ? Number(pi[2]) : 1;
            const d = pi[3] ? Number(pi[3]) : 1;
            if (d === 0) throw new ErroEntrada(`Em “${rotulo}” o denominador não pode ser zero.`);
            return (pi[1] === '-' ? -1 : 1) * (n / d) * Math.PI;
        }
        return Leitor.numero(texto, rotulo);
    }

    /** Escreve um valor em radianos como múltiplo de π quando dá (π/2, 3π/4...); senão, decimal. */
    static emPi(valor) {
        const razao = valor / Math.PI;
        if (Math.abs(razao) < 1e-12) return '0';
        for (let q = 1; q <= 12; q++) {
            const p = Math.round(razao * q);
            if (Math.abs(razao * q - p) < 1e-9) {
                const [n, d] = Matematica.simplificar(p, q);
                const sinal = n < 0 ? '−' : '';
                const num = Math.abs(n) === 1 ? 'π' : `${Math.abs(n)}π`;
                return d === 1 ? sinal + num : `${sinal}${num}/${d}`;
            }
        }
        return Formatador.numero(valor);
    }

    /** "π/2 ≅ 1,571" (múltiplo de π com o decimal ao lado). */
    static radianos(valor) {
        const pi = FuncaoTrigonometrica.emPi(valor);
        const decimal = Formatador.numero(valor);
        return pi === decimal || pi === '0' ? pi : `${pi} ≅ ${decimal}`;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const P = FuncaoTrigonometrica.emPi;
        const seno = valores.funcao !== 'cos';
        const nome = seno ? 'sen' : 'cos';
        const trig = seno ? Math.sin : Math.cos;

        const a = FuncaoTrigonometrica.lerComPi(valores.a, 'a', 0);
        const b = FuncaoTrigonometrica.lerComPi(valores.b, 'b', 1);
        const c = FuncaoTrigonometrica.lerComPi(valores.c, 'c', 1);
        const d = FuncaoTrigonometrica.lerComPi(valores.d, 'd', 0);
        if (b === 0) throw new ErroEntrada('Com b = 0 a função é constante (y = a): não tem período nem amplitude.');
        if (c === 0) throw new ErroEntrada('Com c = 0 não há x dentro do ' + nome + ': a função é constante.');

        const y = (x) => a + b * trig(c * x + d);
        const amplitude = Math.abs(b);
        const periodo = (2 * Math.PI) / Math.abs(c);
        const minimo = a - amplitude;
        const maximo = a + amplitude;
        const inicio = -d / c;

        // Lei escrita bonita: y = 1 + 2·sen(2x + π/2)
        const argumento = (c === 1 ? 'x' : c === -1 ? '−x' : `${P(c)}x`) +
            (d === 0 ? '' : d > 0 ? ` + ${P(d)}` : ` − ${P(-d)}`);
        const termo = (amplitudeTexto) => `${amplitudeTexto}${nome}(${argumento})`;
        const semSinal = termo(Math.abs(b) === 1 ? '' : `${f(Math.abs(b))}·`);
        const lei = a === 0
            ? `y = ${b < 0 ? '−' : ''}${semSinal}`
            : `y = ${f(a)} ${b < 0 ? '−' : '+'} ${semSinal}`;

        const resultado = new Resultado();
        resultado
            .passo(`Função: <b>${lei}</b>, com a = ${f(a)}, b = ${f(b)}, c = ${P(c)} e d = ${P(d)}.`)
            .passo(`O ${nome} de qualquer ângulo vai de −1 a 1. Por isso ${f(b)}·${nome}(…) vai de ${f(-amplitude)} a ${f(amplitude)}.`)
            .passo(`Amplitude = |b| = |${f(b)}| = <b>${f(amplitude)}</b> (a distância do meio do gráfico até o pico).`)
            .passo(`Período = 2π ÷ |c| = 2π ÷ ${P(Math.abs(c))} = <b>${FuncaoTrigonometrica.radianos(periodo)}</b> (de quanto em quanto o gráfico se repete).`)
            .passo(`Imagem: de a − |b| = ${f(a)} − ${f(amplitude)} = ${f(minimo)} até a + |b| = ${f(a)} + ${f(amplitude)} = ${f(maximo)} → <b>Im = [${f(minimo)}, ${f(maximo)}]</b>`);

        if (a !== 0) resultado.passo(`a = ${f(a)}: o gráfico ${a > 0 ? 'sobe' : 'desce'} ${f(Math.abs(a))} em relação ao de ${nome} x (a linha do meio é y = ${f(a)}).`);
        if (b < 0) resultado.passo('b negativo: o gráfico fica refletido (de cabeça para baixo) em relação à linha do meio.');
        if (d !== 0) {
            resultado.passo(`Deslocamento horizontal: c·x + d = 0 → x = −d ÷ c = ${FuncaoTrigonometrica.radianos(inicio)}. ` +
                `O gráfico anda ${inicio > 0 ? 'para a direita' : 'para a esquerda'} ${P(Math.abs(inicio))}.`);
        }

        // Os 5 pontos principais: c·x + d = 0, π/2, π, 3π/2 e 2π
        const pontos = FuncaoTrigonometrica.ANGULOS
            .map((k) => {
                const angulo = k * Math.PI;
                const x = (angulo - d) / c;
                const valor = a + b * Math.round(trig(angulo));
                return { k, x, valor };
            })
            .sort((p, q) => p.x - q.x);

        resultado.passo('Os 5 pontos de um período (c·x + d = 0, π/2, π, 3π/2 e 2π, isolando o x):');
        for (const ponto of pontos) {
            const tipo = ponto.valor === maximo ? 'máximo' : ponto.valor === minimo ? 'mínimo' : 'linha do meio';
            resultado.passo(`${argumento} = ${P(ponto.k * Math.PI)} → x = ${FuncaoTrigonometrica.radianos(ponto.x)} → y = <b>${f(ponto.valor)}</b> (${tipo})`);
        }

        const xMax = pontos.find((p) => p.valor === maximo).x;
        const xMin = pontos.find((p) => p.valor === minimo).x;
        resultado
            .passo(`Valor máximo y = ${f(maximo)} (em x = ${P(xMax)} + k·${P(periodo)}); valor mínimo y = ${f(minimo)} (em x = ${P(xMin)} + k·${P(periodo)}), k inteiro.`)
            .passo('Domínio: todos os números reais (D = ℝ). No gráfico, o eixo x está em radianos (π ≅ 3,14).');

        const x0 = pontos[0].x;
        return resultado
            .definirResposta(`Período = <mark>${P(periodo)}</mark> &nbsp; Amplitude = <mark>${f(amplitude)}</mark> &nbsp; Im = <mark>[${f(minimo)}, ${f(maximo)}]</mark>`)
            .comGrafico({
                intervaloX: [x0 - periodo / 4, x0 + 2 * periodo],
                funcoes: [y],
                pontos: pontos.map((p) => ({ x: p.x, y: p.valor, rotulo: p.valor === maximo ? 'máx' : p.valor === minimo ? 'mín' : '' })),
            });
    }
}
