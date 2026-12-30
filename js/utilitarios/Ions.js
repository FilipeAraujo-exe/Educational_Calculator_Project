/**
 * Íons mais comuns das provas: nome, carga, ácido de origem (nome e força) e constantes de ionização.
 * Usado pela nomenclatura inorgânica e pela hidrólise de sais.
 */
class Ions {
    /** Ânions: fórmula → [nome, carga, nome do ácido, ácido forte?, Ka do ácido conjugado (para hidrólise)]. */
    static ANIONS = {
        F: ['fluoreto', -1, 'ácido fluorídrico', false, 6.6e-4],
        Cl: ['cloreto', -1, 'ácido clorídrico', true],
        Br: ['brometo', -1, 'ácido bromídrico', true],
        I: ['iodeto', -1, 'ácido iodídrico', true],
        S: ['sulfeto', -2, 'ácido sulfídrico', false, 1.0e-13],
        CN: ['cianeto', -1, 'ácido cianídrico', false, 4.9e-10],
        NO3: ['nitrato', -1, 'ácido nítrico', true],
        NO2: ['nitrito', -1, 'ácido nitroso', false, 4.5e-4],
        SO4: ['sulfato', -2, 'ácido sulfúrico', true],
        SO3: ['sulfito', -2, 'ácido sulfuroso', false, 6.2e-8],
        HSO4: ['bissulfato (hidrogenossulfato)', -1, 'ácido sulfúrico', true],
        CO3: ['carbonato', -2, 'ácido carbônico', false, 4.7e-11],
        HCO3: ['bicarbonato (hidrogenocarbonato)', -1, 'ácido carbônico', false, 4.3e-7],
        PO4: ['fosfato', -3, 'ácido fosfórico', false, 4.2e-13],
        ClO: ['hipoclorito', -1, 'ácido hipocloroso', false, 3.0e-8],
        ClO2: ['clorito', -1, 'ácido cloroso', false, 1.1e-2],
        ClO3: ['clorato', -1, 'ácido clórico', true],
        ClO4: ['perclorato', -1, 'ácido perclórico', true],
        BrO3: ['bromato', -1, 'ácido brômico', true],
        IO3: ['iodato', -1, 'ácido iódico', true],
        MnO4: ['permanganato', -1, 'ácido permangânico', true],
        CrO4: ['cromato', -2, 'ácido crômico', true],
        Cr2O7: ['dicromato', -2, 'ácido dicrômico', true],
        SiO3: ['silicato', -2, 'ácido silícico', false, 1.6e-12],
        BO3: ['borato', -3, 'ácido bórico', false, 5.8e-10],
        C2O4: ['oxalato', -2, 'ácido oxálico', false, 1.5e-4],
        S2O3: ['tiossulfato', -2, 'ácido tiossulfúrico', true],
        CH3COO: ['acetato', -1, 'ácido acético (etanoico)', false, 1.8e-5],
        OH: ['hidróxido', -1, null, false],
    };

    /** Metais com mais de um Nox: o nome leva o número romano. */
    static VARIOS_NOX = new Set(['Fe', 'Cu', 'Pb', 'Sn', 'Au', 'Hg', 'Co', 'Ni', 'Mn', 'Cr', 'Pt', 'Ti', 'V']);

    static ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

    /** Cátion de base forte: grupos 1 e 2, menos Be e Mg. */
    static baseForte(simbolo) {
        return ['Li', 'Na', 'K', 'Rb', 'Cs', 'Ca', 'Sr', 'Ba'].includes(simbolo);
    }

    /** Kb da base de origem de cátions fracos comuns. */
    static KB = { NH4: 1.8e-5 };

    /** Nome do cátion: "sódio", "ferro (III)", "amônio". */
    static nomeCation(simbolo, carga) {
        if (simbolo === 'NH4') return 'amônio';
        if (simbolo === 'H') return 'hidrogênio';
        const nome = TabelaPeriodica.buscar(simbolo).nome.toLowerCase();
        return Ions.VARIOS_NOX.has(simbolo) ? `${nome} (${Ions.ROMANOS[carga] || carga})` : nome;
    }

    /**
     * Separa um composto iônico em cátion e ânion: "Al2(SO4)3" → { cation: 'Al', nc: 2, anion: 'SO4', na: 3 }.
     * Aceita NH4, (NH4)2, acetatos (CH3COONa, (CH3COO)2Ca) e ânions de um elemento com índice (FeCl3).
     */
    static separar(formula) {
        let f = String(formula).replace(/\s+/g, '').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
        // Acetato escrito na frente: CH3COONa → NaCH3COO; (CH3COO)2Ca → Ca(CH3COO)2
        let achado = f.match(/^\(CH3COO\)(\d+)(.+)$/) || f.match(/^CH3COO(.+)$/);
        if (achado) f = achado.length === 3 ? `${achado[2]}(CH3COO)${achado[1]}` : `${achado[1]}CH3COO`;

        achado = f.match(/^(\(NH4\)(\d+)|NH4|[A-Z][a-z]?)(\d*)(.+)$/);
        if (!achado) return null;
        let [, cation, ncParen, nc, resto] = achado;
        let n1 = 1;
        if (ncParen) {
            cation = 'NH4';
            n1 = Number(ncParen);
        } else if (nc) n1 = Number(nc);
        let anion = null;
        let n2 = 1;
        const paren = resto.match(/^\((.+)\)(\d+)$/);
        if (paren && paren[1] in Ions.ANIONS) [anion, n2] = [paren[1], Number(paren[2])];
        else if (resto in Ions.ANIONS) anion = resto;
        else {
            const simples = resto.match(/^([A-Z][a-z]?)(\d+)$/);
            if (simples && simples[1] in Ions.ANIONS) [anion, n2] = [simples[1], Number(simples[2])];
        }
        if (!anion) return null;
        return { cation, nc: n1, anion, na: n2 };
    }
}
