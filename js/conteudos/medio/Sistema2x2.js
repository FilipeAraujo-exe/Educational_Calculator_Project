/**
 * Sistema linear 2×2 pela regra de Cramer, com gráfico das duas retas.
 */
class Sistema2x2 extends Conteudo {
    constructor() {
        super({
            id: 'sistema',
            nivel: 3,
            nome: 'Sistema de equações 2×2',
            descricao: 'Resolva a₁x + b₁y = c₁ e a₂x + b₂y = c₂ pela regra de Cramer.',
            campos: [
                Campo.numero('a1', 'a₁', '2'),
                Campo.numero('b1', 'b₁', '1'),
                Campo.numero('c1', 'c₁', '7'),
                Campo.numero('a2', 'a₂', '1'),
                Campo.numero('b2', 'b₂', '-1'),
                Campo.numero('c2', 'c₂', '2'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const poly = Formatador.polinomio;
        const [a1, b1, c1, a2, b2, c2] = this.campos.map((campo) => Leitor.numero(valores[campo.id], campo.rotulo));

        const D = a1 * b2 - a2 * b1;
        const Dx = c1 * b2 - c2 * b1;
        const Dy = a1 * c2 - a2 * c1;

        const resultado = new Resultado()
            .passo(`Sistema:<br>${poly([[a1, 'x'], [b1, 'y']])} = ${f(c1)}<br>${poly([[a2, 'x'], [b2, 'y']])} = ${f(c2)}`)
            .passo(`D = a₁·b₂ − a₂·b₁ = ${p(a1)}·${p(b2)} − ${p(a2)}·${p(b1)} = <b>${f(D)}</b>`)
            .passo(`Dx = c₁·b₂ − c₂·b₁ = ${p(c1)}·${p(b2)} − ${p(c2)}·${p(b1)} = ${f(Dx)}`)
            .passo(`Dy = a₁·c₂ − a₂·c₁ = ${p(a1)}·${p(c2)} − ${p(a2)}·${p(c1)} = ${f(Dy)}`);

        let pontos = [];
        let centro = 0;

        if (D === 0) {
            if (Dx === 0 && Dy === 0) {
                resultado
                    .passo('D = Dx = Dy = 0: as retas são iguais. Sistema possível e indeterminado (infinitas soluções).')
                    .definirResposta('<mark>Infinitas soluções</mark> (SPI)');
            } else {
                resultado
                    .passo('D = 0 e Dx ou Dy ≠ 0: as retas são paralelas. Sistema impossível.')
                    .definirResposta('<mark>Sem solução</mark> (SI)');
            }
        } else {
            const x = Dx / D;
            const y = Dy / D;
            const textoX = Matematica.saoInteiros(Dx, D) ? Formatador.fracao(Dx, D) : f(x);
            const textoY = Matematica.saoInteiros(Dy, D) ? Formatador.fracao(Dy, D) : f(y);
            resultado
                .passo(`x = Dx ÷ D = ${f(Dx)} ÷ ${p(D)} = <b>${textoX}</b>`)
                .passo(`y = Dy ÷ D = ${f(Dy)} ÷ ${p(D)} = <b>${textoY}</b>`)
                .passo(`Verificação: ${f(a1 * x + b1 * y)} = ${f(c1)} ✓ e ${f(a2 * x + b2 * y)} = ${f(c2)} ✓`)
                .definirResposta(`x = <mark>${textoX}</mark> &nbsp; y = <mark>${textoY}</mark>`);
            pontos = [{ x, y, rotulo: `(${f(x)}; ${f(y)})` }];
            centro = x;
        }

        // Gráfico só se as duas equações forem retas de verdade.
        if ((a1 || b1) && (a2 || b2)) {
            const retas = [this.reta(a1, b1, c1), this.reta(a2, b2, c2)];
            resultado.comGrafico({
                intervaloX: [centro - 6, centro + 6],
                funcoes: retas.filter((r) => r.funcao).map((r) => r.funcao),
                verticais: retas.filter((r) => r.vertical !== undefined).map((r) => r.vertical),
                pontos,
            });
        }
        return resultado;
    }

    /** Transforma ax + by = c em função y(x), ou em reta vertical quando b = 0. */
    reta(a, b, c) {
        if (b !== 0) {
            return { funcao: (x) => (c - a * x) / b };
        }
        return { vertical: c / a };
    }
}
