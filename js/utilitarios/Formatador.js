/**
 * Transforma números e expressões em texto/HTML no padrão brasileiro
 * (vírgula decimal, sinal de menos tipográfico, frações empilhadas).
 */
class Formatador {
    /** Número com vírgula decimal e até 4 casas. Ex.: 2.5 → "2,5"; 0,57735 → "0,5774". */
    static numero(n) {
        if (!isFinite(n)) {
            return 'indefinido';
        }
        let arredondado = Math.abs(n) < 1e15 ? Math.round(n * 1e9) / 1e9 : n;
        if (Object.is(arredondado, -0) || Math.abs(arredondado) < 1e-12) {
            arredondado = 0;
        }
        return arredondado
            .toLocaleString('pt-BR', { maximumFractionDigits: Formatador.casasDecimais(arredondado) })
            .replace('-', '−');
    }

    /**
     * Quantas casas decimais mostrar: até 4 (ex.: 0,57735 → 0,5774).
     * Só números muito pequenos ganham casas a mais, para mostrar ao menos
     * 2 algarismos e não virarem 0 (ex.: 0,01257 → 0,0126; 0,00015 continua 0,00015).
     */
    static CASAS = 4;

    static casasDecimais(n) {
        const modulo = Math.abs(n);
        if (modulo === 0 || modulo >= 1) return Formatador.CASAS;
        const zerosIniciais = -Math.floor(Math.log10(modulo)) - 1;
        return Math.min(Math.max(Formatador.CASAS, zerosIniciais + 2), 12);
    }

    /** O número mostrado (com até 4 casas) é exatamente o valor, ou foi arredondado? */
    static ehExato(n) {
        const mostrado = Number(Formatador.numero(n).replace(/\./g, '').replace(',', '.').replace('−', '-'));
        return Math.abs(mostrado - n) <= 1e-9 * Math.max(1, Math.abs(n));
    }

    /** "= 0,75" quando é exato e "≅ 0,3333" quando foi arredondado. */
    static igualOuAprox(n) {
        return `${Formatador.ehExato(n) ? '=' : '≅'} ${Formatador.numero(n)}`;
    }

    /** Múltiplo de π como fração: 150° → "5/6 π", 180° → "π", 0° → "0". */
    static multiploDePi(numerador, denominador) {
        const [n, d] = Matematica.simplificar(numerador, denominador);
        if (n === 0) return '0';
        if (d === 1) return n === 1 ? 'π' : n === -1 ? '−π' : `${Formatador.numero(n)}π`;
        return `${Formatador.fracao(n, d)} π`;
    }

    /** Número negativo entre parênteses. Ex.: -3 → "(−3)". */
    static parenteses(n) {
        return n < 0 ? `(${Formatador.numero(n)})` : Formatador.numero(n);
    }

    /** Escapa texto digitado pelo usuário antes de colocá-lo no HTML. */
    static escapar(texto) {
        const mapa = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return String(texto).replace(/[&<>"']/g, (c) => mapa[c]);
    }

    /** Fração empilhada sem simplificar. */
    static fracaoBruta(n, d) {
        const sinal = n < 0 ? '−' : '';
        return `${sinal}<span class="fracao"><span>${Formatador.numero(Math.abs(n))}</span><span>${Formatador.numero(d)}</span></span>`;
    }

    /** Fração já simplificada; vira número inteiro quando o denominador é 1. */
    static fracao(n, d) {
        const [num, den] = Matematica.simplificar(n, d);
        return den === 1 ? Formatador.numero(num) : Formatador.fracaoBruta(num, den);
    }

    /** Um termo de polinômio com sinal. Ex.: (−3, "x", false) → " − 3x". */
    static termo(coeficiente, variavel, primeiro) {
        const modulo = Math.abs(coeficiente);
        const corpo = variavel && modulo === 1 ? variavel : Formatador.numero(modulo) + variavel;
        if (primeiro) {
            return (coeficiente < 0 ? '−' : '') + corpo;
        }
        return ` ${coeficiente < 0 ? '−' : '+'} ${corpo}`;
    }

    /** Monta um polinômio a partir de pares [coeficiente, variável]. */
    static polinomio(termos) {
        let texto = '';
        for (const [coeficiente, variavel] of termos) {
            if (coeficiente === 0) {
                continue;
            }
            texto += Formatador.termo(coeficiente, variavel, texto === '');
        }
        return texto || '0';
    }

    /** Números em subscrito. Ex.: 10 → "₁₀". */
    static subscrito(n) {
        return String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c]);
    }

    /** Pares [base, expoente] em notação de potência. Ex.: [[2, 3], [5, 1]] → "2³ × 5". */
    static potencias(pares) {
        if (!pares.length) {
            return '1';
        }
        return pares
            .map(([base, expoente]) => (expoente > 1 ? `${base}<sup>${expoente}</sup>` : base))
            .join(' × ');
    }

    /** Notação científica. Ex.: 0.00045 → "4,5 × 10⁻⁴". */
    static cientifica(n) {
        if (n === 0) {
            return '0';
        }
        let expoente = Math.floor(Math.log10(Math.abs(n)));
        let mantissa = Math.round((n / 10 ** expoente) * 1e4) / 1e4; // 4 casas
        if (Math.abs(mantissa) >= 10) {
            mantissa /= 10;
            expoente++;
        }
        return `${Formatador.numero(mantissa)} × 10<sup>${expoente}</sup>`;
    }

    /** Número comum, ou notação científica quando for muito pequeno ou muito grande. */
    static numeroOuCientifica(n) {
        const modulo = Math.abs(n);
        return modulo !== 0 && (modulo < 1e-4 || modulo >= 1e15)
            ? Formatador.cientifica(n)
            : Formatador.numero(n);
    }

    /**
     * Número exato, sem arredondar para 4 casas (até 10 casas).
     * Usado quando o número é o próprio valor digitado, como na notação científica.
     */
    static exato(n) {
        return n.toLocaleString('pt-BR', { maximumFractionDigits: 10 }).replace('-', '−');
    }

    /**
     * Porcentagem com até 2 casas: é a razão com 4 casas vezes 100
     * (1/6 ≅ 0,1667 → 16,67%), então as duas formas sempre combinam. Ex.: 0.25 → "25%".
     */
    static porcento(razao) {
        return Formatador.numero(Math.round(razao * 10000) / 100) + '%';
    }

    /** Valor em reais. Ex.: 1268.2 → "R$ 1.268,20". */
    static moeda(valor) {
        const centavos = Math.round(valor * 100) / 100;
        return 'R$ ' + centavos.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}
