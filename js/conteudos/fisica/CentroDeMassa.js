/**
 * Física 1 · Mecânica: centro de massa de um sistema de partículas.
 *   x꜀ₘ = Σ m · x ÷ Σ m      y꜀ₘ = Σ m · y ÷ Σ m
 */
class CentroDeMassa extends Conteudo {
    constructor() {
        super({
            id: 'centro-de-massa',
            area: 'fisica',
            nivel: 1,
            nome: 'Centro de massa',
            descricao: 'Centro de massa de um sistema de partículas no plano: média das posições pesada pelas massas.',
            dica: 'Escreva cada partícula como “massa x y”, separadas por ponto e vírgula. Ex.: 2 0 0; 3 4 0; 5 2 3.',
            campos: [Campo.texto('lista', 'Partículas: massa x y (separe por ;)', '2 0 0; 3 4 0; 5 2 3', { largo: true })],
        });
    }

    formulas() {
        return ['x꜀ₘ = (m₁ · x₁ + m₂ · x₂ + …) ÷ (m₁ + m₂ + …)', 'y꜀ₘ = (m₁ · y₁ + m₂ · y₂ + …) ÷ (m₁ + m₂ + …)', 'Velocidade do centro de massa: v꜀ₘ = Σ m · v ÷ M', 'F<sub>res</sub> = M · a꜀ₘ'];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const particulas = String(valores.lista || '')
            .split(/[;\n]+/)
            .map((parte) => parte.trim())
            .filter(Boolean)
            .map((parte) => {
                const numeros = parte.split(/\s+/).map((n) => Leitor.numero(n, 'Partículas'));
                if (numeros.length < 2 || numeros.length > 3) throw new ErroEntrada('Escreva cada partícula como “massa x y” (ou “massa x”), por exemplo: 2 0 0');
                if (numeros[0] <= 0) throw new ErroEntrada('As massas precisam ser maiores que zero.');
                return [numeros[0], numeros[1], numeros[2] ?? 0];
            });
        if (!particulas.length) throw new ErroEntrada('Digite pelo menos uma partícula, por exemplo: 2 0 0');
        if (particulas.length > 12) throw new ErroEntrada('Use no máximo 12 partículas.');

        const M = particulas.reduce((s, [m]) => s + m, 0);
        const somaX = particulas.reduce((s, [m, x]) => s + m * x, 0);
        const somaY = particulas.reduce((s, [m, , y]) => s + m * y, 0);
        const xcm = somaX / M;
        const ycm = somaY / M;
        return new Resultado()
            .passo(`Massa total: M = ${particulas.map(([m]) => f(m)).join(' + ')} = ${f(M)}`)
            .passo(`x꜀ₘ = (${particulas.map(([m, x]) => `${f(m)} · ${p(x)}`).join(' + ')}) ÷ ${f(M)} = ${f(somaX)} ÷ ${f(M)} ${Formatador.igualOuAprox(xcm)}`)
            .passo(`y꜀ₘ = (${particulas.map(([m, , y]) => `${f(m)} · ${p(y)}`).join(' + ')}) ÷ ${f(M)} = ${f(somaY)} ÷ ${f(M)} ${Formatador.igualOuAprox(ycm)}`)
            .passo('O centro de massa fica mais perto das partículas mais pesadas.', null)
            .definirResposta(`CM = <mark>(${f(xcm)}; ${f(ycm)})</mark>`);
    }
}
