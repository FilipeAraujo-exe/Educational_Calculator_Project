/**
 * Lê enunciados de Química que não são "fórmula com números e unidades":
 * massa molar e número de mols de uma substância, Nox e balanceamento.
 *
 *   "Calcule a massa molar do H2SO4"            → Massa molar
 *   "Quantos mols há em 36 g de água?"          → Massa molar (com a massa da amostra)
 *   "Qual o Nox do enxofre no H2SO4?"           → Nox
 *   "Balanceie a equação H2 + O2 → H2O"         → Balanceamento
 *
 * interpretar(texto) devolve { id, valores, tipo, lido } ou null.
 */
class InterpretadorQuimica {
        /** Nomes comuns de substâncias nas questões (comparados sem acento). */
    static NOMES = [
        [/\bagua\b/, 'H2O'],
        [/\bgas carbonico\b|\bdioxido de carbono\b/, 'CO2'],
        [/\bglicose\b/, 'C6H12O6'],
        [/\bsacarose\b/, 'C12H22O11'],
        [/\bcloreto de sodio\b|\bsal de cozinha\b/, 'NaCl'],
        [/\bamonia\b/, 'NH3'],
        [/\bmetano\b/, 'CH4'],
        [/\betanol\b|\balcool etilico\b/, 'C2H6O'],
        [/\bacido sulfurico\b/, 'H2SO4'],
        [/\bacido cloridrico\b/, 'HCl'],
        [/\bhidroxido de sodio\b|\bsoda caustica\b/, 'NaOH'],
        [/\bcarbonato de calcio\b/, 'CaCO3'],
        [/\bgas oxigenio\b/, 'O2'],
        [/\bgas hidrogenio\b/, 'H2'],
    ];

    static DETECTORES = ['balanceamento', 'nox', 'massaMolar'];

    static interpretar(texto) {
        const limpo = InterpretadorQuimica.limpar(texto);
        for (const nome of InterpretadorQuimica.DETECTORES) {
            const achado = InterpretadorQuimica[nome](limpo);
            if (achado) return achado;
        }
        return null;
    }

    /** Junta as linhas e arruma enganos da foto em fórmulas ("H2S 04" → "H2SO4"). */
    static limpar(texto) {
        return String(texto || '')
            .replace(/\s*\r?\n\s*/g, ' ')
            .replace(/([A-Z][a-z]?\d*)\s+0(\d)/g, '$1O$2')
            .replace(/\b([A-Z][a-z]?)([2-9])0(?![\d.,]|[A-Za-z])/g, '$1$2O') // "H20" → "H2O"
            .replace(/\s+/g, ' ')
            .trim();
    }

    /** Primeira fórmula química válida do texto (com número ou com dois elementos), ou null. */
    static formula(texto) {
        const candidatas = texto.match(/(?<![A-Za-zÀ-ÿ])(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+(?:[·.](?:\d*)H2O)?(?![a-zà-ÿ])/g) || [];
        for (const c of candidatas) {
            const elementos = (c.match(/[A-Z]/g) || []).length;
            if (elementos < 2 && !/\d/.test(c)) continue; // "A", "Qual", "O" sozinhos não são fórmulas
            try {
                if (FormulaQuimica.contar(c)) return c;
            } catch {
                // Não é fórmula: tenta a próxima.
            }
        }
        const simples = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        for (const [padrao, formula] of InterpretadorQuimica.NOMES) if (padrao.test(simples)) return formula;
        return null;
    }

    /** "Calcule a massa molar do H2SO4", "Quantos mols há em 36 g de água?" → Massa molar. */
    static massaMolar(texto) {
        const pedeMols = /\bquantos?\s+mols?\b|\bn[uú]mero de mols\b|\bquantidade de mat[eé]ria\b|\bquantas mol[eé]culas\b/i.test(texto);
        if (!/massa molar|massa molecular/i.test(texto) && !pedeMols) return null;
        const formula = InterpretadorQuimica.formula(texto);
        if (!formula) return null;
        const massa = texto.match(/(\d+(?:,\d+)?)\s*(?:g|gramas?)\b/i);
        if (pedeMols && !massa) return null;
        return {
            id: 'massa-molar',
            tipo: pedeMols ? 'Massa molar e número de mols' : 'Massa molar',
            lido: massa ? `${massa[1]} g de ${formula}` : formula,
            valores: { formula, massa: massa ? massa[1] : '' },
        };
    }

    /** "Qual o Nox do enxofre no H2SO4?" → Nox (de todos os elementos da fórmula). */
    static nox(texto) {
        if (!/\bnox\b|n[uú]mero de oxida[cç][aã]o/i.test(texto)) return null;
        const formula = InterpretadorQuimica.formula(texto);
        if (!formula) return null;
        // Íon com a carga escrita depois: "SO4 2-", "NH4+".
        const depois = texto.slice(texto.indexOf(formula) + formula.length).match(/^\s*(\d?)\s*([+-])(?![\d\w])/);
        const carga = depois ? `${depois[1] || '1'}${depois[2]}` : '0';
        return { id: 'nox', tipo: 'Número de oxidação (Nox)', lido: carga === '0' ? formula : `${formula} (carga ${carga})`, valores: { formula, carga } };
    }

    /** "Balanceie a equação H2 + O2 → H2O" → Balanceamento. */
    static balanceamento(texto) {
        if (!/balance|acerte os coeficientes|coeficientes estequiom/i.test(texto)) return null;
        const m = texto.match(/((?:[A-Z(][A-Za-z0-9()]*\s*\+\s*)*[A-Z(][A-Za-z0-9()]*)\s*(?:→|⟶|->|=>|—>|–>|—|–|=|-)\s*((?:[A-Z(][A-Za-z0-9()]*\s*\+\s*)*[A-Z(][A-Za-z0-9()]*)/);
        if (!m) return null;
        const equacao = `${m[1]} -> ${m[2]}`;
        return { id: 'balanceamento', tipo: 'Balanceamento', lido: `${m[1]} → ${m[2]}`, valores: { equacao, dada: '', massa: '' } };
    }
}
