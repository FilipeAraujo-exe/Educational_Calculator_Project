/**
 * Física 3 · Eletricidade e Magnetismo: capacitância.
 *   C = Q ÷ U      C = κ · ε₀ · A ÷ d      U(energia) = C · U² ÷ 2      u = ε₀ · E² ÷ 2      série e paralelo
 */
class Capacitores extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const eps = () => p('e0', 'ε₀', 'Permissividade do vácuo', 'C²/(N·m²)', '8,85 × 10^-12');
        super({
            id: 'capacitores',
            area: 'fisica',
            nivel: 3,
            nome: 'Capacitores (capacitância e energia)',
            descricao: 'Capacitância, capacitor de placas paralelas com dielétrico, capacitor cilíndrico e esférico, energia armazenada, densidade de energia e associação em série e em paralelo.',
            dica: 'Use farads (F): 1 μF = 1 × 10^-6 F; 1 nF = 1 × 10^-9 F; 1 pF = 1 × 10^-12 F.',
            tipos: [
                {
                    id: 'capacitancia',
                    nome: 'Capacitância: C = Q ÷ U',
                    formula: 'C = Q ÷ U',
                    variaveis: [p('C', 'C', 'Capacitância', 'F', ''), p('Q', 'Q', 'Carga', 'C', '6 × 10^-4'), p('U', 'U', 'Tensão', 'V', '12')],
                    isolar: {
                        C: ['{Q} ÷ {U}', (x) => x.Q / x.U],
                        Q: ['{C} · {U}', (x) => x.C * x.U],
                        U: ['{Q} ÷ {C}', (x) => x.Q / x.C],
                    },
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em microfarads: ${f(x.C * 1e6)} μF`);
                    },
                },
                {
                    id: 'placas',
                    nome: 'Placas paralelas: C = κ · ε₀ · A ÷ d',
                    formula: 'C = κ · ε₀ · A ÷ d',
                    variaveis: [p('C', 'C', 'Capacitância', 'F', ''), p('kappa', 'κ', 'Constante dielétrica (vácuo/ar = 1)', '', '1'), eps(), p('A', 'A', 'Área de cada placa', 'm²', '0,01'), p('d', 'd', 'Distância entre as placas', 'm', '0,001')],
                    isolar: {
                        C: ['{kappa} · {e0} · {A} ÷ {d}', (x) => (x.kappa * x.e0 * x.A) / x.d],
                        A: ['{C} · {d} ÷ ({kappa} · {e0})', (x) => (x.C * x.d) / (x.kappa * x.e0)],
                        d: ['{kappa} · {e0} · {A} ÷ {C}', (x) => (x.kappa * x.e0 * x.A) / x.C],
                        kappa: ['{C} · {d} ÷ ({e0} · {A})', (x) => (x.C * x.d) / (x.e0 * x.A)],
                    },
                    notas: ['Dielétrico: C = κ · C₀ (papel ≅ 3,5; vidro ≅ 5; água ≅ 80)'],
                },
                {
                    id: 'cilindrico',
                    nome: 'Cilíndrico: C = 2π · ε₀ · L ÷ ln(b ÷ a)',
                    formula: 'C = 2π · ε₀ · L ÷ ln(b ÷ a)',
                    variaveis: [p('C', 'C', 'Capacitância', 'F', ''), eps(), p('L', 'L', 'Comprimento', 'm', '1'), p('b', 'b', 'Raio externo', 'm', '0,005'), p('a', 'a', 'Raio interno', 'm', '0,001')],
                    isolar: {
                        C: ['2π · {e0} · {L} ÷ ln({b} ÷ {a})', (x) => (2 * Math.PI * x.e0 * x.L) / Math.log(x.b / x.a)],
                    },
                    validar(x) {
                        if (x.b <= x.a) throw new ErroEntrada('O raio externo b precisa ser maior que o interno a.');
                    },
                    notas: ['Exemplo: cabo coaxial'],
                },
                {
                    id: 'esferico',
                    nome: 'Esférico: C = 4π · ε₀ · a · b ÷ (b − a)',
                    formula: 'C = 4π · ε₀ · a · b ÷ (b − a)',
                    variaveis: [p('C', 'C', 'Capacitância', 'F', ''), eps(), p('a', 'a', 'Raio interno', 'm', '0,1'), p('b', 'b', 'Raio externo', 'm', '0,12')],
                    isolar: {
                        C: ['4π · {e0} · {a} · {b} ÷ ({b} − {a})', (x) => (4 * Math.PI * x.e0 * x.a * x.b) / (x.b - x.a)],
                    },
                    validar(x) {
                        if (x.b <= x.a) throw new ErroEntrada('O raio externo b precisa ser maior que o interno a.');
                    },
                    notas: ['Esfera isolada (b muito grande): C = 4π · ε₀ · R'],
                },
                {
                    id: 'energia',
                    nome: 'Energia armazenada: E = C · U² ÷ 2',
                    formula: 'E = C · U² ÷ 2 = Q · U ÷ 2 = Q² ÷ (2C)',
                    variaveis: [p('En', 'E', 'Energia armazenada', 'J', ''), p('C', 'C', 'Capacitância', 'F', '100 × 10^-6'), p('U', 'U', 'Tensão', 'V', '12')],
                    isolar: {
                        En: ['{C} · {U}² ÷ 2', (x) => (x.C * x.U ** 2) / 2],
                        U: ['√(2 · {En} ÷ {C})', (x) => Math.sqrt((2 * x.En) / x.C)],
                        C: ['2 · {En} ÷ {U}²', (x) => (2 * x.En) / x.U ** 2],
                    },
                    notas: ['É a energia do flash da câmera e do desfibrilador'],
                },
                {
                    id: 'densidade',
                    nome: 'Densidade de energia: u = ε₀ · E² ÷ 2',
                    formula: 'u = ε₀ · E² ÷ 2',
                    variaveis: [p('u', 'u', 'Energia por volume', 'J/m³', ''), eps(), p('E', 'E', 'Campo elétrico', 'V/m', '1 × 10^6')],
                    isolar: {
                        u: ['{e0} · {E}² ÷ 2', (x) => (x.e0 * x.E ** 2) / 2],
                        E: ['√(2 · {u} ÷ {e0})', (x) => Math.sqrt((2 * x.u) / x.e0)],
                    },
                },
                {
                    id: 'serie',
                    nome: 'Dois em série: C = C₁ · C₂ ÷ (C₁ + C₂)',
                    formula: '1 ÷ C = 1 ÷ C₁ + 1 ÷ C₂',
                    variaveis: [p('C', 'C(eq)', 'Capacitância equivalente', 'F', ''), p('C1', 'C₁', 'Capacitor 1', 'F', '6 × 10^-6'), p('C2', 'C₂', 'Capacitor 2', 'F', '3 × 10^-6')],
                    isolar: {
                        C: ['{C1} · {C2} ÷ ({C1} + {C2})', (x) => (x.C1 * x.C2) / (x.C1 + x.C2)],
                    },
                    notas: ['Em série, todos têm a mesma carga', 'É o contrário dos resistores: em série a capacitância diminui'],
                },
                {
                    id: 'paralelo',
                    nome: 'Em paralelo: C = C₁ + C₂ + C₃',
                    formula: 'C = C₁ + C₂ + C₃',
                    variaveis: [p('C', 'C(eq)', 'Capacitância equivalente', 'F', ''), p('C1', 'C₁', 'Capacitor 1', 'F', '6 × 10^-6'), p('C2', 'C₂', 'Capacitor 2', 'F', '3 × 10^-6'), v('C3', 'C₃', 'Capacitor 3 (0 se não houver)', 'F', '0')],
                    isolar: {
                        C: ['{C1} + {C2} + {C3}', (x) => x.C1 + x.C2 + x.C3],
                    },
                    notas: ['Em paralelo, todos têm a mesma tensão'],
                },
            ],
        });
    }
}
