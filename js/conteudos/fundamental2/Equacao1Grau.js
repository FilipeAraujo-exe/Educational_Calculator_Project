/**
 * Equação do 1º grau no formato ax + b = cx + d.
 */
class Equacao1Grau extends Conteudo {
    constructor() {
        super({
            id: 'equacao-1-grau',
            nivel: 2,
            nome: 'Equação do 1º grau',
            descricao: 'Resolva equações no formato ax + b = cx + d.',
            campos: [
                Campo.numero('a', 'a (x do lado esquerdo)', '3'),
                Campo.numero('b', 'b (número do lado esquerdo)', '5'),
                Campo.numero('c', 'c (x do lado direito)', '1'),
                Campo.numero('d', 'd (número do lado direito)', '17'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const poly = Formatador.polinomio;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const c = Leitor.numero(valores.c, 'c');
        const d = Leitor.numero(valores.d, 'd');

        const coeficiente = a - c;
        const independente = d - b;

        const resultado = new Resultado()
            .passo(`Equação: ${poly([[a, 'x'], [b, '']])} = ${poly([[c, 'x'], [d, '']])}`)
            .passo(`Leve os termos com x para a esquerda e os números para a direita, trocando o sinal de quem muda de lado: ${poly([[a, 'x'], [-c, 'x']])} = ${poly([[d, ''], [-b, '']])}`)
            .passo(`Junte os termos semelhantes: ${poly([[coeficiente, 'x']])} = ${f(independente)}`);

        // Casos especiais: 0x = algo
        if (coeficiente === 0) {
            if (independente === 0) {
                return resultado
                    .passo('0 = 0 é sempre verdade: qualquer número é solução.')
                    .definirResposta('<mark>Infinitas soluções</mark>');
            }
            return resultado
                .passo(`0 = ${f(independente)} é impossível.`)
                .definirResposta('<mark>Sem solução</mark> (equação impossível)');
        }

        const x = independente / coeficiente;
        const exato = Matematica.saoInteiros(coeficiente, independente);
        const textoX = exato ? Formatador.fracao(independente, coeficiente) : f(x);
        const aproximacao = exato && independente % coeficiente ? ' ' + Formatador.igualOuAprox(x) : '';

        return resultado
            .passo(`Divida os dois lados por ${p(coeficiente)}: x = ${f(independente)} ÷ ${p(coeficiente)} = <b>${textoX}</b>${aproximacao}`)
            .passo(`Verificação: lado esquerdo = ${f(a * x + b)}, lado direito = ${f(c * x + d)} ✓`)
            .definirResposta(`x = <mark>${textoX}</mark>`);
    }
}
