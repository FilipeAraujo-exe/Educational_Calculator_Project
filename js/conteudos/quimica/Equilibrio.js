/**
 * Química: equilíbrio químico e iônico.
 *   Kc = [C]^c · [D]^d ÷ ([A]^a · [B]^b)      Kp = Kc · (R · T)^Δn      Ka = α² · M ÷ (1 − α)
 *   [H⁺] = √(Ka · M)      pH = pKa + log([sal] ÷ [ácido])      Kps = xˣ · yʸ · s^(x+y)
 */
class Equilibrio extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'equilibrio',
            area: 'quimica',
            nivel: 2,
            nome: 'Equilíbrio químico e iônico',
            descricao: 'Constante de equilíbrio Kc e Kp, lei de Ostwald (grau de ionização), pH de ácido fraco, solução-tampão (Henderson-Hasselbalch) e produto de solubilidade (Kps).',
            dica: 'Concentrações em mol/L, no equilíbrio. Sólidos e líquidos puros não entram em Kc. Para uma substância só de cada lado, deixe a outra com coeficiente 0.',
            tipos: [
                {
                    id: 'kc',
                    nome: 'Kc = [C]^c · [D]^d ÷ ([A]^a · [B]^b)',
                    formula: 'a A + b B ⇌ c C + d D: K<sub>c</sub> = [C]<sup>c</sup> · [D]<sup>d</sup> ÷ ([A]<sup>a</sup> · [B]<sup>b</sup>)',
                    variaveis: [
                        p('K', 'Kc', 'Constante de equilíbrio', '', ''),
                        p('A', '[A]', 'Concentração de A', 'mol/L', '0,5'), v('a', 'a', 'Coeficiente de A', '', '1'),
                        p('B', '[B]', 'Concentração de B', 'mol/L', '1,5'), v('b', 'b', 'Coeficiente de B', '', '3'),
                        p('C', '[C]', 'Concentração de C', 'mol/L', '0,2'), v('c', 'c', 'Coeficiente de C', '', '2'),
                        p('D', '[D]', 'Concentração de D', 'mol/L', '1'), v('d', 'd', 'Coeficiente de D (0 se não houver)', '', '0'),
                    ],
                    isolar: {
                        K: ['{C}<sup>{c}</sup> · {D}<sup>{d}</sup> ÷ ({A}<sup>{a}</sup> · {B}<sup>{b}</sup>)', (x) => (x.C ** x.c * x.D ** x.d) / (x.A ** x.a * x.B ** x.b)],
                        C: ['({K} · {A}<sup>{a}</sup> · {B}<sup>{b}</sup> ÷ {D}<sup>{d}</sup>)<sup>1/{c}</sup>', (x) => ((x.K * x.A ** x.a * x.B ** x.b) / x.D ** x.d) ** (1 / x.c)],
                    },
                    notas: ['Exemplo: N₂ + 3 H₂ ⇌ 2 NH₃', 'K grande: o equilíbrio favorece os produtos', 'Le Chatelier: o equilíbrio se desloca para diminuir a perturbação'],
                },
                {
                    id: 'kp',
                    nome: 'Kp = Kc · (R · T)^Δn',
                    formula: 'K<sub>p</sub> = K<sub>c</sub> · (R · T)<sup>Δn</sup>',
                    variaveis: [p('Kp', 'Kp', 'Constante em pressões', '', ''), p('Kc', 'Kc', 'Constante em concentrações', '', '0,5'), p('R', 'R', 'Constante dos gases', 'atm·L/(mol·K)', '0,082'), p('T', 'T', 'Temperatura', 'K', '500'), v('dn', 'Δn', 'Mols de gás dos produtos − dos reagentes', '', '−2')],
                    isolar: {
                        Kp: ['{Kc} · ({R} · {T})<sup>{dn}</sup>', (x) => x.Kc * (x.R * x.T) ** x.dn],
                        Kc: ['{Kp} ÷ ({R} · {T})<sup>{dn}</sup>', (x) => x.Kp / (x.R * x.T) ** x.dn],
                    },
                    notas: ['Δn conta só os gases', 'Δn = 0: Kp = Kc'],
                },
                {
                    id: 'ostwald',
                    nome: 'Lei de Ostwald: Ka = α² · M ÷ (1 − α)',
                    formula: 'K<sub>a</sub> = α² · M ÷ (1 − α) ≅ α² · M (ácido fraco)',
                    variaveis: [p('Ka', 'Ka', 'Constante de ionização', '', ''), p('al', 'α', 'Grau de ionização (0 a 1)', '', '0,01'), p('M', 'M', 'Concentração', 'mol/L', '0,1')],
                    isolar: {
                        Ka: ['{al}² · {M} ÷ (1 − {al})', (x) => (x.al ** 2 * x.M) / (1 - x.al)],
                        al: ['(−{Ka} + √({Ka}² + 4 · {Ka} · {M})) ÷ (2 · {M})', (x) => (-x.Ka + Math.sqrt(x.Ka ** 2 + 4 * x.Ka * x.M)) / (2 * x.M)],
                    },
                    validar(x, incognita) {
                        if (incognita !== 'al' && x.al >= 1) throw new ErroEntrada('O grau de ionização α precisa ser menor que 1.');
                    },
                    notas: ['Diluindo, α aumenta (Ka não muda)', 'pKa = −log Ka'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`[H⁺] = α · M = ${CalculadoraDeFormulas.numero(x.al * x.M)} mol/L → pH = ${f(-Math.log10(x.al * x.M))}`);
                    },
                },
                {
                    id: 'acido-fraco',
                    nome: 'pH de ácido fraco: [H⁺] = √(Ka · M)',
                    formula: '[H⁺] ≅ √(K<sub>a</sub> · M); pH = −log[H⁺]',
                    variaveis: [p('pH', 'pH', 'pH', '', ''), p('Ka', 'Ka', 'Constante de ionização', '', '1,8 × 10^-5'), p('M', 'M', 'Concentração do ácido', 'mol/L', '0,1')],
                    isolar: {
                        pH: ['−log √({Ka} · {M})', (x) => -Math.log10(Math.sqrt(x.Ka * x.M))],
                        Ka: ['(10<sup>−{pH}</sup>)² ÷ {M}', (x) => 10 ** (-2 * x.pH) / x.M],
                    },
                    notas: ['Exemplo: ácido acético (vinagre), Ka = 1,8 × 10⁻⁵', 'Base fraca: troque Ka por Kb e ache o pOH'],
                    extras({ x, resultado }) {
                        resultado.passo(`[H⁺] ≅ ${CalculadoraDeFormulas.numero(10 ** -x.pH)} mol/L; grau de ionização α = [H⁺] ÷ M ≅ ${Formatador.porcento(10 ** -x.pH / x.M)}`);
                    },
                },
                {
                    id: 'tampao',
                    nome: 'Tampão: pH = pKa + log([sal] ÷ [ácido])',
                    formula: 'pH = pK<sub>a</sub> + log([sal] ÷ [ácido])',
                    variaveis: [v('pH', 'pH', 'pH do tampão', '', ''), p('pKa', 'pKa', 'pKa do ácido', '', '4,74'), p('sal', '[sal]', 'Concentração do sal (base conjugada)', 'mol/L', '0,2'), p('ac', '[ácido]', 'Concentração do ácido', 'mol/L', '0,1')],
                    isolar: {
                        pH: ['{pKa} + log({sal} ÷ {ac})', (x) => x.pKa + Math.log10(x.sal / x.ac)],
                        sal: ['{ac} · 10<sup>{pH} − {pKa}</sup>', (x) => x.ac * 10 ** (x.pH - x.pKa)],
                    },
                    notas: ['Tampão resiste a mudanças de pH (o sangue tem pH ≅ 7,4)', 'Tampão básico: pOH = pKb + log([sal] ÷ [base])'],
                },
                {
                    id: 'kps',
                    nome: 'Solubilidade: Kps = xˣ · yʸ · s^(x+y)',
                    formula: 'AₓBᵧ ⇌ x A + y B: K<sub>ps</sub> = xˣ · yʸ · s<sup>x+y</sup>',
                    variaveis: [p('s', 's', 'Solubilidade', 'mol/L', ''), p('Kps', 'Kps', 'Produto de solubilidade', '', '1,8 × 10^-10'), p('x', 'x', 'Índice do cátion', '', '1'), p('y', 'y', 'Índice do ânion', '', '1')],
                    isolar: {
                        s: ['({Kps} ÷ ({x}<sup>{x}</sup> · {y}<sup>{y}</sup>))<sup>1 ÷ ({x} + {y})</sup>', (x) => (x.Kps / (x.x ** x.x * x.y ** x.y)) ** (1 / (x.x + x.y))],
                        Kps: ['{x}<sup>{x}</sup> · {y}<sup>{y}</sup> · {s}<sup>{x} + {y}</sup>', (x) => x.x ** x.x * x.y ** x.y * x.s ** (x.x + x.y)],
                    },
                    notas: ['Exemplo: AgCl (Kps = 1,8 × 10⁻¹⁰)', 'Produto iônico > Kps: forma precipitado'],
                },
            ],
        });
    }
}
