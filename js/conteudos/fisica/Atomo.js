/**
 * Física 5 · Física Moderna: o átomo (modelo de Bohr e números quânticos).
 *   Eₙ = −13,6 eV · Z² ÷ n²      rₙ = n² · a₀ ÷ Z      ΔE = 13,6 · (1 ÷ n₁² − 1 ÷ n₂²)      λ = h · c ÷ ΔE      2n² elétrons por camada
 */
class Atomo extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const faixa = (l) => (l < 380e-9 ? 'ultravioleta' : l <= 750e-9 ? 'luz visível' : 'infravermelho');
        const inteiros = (...ids) => (x) => {
            for (const id of ids) if (!Number.isInteger(x[id])) throw new ErroEntrada('Os níveis n precisam ser números inteiros (1, 2, 3...).');
        };
        super({
            id: 'atomo',
            area: 'fisica',
            nivel: 3,
            nome: 'Átomo de Bohr e espectros',
            descricao: 'Energia e raio das órbitas no modelo de Bohr, fóton emitido ou absorvido num salto entre níveis (linhas do espectro) e número de estados por camada.',
            dica: 'Hidrogênio: Z = 1. Íons com um elétron só (He⁺: Z = 2). Níveis: n = 1 (fundamental), 2, 3...',
            tipos: [
                {
                    id: 'energia',
                    nome: 'Energia do nível: Eₙ = −13,6 eV · Z² ÷ n²',
                    formula: 'Eₙ = −13,6 eV · Z² ÷ n²',
                    variaveis: [CalculadoraDeFormulas.variavel('E', 'Eₙ', 'Energia do nível', 'eV', ''), p('Z', 'Z', 'Número atômico', '', '1'), p('n', 'n', 'Nível', '', '2')],
                    isolar: {
                        E: ['−13,6 · {Z}² ÷ {n}²', (x) => (-13.6 * x.Z ** 2) / x.n ** 2],
                    },
                    validar: inteiros('n'),
                    notas: ['Energia negativa: o elétron está preso', 'Energia de ionização do hidrogênio: 13,6 eV'],
                },
                {
                    id: 'raio',
                    nome: 'Raio da órbita: rₙ = n² · a₀ ÷ Z',
                    formula: 'rₙ = n² · a₀ ÷ Z, com a₀ = 0,529 × 10⁻¹⁰ m',
                    variaveis: [p('r', 'rₙ', 'Raio da órbita', 'm', ''), p('n', 'n', 'Nível', '', '2'), p('Z', 'Z', 'Número atômico', '', '1')],
                    isolar: {
                        r: ['{n}² · 0,529 × 10<sup>−10</sup> ÷ {Z}', (x) => (x.n ** 2 * 0.529e-10) / x.Z],
                    },
                    validar: inteiros('n'),
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em angstrons: ${f(x.r * 1e10)} Å (1 Å = 10⁻¹⁰ m)`);
                    },
                },
                {
                    id: 'transicao',
                    nome: 'Salto entre níveis: ΔE = 13,6 · Z² · (1 ÷ n₁² − 1 ÷ n₂²)',
                    formula: 'ΔE = 13,6 eV · Z² · (1 ÷ n₁² − 1 ÷ n₂²); λ = h · c ÷ ΔE',
                    variaveis: [p('dE', 'ΔE', 'Energia do fóton', 'eV', ''), p('Z', 'Z', 'Número atômico', '', '1'), p('n1', 'n₁', 'Nível de baixo', '', '2'), p('n2', 'n₂', 'Nível de cima', '', '3')],
                    isolar: {
                        dE: ['13,6 · {Z}² · (1 ÷ {n1}² − 1 ÷ {n2}²)', (x) => 13.6 * x.Z ** 2 * (1 / x.n1 ** 2 - 1 / x.n2 ** 2)],
                    },
                    validar(x) {
                        inteiros('n1', 'n2')(x);
                        if (x.n2 <= x.n1) throw new ErroEntrada('O nível de cima (n₂) precisa ser maior que o de baixo (n₁).');
                    },
                    notas: ['Descendo de nível, o átomo emite o fóton; subindo, absorve', 'Séries do hidrogênio: Lyman (n₁ = 1, ultravioleta), Balmer (n₁ = 2, visível), Paschen (n₁ = 3, infravermelho)', 'Laser: muitos átomos no nível de cima (inversão de população) emitem fótons iguais'],
                    extras({ x, resultado, f }) {
                        const l = 1240e-9 / x.dE;
                        resultado.passo(`Comprimento de onda: λ = h · c ÷ ΔE ≅ 1.240 ÷ ${f(x.dE)} = ${f(l * 1e9)} nm → <b>${faixa(l)}</b>`);
                    },
                },
                {
                    id: 'camada',
                    nome: 'Estados por camada: 2 · n²',
                    formula: 'número máximo de elétrons na camada n = 2 · n²',
                    variaveis: [p('N', 'N', 'Elétrons que cabem na camada', '', ''), p('n', 'n', 'Camada (número quântico principal)', '', '3')],
                    isolar: {
                        N: ['2 · {n}²', (x) => 2 * x.n ** 2],
                    },
                    validar: inteiros('n'),
                    notas: ['Números quânticos: n (camada), ℓ = 0 a n − 1 (subcamada s, p, d, f), mℓ = −ℓ a +ℓ, mₛ = ±½ (spin)', 'Princípio de exclusão de Pauli: dois elétrons não têm os quatro números iguais'],
                    extras({ x, resultado }) {
                        const sub = 'spdfghik';
                        const partes = [];
                        for (let l = 0; l < x.n; l++) partes.push(`${x.n}${sub[l] || 'ℓ' + l}: ${2 * (2 * l + 1)}`);
                        resultado.passo(`Subcamadas: ${partes.join('; ')}`, null);
                    },
                },
            ],
        });
    }
}
