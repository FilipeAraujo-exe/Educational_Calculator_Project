/**
 * Física 4 · Óptica e Ondas: ondas eletromagnéticas.
 *   c = 1 ÷ √(μ₀ · ε₀)      E = c · B      c = λ · f      I = Eₘ² ÷ (2 · μ₀ · c)      p = I ÷ c (absorve) ou 2I ÷ c (reflete)
 */
class OndasEletromagneticas extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const mi0 = 4 * Math.PI * 1e-7;
        const MI = '4π × 10<sup>−7</sup>';
        const c = () => p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8');
        const faixa = (l) => (l < 1e-11 ? 'raios gama' : l < 1e-8 ? 'raios X' : l < 380e-9 ? 'ultravioleta' : l <= 750e-9 ? 'luz visível' : l < 1e-3 ? 'infravermelho' : l < 1 ? 'micro-ondas' : 'ondas de rádio');
        super({
            id: 'ondas-eletromagneticas',
            area: 'fisica',
            nivel: 2,
            nome: 'Ondas eletromagnéticas (luz, rádio, raios X)',
            descricao: 'Velocidade da luz a partir de μ₀ e ε₀, relação E = c · B, comprimento de onda e frequência no espectro eletromagnético, intensidade e pressão de radiação.',
            dica: 'c = 3 × 10^8 m/s no vácuo. Luz visível: de 380 nm (violeta) a 750 nm (vermelho); 1 nm = 1 × 10^-9 m.',
            tipos: [
                {
                    id: 'espectro',
                    nome: 'Espectro: c = λ · f',
                    formula: 'c = λ · f',
                    variaveis: [p('l', 'λ', 'Comprimento de onda', 'm', ''), c(), p('f', 'f', 'Frequência', 'Hz', '1 × 10^8')],
                    isolar: {
                        l: ['{c} ÷ {f}', (x) => x.c / x.f],
                        f: ['{c} ÷ {l}', (x) => x.c / x.l],
                    },
                    notas: ['Do maior para o menor λ: rádio, micro-ondas, infravermelho, visível, ultravioleta, raios X, gama', 'Exemplo: rádio FM de 100 MHz'],
                    extras({ x, resultado }) {
                        resultado.passo(`Faixa do espectro: <b>${faixa(x.l)}</b>`, null);
                    },
                },
                {
                    id: 'velocidade',
                    nome: 'Velocidade da luz: c = 1 ÷ √(μ₀ · ε₀)',
                    formula: `c = 1 ÷ √(μ₀ · ε₀), com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('c', 'c', 'Velocidade da onda', 'm/s', ''), p('e0', 'ε₀', 'Permissividade do vácuo', 'C²/(N·m²)', '8,85 × 10^-12')],
                    isolar: {
                        c: [`1 ÷ √(${MI} · {e0})`, (x) => 1 / Math.sqrt(mi0 * x.e0)],
                    },
                    notas: ['Maxwell descobriu assim que a luz é uma onda eletromagnética'],
                },
                {
                    id: 'campos',
                    nome: 'Campos da onda: E = c · B',
                    formula: 'E = c · B',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'V/m', ''), c(), p('B', 'B', 'Campo magnético', 'T', '1 × 10^-6')],
                    isolar: {
                        E: ['{c} · {B}', (x) => x.c * x.B],
                        B: ['{E} ÷ {c}', (x) => x.E / x.c],
                    },
                    notas: ['E e B são perpendiculares entre si e à direção da onda', 'Vetor de Poynting: S = E · B ÷ μ₀ (aponta para onde a onda vai)'],
                },
                {
                    id: 'intensidade',
                    nome: 'Intensidade: I = Eₘ² ÷ (2 · μ₀ · c)',
                    formula: `I = Eₘ² ÷ (2 · μ₀ · c), com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('I', 'I', 'Intensidade', 'W/m²', ''), p('Em', 'Eₘ', 'Amplitude do campo elétrico', 'V/m', '1000'), c()],
                    isolar: {
                        I: [`{Em}² ÷ (2 · ${MI} · {c})`, (x) => x.Em ** 2 / (2 * mi0 * x.c)],
                        Em: [`√(2 · ${MI} · {c} · {I})`, (x) => Math.sqrt(2 * mi0 * x.c * x.I)],
                    },
                    notas: ['Igual a ε₀ · c · Eₘ² ÷ 2', 'Fonte pontual: I = P ÷ (4π · r²)', 'Luz do Sol na Terra ≅ 1.360 W/m²'],
                },
                {
                    id: 'pressao',
                    nome: 'Pressão de radiação: p = I ÷ c (absorve) ou 2I ÷ c (reflete)',
                    formula: 'p = I ÷ c (absorção total); p = 2 · I ÷ c (reflexão total)',
                    variaveis: [p('pr', 'p', 'Pressão (absorção total)', 'Pa', ''), p('I', 'I', 'Intensidade', 'W/m²', '1360'), c()],
                    isolar: {
                        pr: ['{I} ÷ {c}', (x) => x.I / x.c],
                        I: ['{pr} · {c}', (x) => x.pr * x.c],
                    },
                    notas: ['Velas solares usam essa pressão para mover naves'],
                    extras({ x, resultado }) {
                        resultado.passo(`Se a superfície refletir tudo: p = 2 · I ÷ c = ${CalculadoraDeFormulas.numero((2 * x.I) / x.c)} Pa`);
                    },
                },
            ],
        });
    }
}
