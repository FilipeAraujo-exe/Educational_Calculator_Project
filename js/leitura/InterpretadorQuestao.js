/**
 * Lê o texto de uma questão (digitado ou vindo de uma foto) e descobre
 * qual calculadora usar e com quais valores. Não usa inteligência artificial:
 * procura padrões conhecidos, como "x² − 5x + 6 = 0" ou "20% de 150".
 *
 * interpretar(texto) devolve { id, valores, tipo, lido } ou null.
 */
class InterpretadorQuestao {
    /**
     * Detectores, na ordem em que são tentados em cada linha.
     * Cada um recebe a linha e devolve o resultado ou null.
     */
    static DETECTORES = [
        'porcentagem',
        'mmcMdc',
        'raiz',
        'logaritmo',
        'equacao',
        'fracoes',
        'expressao',
    ];

    /**
     * Detectores de enunciado (questão escrita em palavras), tentados antes, no texto todo:
     * sistema, polígono, Pitágoras, média, PA e PG, juros e probabilidade.
     */
    static DETECTORES_DE_ENUNCIADO = [
        'sistema',
        'poligono',
        'pitagoras',
        'media',
        'progressao',
        'juros',
        'probabilidade',
    ];

    static interpretar(texto) {
        const inteiro = String(texto || '').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
        for (const nome of InterpretadorQuestao.DETECTORES_DE_ENUNCIADO) {
            const achado = InterpretadorQuestao[nome](inteiro, texto);
            if (achado) return achado;
        }
        const linhas = InterpretadorQuestao.linhas(texto);
        for (const linha of linhas) {
            for (const nome of InterpretadorQuestao.DETECTORES) {
                const achado = InterpretadorQuestao[nome](linha);
                if (achado) return achado;
            }
        }
        return null;
    }

    /** Linhas candidatas: cada linha do texto e, por último, o texto todo junto. */
    static linhas(texto) {
        const limpas = String(texto || '')
            .split(/\r?\n/)
            .map((linha) => InterpretadorQuestao.limpar(linha))
            .filter((linha) => /\d/.test(linha));
        const tudo = InterpretadorQuestao.limpar(String(texto || '').replace(/\s*\r?\n\s*/g, ' '));
        return [...limpas, tudo];
    }

    /** Troca os símbolos que a leitura da foto costuma confundir. */
    static limpar(linha) {
        return InterpretadorQuestao.corrigirLeitura(linha.replace(/[=?]\s*$/, ''))
            .replace(/[−–—]/g, '-')
            .replace(/[·•]/g, '×')
            .replace(/²/g, '^2')
            .replace(/³/g, '^3')
            .replace(/[“”"'|]/g, '')
            .replace(/\s+[À-ÖØ-öø-ÿ]\s*$/, '') // letra solta no fim: dedo ou borda da foto ("= 3x − 1 À")
            .replace(/^\s*(\(?[a-hA-H]\)|\d{1,2}[).-](?=\s))\s*/, '') // marcadores "a)", "1." e "2)"
            .replace(/^\s*(resolva|calcule|efetue|simplifique|determine|encontre|ache)\s+(a\s+equa[cç][aã]o|a\s+express[aã]o|o\s+valor\s+de|a\s+conta)?\s*:?\s*(?=[\d(\[{x-])/i, '') // "Resolva 2x + 3 = 11"
            .replace(/^\s*(quanto\s+(é|e|vale|d[aá])|qual\s+(é\s+)?o\s+(resultado|valor)\s+de)\s*:?\s*(?=[\d(\[{-])/i, '') // "Quanto é 7 x 8?"
            .replace(/[=?]\s*$/, '')                                  // "2 + 3 =" ou "quanto é 2 + 3?"
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Enganos comuns da leitura de fotos em contas:
     *   "x²" lido como "x?", "xº", "X?" ou "xX?" → x^2
     *   "5(x" lido como "NX" (quando sobra um ")" sem par) → 5(x
     *   "x²" lido como "x2" → x^2
     *   x lido duas vezes ("3Xx", "3xX", "3xx") → um x só; "X" depois de número → x
     *   letra "O" no lugar do zero ("= O", "1O") → 0
     *   letra "S" no lugar do 5 e "l" ou "I" no lugar do 1, quando estão no meio
     *   da conta ("Sx7+3", "l2 + 4") e não dentro de uma palavra
     */
    static corrigirLeitura(linha) {
        // Antes: começo da linha, espaço, sinal ou número. Depois: sinal, número ou "x".
        const naConta = (letras, numero) => (texto) =>
            texto.replace(
                new RegExp(`(?<=^|[\\s=+\\-×*/÷(\\d])[${letras}](?=\\s*[=+\\-×*/÷()xX\\d^]|\\s*$)`, 'g'),
                numero
            );
        return [naConta('S', '5'), naConta('lI', '1')].reduce(
            (texto, corrigir) => corrigir(texto),
            linha
                .replace(/[xX]\s*[xX]?\s*[?º°ª]+/g, 'x^2')
                .replace(/(?<![A-Za-zÀ-ÿ])[xX]{2,}(?![A-Za-zÀ-ÿ])/g, 'x')
                // "x²" lido como "x2" (o número depois do x só pode ser expoente)
                .replace(/(?<![A-Za-zÀ-ÿ])([xX])([23])(?=\s*(?:[-+=)−]|$))/g, 'x^$2')
                // "5(x" grudado costuma virar "NX" ou "Nx"; só troca se sobrou um ")" sem par
                .replace(/(?<=^|[\s=+\-])N\s*([xX])(?=[^()]*\))/, (trecho, x) =>
                    (linha.match(/\(/g) || []).length < (linha.match(/\)/g) || []).length ? '5(x' : trecho
                )
                .replace(/(?<=\d\s?)X(?![A-Za-zÀ-ÿ])/g, 'x')
                .replace(/(?<=[\d=])\s*[oO]|[oO](?=\d)/g, (trecho) => trecho.replace(/[oO]/, '0'))
        );
    }

    /** Número no formato do site (vírgula decimal). */
    static texto(n) {
        return String(Math.round(n * 1e10) / 1e10).replace('.', ',');
    }

    static numero(texto) {
        return Number(String(texto).replace(',', '.'));
    }

    /** Parte depois de "Resolva:", "Calcule:" etc. */
    static semEnunciado(linha) {
        const m = linha.match(/^.*[a-zà-ú]{3,}[^:]*:\s*(.+)$/i);
        return m ? m[1] : linha;
    }

    /* ---------- Detectores ---------- */

    /** "20% de 150" → Porcentagem. */
    static porcentagem(linha) {
        // A foto às vezes lê o "de" como "60" ou "6o" ("20%60150").
        const m = linha.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|do|da|60|6o|d0)\s*(?:R\$\s*)?(\d+(?:[.,]\d+)?)/i);
        if (!m) return null;
        return {
            id: 'porcentagem',
            tipo: 'Porcentagem',
            lido: `${m[1]}% de ${m[2]}`,
            valores: { tipo: 'de', a: m[1], b: m[2] },
        };
    }

    /** "MMC de 12 e 18", "mdc(24, 36)" → MMC e MDC. */
    static mmcMdc(linha) {
        const m = linha.match(/\bm\.?\s?[mdc]\.?\s?c\.?\b\s*(?:de|entre)?\s*\(?\s*([\d\s,;e]+)/i);
        if (!m || !/^m\.?\s?(m|d)\.?\s?c/i.test(m[0])) return null;
        const numeros = m[1].match(/\d+/g);
        if (!numeros || numeros.length < 2) return null;
        return {
            id: 'mmc-mdc',
            tipo: 'MMC e MDC',
            lido: `MMC e MDC de ${numeros.join(', ')}`,
            valores: { lista: numeros.join(', ') },
        };
    }

    /** "raiz quadrada de 144", "raiz cúbica de 27", "√72" → Radiciação. */
    static raiz(linha) {
        const m = linha.match(/(?:raiz\s*(quadrada|c[uú]bica)?\s*de|√)\s*(\d+(?:[.,]\d+)?)/i);
        if (!m) return null;
        // "√72" no meio de uma conta maior fica para a expressão.
        if (!m[0].toLowerCase().startsWith('raiz') && /[+\-×*/÷=]/.test(linha.replace(m[0], ''))) return null;
        const indice = m[1] && /c/i.test(m[1][0]) ? '3' : '2';
        return {
            id: 'raiz',
            tipo: 'Radiciação',
            lido: `${indice === '3' ? '∛' : '√'}${m[2]}`,
            valores: { x: m[2], k: indice },
        };
    }

    /** "log de 32 na base 2", "log2 32", "log_2(32)" → Logaritmo. */
    static logaritmo(linha) {
        let m = linha.match(/log(?:aritmo)?\s*de\s*(\d+(?:[.,]\d+)?)\s*na\s*base\s*(\d+(?:[.,]\d+)?)/i);
        if (m) return InterpretadorQuestao.log(m[2], m[1]);
        m = linha.match(/log\s*_?\s*(\d+)\s*\(\s*(\d+(?:[.,]\d+)?)\s*\)|log\s*_\s*(\d+)\s+(\d+(?:[.,]\d+)?)|log\s?(\d)\s+(\d+(?:[.,]\d+)?)/i);
        if (m) return InterpretadorQuestao.log(m[1] || m[3] || m[5], m[2] || m[4] || m[6]);
        return null;
    }

    static log(base, x) {
        return { id: 'logaritmo', tipo: 'Logaritmo', lido: `log na base ${base} de ${x}`, valores: { b: base, x } };
    }

    /**
     * Equação com x de 1º ou 2º grau, como "2x + 3 = 11" ou "x² − 5x + 6 = 0".
     * Também aceita "x² − 5x + 6" sem o "= 0" e equações com parênteses,
     * como "5(x + 3) = 3x − 1" (aplica a distributiva).
     */
    static equacao(linha) {
        let s = InterpretadorQuestao.semEnunciado(linha)
            .replace(/X/g, 'x')
            .replace(/\s+/g, '')
            .replace(/(\d),(\d)/g, '$1.$2')
            .replace(/[×·]/g, '*')
            .replace(/[÷:]/g, '/')
            .replace(/[[{]/g, '(')
            .replace(/[\]}]/g, ')')
            .replace(/x2(?![\d.])/g, 'x^2'); // a foto costuma ler "x²" como "x2"

        if (!/x/.test(s) || /[^\dx^.+\-=*/()]/.test(s)) return null;

        let [esquerda, direita, sobra] = s.split('=');
        if (sobra !== undefined) return null;
        if (direita === undefined) {
            if (!/x\^2/.test(esquerda)) return null; // só "x² ..." vira "= 0" automaticamente
            direita = '0';
        }

        const e = InterpretadorQuestao.polinomio(esquerda);
        const d = InterpretadorQuestao.polinomio(direita);
        if (!e || !d) return null;

        const a = e[2] - d[2];
        const b = e[1] - d[1];
        const c = e[0] - d[0];
        const t = InterpretadorQuestao.texto;
        const arrumada = `${Formatador.polinomio([[e[2], 'x²'], [e[1], 'x'], [e[0], '']]) || '0'} = ${Formatador.polinomio([[d[2], 'x²'], [d[1], 'x'], [d[0], '']]) || '0'}`;
        // Com parênteses, mostra a equação como foi escrita e como fica depois da distributiva.
        const lido = /[()*/]/.test(s)
            ? `${InterpretadorQuestao.bonita(s)}, ou seja, ${arrumada}`
            : arrumada;

        if (a !== 0) {
            const tipo = c === 0 ? 'sem-c' : b === 0 ? 'sem-b' : 'completa';
            const nomes = { completa: 'completa', 'sem-c': 'incompleta, sem o termo independente', 'sem-b': 'incompleta, sem o termo de 1º grau' };
            return {
                id: 'bhaskara',
                tipo: `Equação do 2º grau ${nomes[tipo]}`,
                lido,
                valores: { tipo, a: t(a), b: t(b), c: t(c) },
            };
        }
        if (b !== 0) {
            return {
                id: 'equacao-1-grau',
                tipo: 'Equação do 1º grau',
                lido,
                valores: { a: t(e[1]), b: t(e[0]), c: t(d[1]), d: t(d[0]) },
            };
        }
        return null;
    }

    /** Equação do jeito que foi escrita, com os sinais bonitos: "5(x+3)" → "5(x + 3)". */
    static bonita(s) {
        return s
            .replace(/\^2/g, '²')
            .replace(/\*/g, ' · ')
            .replace(/\//g, ' ÷ ')
            .replace(/(?<=[\dx)²])([+-])/g, ' $1 ')
            .replace(/-/g, '−')
            .replace(/=/g, ' = ')
            .replace(/\./g, ',')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Lê um lado da equação e devolve os coeficientes [termo independente, x, x²].
     * Entende parênteses, multiplicação sem sinal ("5(x + 3)", "2x", "(x+1)(x−1)"),
     * divisão por número ("x/2") e potência ("x^2", "(x+1)^2").
     * Devolve null se não entender ou se passar do 2º grau.
     */
    static polinomio(lado) {
        if (!lado) return null;
        let i = 0;
        const ver = () => lado[i];

        // Operações com polinômios guardados como [c0, c1, c2].
        const somar = (p, q, sinal = 1) => p.map((v, k) => v + sinal * q[k]);
        const multiplicar = (p, q) => {
            const r = [0, 0, 0, 0, 0];
            p.forEach((a, m) => q.forEach((b, n) => (r[m + n] += a * b)));
            if (r[3] || r[4]) throw new Error('grau');
            return r.slice(0, 3);
        };

        const numero = () => {
            const m = lado.slice(i).match(/^\d+(\.\d+)?|^\.\d+/);
            if (!m) throw new Error('número');
            i += m[0].length;
            return [Number(m[0]), 0, 0];
        };

        const primario = () => {
            if (ver() === '(') {
                i++;
                const p = expressao();
                if (ver() !== ')') throw new Error('parêntese');
                i++;
                return p;
            }
            if (ver() === 'x') {
                i++;
                return [0, 1, 0];
            }
            return numero();
        };

        const potencia = () => {
            let p = primario();
            if (ver() === '^') {
                i++;
                const expoente = numero()[0];
                if (!Number.isInteger(expoente) || expoente > 2) throw new Error('grau');
                let r = [1, 0, 0];
                for (let k = 0; k < expoente; k++) r = multiplicar(r, p);
                p = r;
            }
            return p;
        };

        const fator = () => {
            if (ver() === '-') {
                i++;
                return fator().map((v) => -v);
            }
            if (ver() === '+') {
                i++;
                return fator();
            }
            return potencia();
        };

        const termo = () => {
            let p = fator();
            for (;;) {
                const proximo = ver();
                if (proximo === '*') {
                    i++;
                    p = multiplicar(p, fator());
                } else if (proximo === '/') {
                    i++;
                    const divisor = fator();
                    if (divisor[1] || divisor[2] || !divisor[0]) throw new Error('divisão');
                    p = p.map((v) => v / divisor[0]);
                } else if (proximo === '(' || proximo === 'x' || (/[\d.]/.test(proximo || '') && /[)x]/.test(lado[i - 1]))) {
                    p = multiplicar(p, potencia()); // multiplicação sem sinal: 5(x+3), 2x, (x+1)(x−1)
                } else {
                    return p;
                }
            }
        };

        const expressao = () => {
            let p = termo();
            while (ver() === '+' || ver() === '-') {
                const sinal = ver() === '-' ? -1 : 1;
                i++;
                p = somar(p, termo(), sinal);
            }
            return p;
        };

        try {
            const p = expressao();
            if (i !== lado.length) return null;
            // Arredonda resíduos de conta com vírgula (0,1 + 0,2).
            return p.map((v) => Math.round(v * 1e10) / 1e10);
        } catch {
            return null;
        }
    }

    /** "3/4 + 5/6" → Frações. */
    static fracoes(linha) {
        const s = InterpretadorQuestao.semEnunciado(linha).replace(/\s+/g, '').replace(/[÷:]/g, '÷');
        const m = s.match(/^(-?\d+\/\d+)([+\-×x*÷])(-?\d+\/\d+)$/);
        if (!m) return null;
        const op = { '+': '+', '-': '-', '×': '*', x: '*', '*': '*', '÷': '/' }[m[2]];
        const simbolo = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op];
        return {
            id: 'fracoes',
            tipo: 'Frações',
            lido: `${m[1]} ${simbolo} ${m[3]}`,
            valores: { a: m[1], op, b: m[3] },
        };
    }

    /** Conta só com números, como "{2 + [3 × (4 − 1)^2]} ÷ 11" → Expressão numérica. */
    static expressao(linha) {
        const s = InterpretadorQuestao.semEnunciado(linha);
        if (!/^[\d\s.,+\-*/×÷xX:^()[\]{}]+$/.test(s)) return null;
        if (!/\d/.test(s) || !/\d\s*[+\-*/×÷xX:^]\s*[\d([{]|[)\]}]\s*[+\-*/×÷xX:^]/.test(s)) return null;

        const bonita = s
            .replace(/\s*\*\s*|\s*[xX]\s*/g, ' × ')
            .replace(/\s*[/:]\s*|\s*÷\s*/g, ' ÷ ')
            .replace(/\s*\+\s*/g, ' + ')
            .replace(/(\S)\s*-\s*/g, '$1 − ')
            .replace(/\s+/g, ' ')
            .trim();
        return { id: 'expressao', tipo: 'Expressão numérica', lido: bonita, valores: { e: bonita } };
    }

    /* ---------- Detectores de enunciado ---------- */

    /** Número escrito do jeito brasileiro ("1.000,50", "2,5") → Number. */
    static valor(texto) {
        const limpo = String(texto).replace(/\s/g, '');
        return /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpo)
            ? Number(limpo.replace(/\./g, '').replace(',', '.'))
            : Number(limpo.replace(',', '.'));
    }

    static NUMERO = '-?\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|-?\\d+(?:[.,]\\d+)?';

    /** Coeficientes { x, y, c } de um lado "2x - y + 3" (c = número solto), ou null. */
    static linear(lado) {
        const s = lado.replace(/\s+/g, '').replace(/(\d),(\d)/g, '$1.$2');
        if (!s || /[^\dxy.+\-]/.test(s)) return null;
        const termos = s.match(/[+-]?[^+-]+/g) || [];
        const r = { x: 0, y: 0, c: 0 };
        for (const termo of termos) {
            const m = termo.match(/^([+-]?)(\d*\.?\d*)([xy]?)$/);
            if (!m || (!m[2] && !m[3])) return null;
            const n = (m[1] === '-' ? -1 : 1) * (m[2] ? Number(m[2]) : 1);
            if (m[3]) r[m[3]] += n;
            else r.c += n;
        }
        return r;
    }

    /** "x + y = 10 e x − y = 2" (em linhas ou na mesma linha) → Sistema 2x2. */
    static sistema(inteiro, original) {
        const texto = String(original || inteiro).replace(/[−–—]/g, '-').replace(/(?<![A-Za-zÀ-ÿ])X(?![A-Za-zÀ-ÿ])/g, 'x').replace(/(?<![A-Za-zÀ-ÿ])Y(?![A-Za-zÀ-ÿ])/g, 'y');
        const equacoes = [...texto.matchAll(/(?<![A-Za-zÀ-ÿ])([-+]?[\d.,\s]*[xy](?:\s*[-+]\s*[\d.,\s]*[xy])?(?:\s*[-+]\s*\d+(?:[.,]\d+)?)?)\s*=\s*([-+]?\s*\d+(?:[.,]\d+)?)(?![\d.,]*[ \t]*[xy])/g)];
        if (equacoes.length !== 2) return null;
        const [e1, e2] = equacoes.map((m) => {
            const esquerda = InterpretadorQuestao.linear(m[1]);
            const direita = InterpretadorQuestao.linear(m[2]);
            return esquerda && direita ? { x: esquerda.x, y: esquerda.y, c: direita.c - esquerda.c } : null;
        });
        if (!e1 || !e2 || (!e1.y && !e2.y) || (!e1.x && !e2.x)) return null;
        const t = InterpretadorQuestao.texto;
        const ler = (e) => `${Formatador.polinomio([[e.x, 'x'], [e.y, 'y']])} = ${t(e.c)}`;
        return {
            id: 'sistema',
            tipo: 'Sistema de equações do 1º grau',
            lido: `${ler(e1)} e ${ler(e2)}`,
            valores: { a1: t(e1.x), b1: t(e1.y), c1: t(e1.c), a2: t(e2.x), b2: t(e2.y), c2: t(e2.c) },
        };
    }

    static LADOS = { triangulo: 3, quadrilatero: 4, quadrado: 4, pentagono: 5, hexagono: 6, heptagono: 7, octogono: 8, octagono: 8, eneagono: 9, decagono: 10, undecagono: 11, dodecagono: 12, icosagono: 20 };

    /** "Soma dos ângulos internos de um hexágono", "diagonais de um polígono de 8 lados". */
    static poligono(inteiro) {
        const t = inteiro.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        if (!/angulos? (interno|externo)|diagona/.test(t)) return null;
        const lados = t.match(/(\d+)\s*lados/);
        const nome = Object.keys(InterpretadorQuestao.LADOS).find((n) => new RegExp(`\\b${n}\\b`).test(t));
        const n = lados ? Number(lados[1]) : nome ? InterpretadorQuestao.LADOS[nome] : null;
        if (!n || n < 3) return null;
        return { id: 'angulos', tipo: 'Ângulos e diagonais de polígonos', lido: `polígono de ${n} lados`, valores: { tipo: 'poligono', a: String(n), b: '' } };
    }

    /** "Os catetos medem 3 cm e 4 cm. Qual a hipotenusa?" → Pitágoras. */
    static pitagoras(inteiro) {
        if (!/hipotenusa|catetos?/i.test(inteiro) || !/tri[aâ]ngulo|hipotenusa|pit[aá]goras/i.test(inteiro)) return null;
        const numeros = [...inteiro.matchAll(new RegExp(InterpretadorQuestao.NUMERO, 'g'))].map((m) => ({ n: m[0], i: m.index }));
        if (numeros.length !== 2) return null;
        const hip = inteiro.search(/hipotenusa/i);
        const perto = (x) => x.i > hip && x.i - hip < 60 && !/cateto/i.test(inteiro.slice(hip, x.i));
        const hipDada = hip >= 0 && numeros.some(perto) && !/qual|calcule|determine|quanto/i.test(inteiro.slice(Math.max(0, hip - 25), hip));
        const [p, q] = numeros.map((x) => x.n);
        if (hipDada) {
            const ordem = numeros.find(perto);
            const outro = numeros.find((x) => x !== ordem);
            return { id: 'pitagoras', tipo: 'Teorema de Pitágoras', lido: `hipotenusa ${ordem.n} e cateto ${outro.n}`, valores: { a: ordem.n, b: outro.n, c: '' } };
        }
        if (!/catetos/i.test(inteiro)) return null;
        return { id: 'pitagoras', tipo: 'Teorema de Pitágoras', lido: `catetos ${p} e ${q}`, valores: { a: '', b: p, c: q } };
    }

    /** "Calcule a média de 4, 8, 6 e 10" → Média, mediana e moda. */
    static media(inteiro) {
        const m = inteiro.match(/\b(m[eé]dia|mediana|moda)\b(?:\s+aritm[eé]tica)?[^\d-]{0,40}((?:-?\d+(?:,\d+)?(?:\s*(?:,|;|e)\s*|\s+))+-?\d+(?:,\d+)?)/i);
        if (!m) return null;
        // Lista separada por ", ": uma vírgula sem espaço também separa (a foto engole espaços: "8,6" era "8, 6").
        const porVirgula = /,\s/.test(m[2]) && !/;/.test(m[2]);
        const numeros = porVirgula ? m[2].match(/-?\d+/g) : m[2].match(/-?\d+(?:,\d+)?/g);
        if (!numeros || numeros.length < 2) return null;
        return { id: 'estatistica', tipo: 'Média, mediana e moda', lido: numeros.join('; '), valores: { lista: numeros.join('; ') } };
    }

    /** "Numa PA, a1 = 2 e r = 3. Qual o 10º termo?" → PA (ou PG com q). */
    static progressao(original) {
        const inteiro = original.replace(/(\d)\s*e\s*([rq])\s*=/gi, '$1 e $2 ='); // "a1=2er=3" (a foto engoliu os espaços)
        const pa = /\bP\.?\s?A\b|progress[aã]o aritm/i.test(inteiro);
        const pg = /\bP\.?\s?G\b|progress[aã]o geom/i.test(inteiro);
        if (pa === pg) return null;
        const N = InterpretadorQuestao.NUMERO;
        const a1 = inteiro.match(new RegExp(`\\ba\\s*_?\\s*1\\s*=\\s*(${N})|primeiro termo\\s*(?:é|e|vale|igual a|=)?\\s*(${N})`, 'i'));
        const razao = inteiro.match(new RegExp(`\\b${pa ? 'r' : 'q'}\\s*=\\s*(${N})|raz[aã]o\\s*(?:é|e|vale|igual a|=)?\\s*(${N})`, 'i'));
        const n = inteiro.match(/(\d+)\s*[º°o]\s*termo|\ba\s*_?\s*(\d+)\b(?!\s*=)|(\d+)\s*primeiros termos|termo de ordem (\d+)/i);
        if (!a1 || !razao || !n) return null;
        const valores = { a1: a1[1] || a1[2], n: n[1] || n[2] || n[3] || n[4] };
        valores[pa ? 'r' : 'q'] = razao[1] || razao[2];
        if (valores.n === '1') return null;
        return { id: pa ? 'pa' : 'pg', tipo: pa ? 'Progressão aritmética' : 'Progressão geométrica', lido: `a₁ = ${valores.a1}, ${pa ? 'r' : 'q'} = ${valores[pa ? 'r' : 'q']}, n = ${valores.n}`, valores };
    }

    /** "R$ 1000 a juros compostos de 10% ao mês durante 2 meses" → Juros. */
    static juros(inteiro) {
        const tipo = inteiro.match(/juros\s+(simples|compostos)/i);
        if (!tipo) return null;
        const N = InterpretadorQuestao.NUMERO;
        const capital = inteiro.match(new RegExp(`(?:R\\$\\s*(${N})|capital\\s*(?:de|inicial de)?\\s*(?:R\\$)?\\s*(${N}))`, 'i'));
        const taxa = inteiro.match(new RegExp(`(${N})\\s*%\\s*(?:a\\.?\\s*|ao\\s+)(m[eê]s|ano|dia|m\\b|a\\b)`, 'i'));
        const tempo = inteiro.match(new RegExp(`(${N})\\s*(meses|m[eê]s|anos?|dias?)\\b`, 'i'));
        if (!capital || !taxa || !tempo) return null;
        const periodo = (p) => (/^m/i.test(p) ? 'mes' : /^a/i.test(p) ? 'ano' : 'dia');
        let n = InterpretadorQuestao.valor(tempo[1]);
        const pt = periodo(taxa[2]);
        const pn = periodo(tempo[2]);
        if (pt !== pn) {
            if (pt === 'mes' && pn === 'ano') n *= 12;
            else if (pt === 'ano' && pn === 'mes') n /= 12;
            else return null;
        }
        const valores = { tipo: tipo[1].toLowerCase(), capital: capital[1] || capital[2], taxa: taxa[1], tempo: InterpretadorQuestao.texto(n) };
        return { id: 'juros', tipo: `Juros ${valores.tipo}`, lido: `capital R$ ${valores.capital}, taxa ${valores.taxa}% ao ${pt === 'mes' ? 'mês' : pt}, tempo ${valores.tempo}`, valores };
    }

    /** Dado e moeda: "probabilidade de sair 6 num dado", "sair um número par", "sair cara". */
    static probabilidade(inteiro) {
        const t = inteiro.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        if (!/probabilidade|chance/.test(t)) return null;
        let a = null;
        let b = null;
        if (/\bdado\b/.test(t) && !/dois dados|2 dados/.test(t)) {
            b = 6;
            const maior = t.match(/maior (?:que|do que) (\d)/);
            const menor = t.match(/menor (?:que|do que) (\d)/);
            const numero = t.match(/(?:sair|obter|tirar|face)\s+(?:o\s+)?(?:numero\s+)?(\d)\b/);
            if (/numero par|\bpar\b/.test(t)) a = 3;
            else if (/impar/.test(t)) a = 3;
            else if (/primo/.test(t)) a = 3;
            else if (maior) a = Math.max(0, 6 - Number(maior[1]));
            else if (menor) a = Math.max(0, Math.min(6, Number(menor[1]) - 1));
            else if (numero && Number(numero[1]) >= 1 && Number(numero[1]) <= 6) a = 1;
        } else if (/\bmoeda\b/.test(t) && /\bcara\b|\bcoroa\b/.test(t) && !/duas moedas|2 moedas/.test(t)) {
            a = 1;
            b = 2;
        }
        if (a === null) return null;
        return { id: 'probabilidade', tipo: 'Probabilidade', lido: `${a} caso(s) favorável(is) em ${b}`, valores: { tipo: 'simples', a: String(a), b: String(b), c: '' } };
    }
}
