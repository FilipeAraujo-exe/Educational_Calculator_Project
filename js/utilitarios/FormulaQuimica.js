/**
 * Lê fórmulas químicas (H2O, Ca(OH)2, CuSO4·5H2O) e conta os átomos de cada elemento.
 * Também traz as massas atômicas arredondadas, como nas provas do ensino médio.
 */
class FormulaQuimica {
    /** Massas atômicas (g/mol), arredondadas como nas tabelas das provas. */
    static MASSAS = {
        H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20,
        Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40,
        Sc: 45, Ti: 48, V: 51, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 58.7, Cu: 63.5, Zn: 65.4,
        Ga: 69.7, Ge: 72.6, As: 75, Se: 79, Br: 80, Kr: 84, Rb: 85.5, Sr: 87.6, Ag: 108, Cd: 112.4,
        Sn: 118.7, Sb: 121.8, I: 127, Xe: 131.3, Cs: 133, Ba: 137.3, Pt: 195, Au: 197, Hg: 200.6, Pb: 207.2,
        Bi: 209, U: 238,
    };

    /**
     * Conta os átomos: "Ca(OH)2" → Map { Ca → 1, O → 2, H → 2 }.
     * Aceita parênteses e colchetes, hidratos (CuSO4·5H2O, CuSO4.5H2O ou CuSO4*5H2O)
     * e subscritos digitados como ₂.
     */
    static contar(formula) {
        const texto = String(formula || '')
            .trim()
            .replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))
            .replace(/\s+/g, '');
        if (!texto) throw new ErroEntrada('Digite uma fórmula química, por exemplo: H2O');

        const total = new Map();
        for (const parte of texto.split(/[·.*•]/)) {
            if (!parte) throw new ErroEntrada(`Não entendi a fórmula “${formula}”.`);
            const [, multiplicador, resto] = parte.match(/^(\d*)(.*)$/);
            const contagem = FormulaQuimica.lerGrupo(resto, formula);
            const vezes = multiplicador ? Number(multiplicador) : 1;
            for (const [elemento, n] of contagem) {
                total.set(elemento, (total.get(elemento) || 0) + n * vezes);
            }
        }
        return total;
    }

    /** Lê um pedaço sem hidrato, com grupos entre parênteses. */
    static lerGrupo(texto, original) {
        const pilha = [new Map()];
        let i = 0;
        const numero = () => {
            const achado = texto.slice(i).match(/^\d+/);
            if (!achado) return 1;
            i += achado[0].length;
            return Number(achado[0]);
        };
        const somar = (mapa, elemento, n) => mapa.set(elemento, (mapa.get(elemento) || 0) + n);

        while (i < texto.length) {
            const c = texto[i];
            if (c === '(' || c === '[') {
                pilha.push(new Map());
                i++;
            } else if (c === ')' || c === ']') {
                if (pilha.length < 2) throw new ErroEntrada(`Parênteses sem par na fórmula “${original}”.`);
                i++;
                const vezes = numero();
                const grupo = pilha.pop();
                for (const [elemento, n] of grupo) somar(pilha[pilha.length - 1], elemento, n * vezes);
            } else {
                const achado = texto.slice(i).match(/^[A-Z][a-z]?/);
                if (!achado) {
                    throw new ErroEntrada(`Não entendi “${texto.slice(i)}” na fórmula “${original}”. Escreva os elementos com a primeira letra maiúscula (ex.: NaCl, Fe2O3).`);
                }
                let simbolo = achado[0];
                // "Co" é cobalto, mas "CO" é carbono + oxigênio; se a dupla não existir, tenta só a primeira letra.
                if (!(simbolo in FormulaQuimica.MASSAS) && simbolo.length === 2 && simbolo[0] in FormulaQuimica.MASSAS) {
                    simbolo = simbolo[0];
                }
                if (!(simbolo in FormulaQuimica.MASSAS)) {
                    throw new ErroEntrada(`Não conheço o elemento “${simbolo}”. Confira a fórmula “${original}”.`);
                }
                i += simbolo.length;
                somar(pilha[pilha.length - 1], simbolo, numero());
            }
        }
        if (pilha.length !== 1) throw new ErroEntrada(`Parênteses sem par na fórmula “${original}”.`);
        return pilha[0];
    }

    /** Massa molar (g/mol) de uma contagem de átomos. */
    static massaMolar(contagem) {
        let soma = 0;
        for (const [elemento, n] of contagem) soma += n * FormulaQuimica.MASSAS[elemento];
        return soma;
    }

    /** Fórmula com os números em subscrito: "Fe2O3" → "Fe₂O₃". O coeficiente do hidrato não muda. */
    static html(formula) {
        return String(formula)
            .trim()
            .replace(/\s+/g, '')
            .split(/[·.*•]/)
            .map((parte) => {
                const [, coeficiente, resto] = parte.match(/^(\d*)(.*)$/);
                return coeficiente + resto.replace(/\d+/g, (n) => Formatador.subscrito(n));
            })
            .join('·');
    }
}
