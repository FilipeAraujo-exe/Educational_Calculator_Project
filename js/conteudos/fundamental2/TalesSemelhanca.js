/**
 * Teorema de Tales e semelhança de figuras (proporção entre segmentos).
 */
class TalesSemelhanca extends Conteudo {
    constructor() {
        super({
            id: 'tales',
            nivel: 2,
            nome: 'Teorema de Tales e semelhança',
            descricao: 'Retas paralelas cortadas por transversais formam segmentos proporcionais. Descubra o segmento x.',
            campos: [
                Campo.numero('a', 'Segmento a (transversal 1)', '4', { positivo: true }),
                Campo.numero('b', 'Segmento b (transversal 1)', '6', { positivo: true }),
                Campo.numero('c', 'Segmento c (transversal 2, corresponde ao a)', '6', { positivo: true }),
            ],
            dica: 'Em figuras semelhantes use: a e b = dois lados da figura 1; c = o lado da figura 2 que corresponde ao a.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const a = Leitor.numero(valores.a, 'Segmento a');
        const b = Leitor.numero(valores.b, 'Segmento b');
        const c = Leitor.numero(valores.c, 'Segmento c');
        if (a <= 0 || b <= 0 || c <= 0) throw new ErroEntrada('Os segmentos devem ser maiores que zero.');

        const x = (b * c) / a;
        const k = c / a;

        return new Resultado(`x = <mark>${f(x)}</mark>`)
            .passo(`Pelo Teorema de Tales, os segmentos são proporcionais: ${Formatador.fracaoBruta(a, b)} = <span class="fracao"><span>${f(c)}</span><span>x</span></span>`)
            .passo(`Multiplique cruzado: ${f(a)} · x = ${f(b)} · ${f(c)}`)
            .passo(`${f(a)} · x = ${f(b * c)}`)
            .passo(`x = ${f(b * c)} ÷ ${f(a)} = <b>${f(x)}</b>`)
            .passo(`Razão de semelhança: k = c ÷ a = ${f(c)} ÷ ${f(a)} = ${f(k)} (a figura 2 é ${k > 1 ? 'uma ampliação' : k < 1 ? 'uma redução' : 'igual (congruente)'}).`)
            .passo(`Em figuras semelhantes: os perímetros ficam multiplicados por k = ${f(k)}, as áreas por k² = ${f(k * k)} e os volumes por k³ = ${f(k ** 3)}.`)
            .comFigura(Desenhos.tales(f(a), f(b), f(c), f(x)));
    }
}
