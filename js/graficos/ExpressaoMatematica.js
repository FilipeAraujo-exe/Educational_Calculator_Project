/**
 * Lê uma expressão com letras (x, y, t, parâmetros como a, b, k) e a transforma
 * numa função que o JavaScript consegue calcular rápido, milhares de vezes por desenho.
 *
 * Entende o jeito que se escreve na escola:
 *   2x² − 3x + 1     sen(x)     √(x + 1)     |x − 2|     3(x + 1)     2,5x
 *   π, e, log, ln, raiz, tg, arcsen...   e multiplicação sem sinal (2x, ax, 3(x+1)).
 *
 * Uso:
 *   const f = new ExpressaoMatematica('a·x² + 1');
 *   f.avaliar({ x: 2, a: 3 })  // 13
 *   f.variaveis                // Set { 'a', 'x' }
 */
class ExpressaoMatematica {
    /** Funções conhecidas (nome → conta). Os nomes mais longos são procurados primeiro. */
    static FUNCOES = {
        arcsen: Math.asin, arcsin: Math.asin, asen: Math.asin, asin: Math.asin,
        arccos: Math.acos, acos: Math.acos,
        arctg: Math.atan, arctan: Math.atan, atg: Math.atan, atan: Math.atan,
        sen: Math.sin, sin: Math.sin, cos: Math.cos, tg: Math.tan, tan: Math.tan,
        cotg: (v) => 1 / Math.tan(v), sec: (v) => 1 / Math.cos(v), cossec: (v) => 1 / Math.sin(v),
        raiz: Math.sqrt, sqrt: Math.sqrt, cbrt: Math.cbrt,
        log: Math.log10, ln: Math.log, exp: Math.exp, abs: Math.abs,
    };

    static CONSTANTES = { pi: Math.PI, e: Math.E };

    constructor(texto) {
        this.texto = String(texto ?? '');
        this.variaveis = new Set();
        this.tokens = ExpressaoMatematica.separar(this.texto);
        this.posicao = 0;
        this.dentroDeModulo = 0;
        if (!this.tokens.length) throw new ErroEntrada('Escreva uma expressão.');
        const no = this.expressao();
        if (this.posicao < this.tokens.length) {
            throw new ErroEntrada(`Não entendi o trecho "${Formatador.escapar(this.tokens[this.posicao].texto)}".`);
        }
        this.avaliar = no;
    }

    /* ---------- 1. Separar em pedaços (números, letras, sinais) ---------- */

    /** Troca os símbolos da escola pelos que o leitor usa. */
    static normalizar(texto) {
        return String(texto)
            .replace(/[−–—]/g, '-')
            .replace(/[×·∙⋅]/g, '*')
            .replace(/÷/g, '/')
            .replace(/²/g, '^2')
            .replace(/³/g, '^3')
            .replace(/π/g, 'pi')
            .replace(/√/g, ' raiz ')
            .replace(/∛/g, ' cbrt ')
            .replace(/[[{]/g, '(')
            .replace(/[\]}]/g, ')');
    }

    static separar(texto) {
        const s = ExpressaoMatematica.normalizar(texto);
        const tokens = [];
        const nomes = Object.keys({ ...ExpressaoMatematica.FUNCOES, ...ExpressaoMatematica.CONSTANTES })
            .sort((a, b) => b.length - a.length);
        let i = 0;
        while (i < s.length) {
            const c = s[i];
            if (/\s/.test(c)) {
                i++;
            } else if (/[\d.]/.test(c) || (c === ',' && /\d/.test(s[i + 1] || '') && /\d/.test(s[i - 1] || ''))) {
                // Número: 2,5 (vírgula decimal, sem espaço) ou 2.5
                let fim = i;
                while (fim < s.length && (/[\d.]/.test(s[fim]) || (s[fim] === ',' && /\d/.test(s[fim + 1] || '')))) fim++;
                const bruto = s.slice(i, fim);
                const valor = Number(bruto.replace(',', '.'));
                if (!isFinite(valor)) throw new ErroEntrada(`Número inválido: ${Formatador.escapar(bruto)}`);
                tokens.push({ tipo: 'numero', valor, texto: bruto });
                i = fim;
            } else if (/[a-zA-ZÀ-ÿ_]/.test(c)) {
                // Letras: primeiro procura nomes de funções e constantes; o resto vira letras soltas (ax = a·x).
                let fim = i;
                // Números só entram na palavra em log_2, log_10...
                while (fim < s.length && (/[a-zA-ZÀ-ÿ_]/.test(s[fim]) || (/\d/.test(s[fim]) && /log_\d*$/i.test(s.slice(i, fim))))) fim++;
                const palavra = s.slice(i, fim).toLowerCase();
                let j = 0;
                while (j < palavra.length) {
                    // log_2 (logaritmo na base 2)
                    const base = palavra.slice(j).match(/^log_(\d+)/);
                    if (base) {
                        tokens.push({ tipo: 'funcao', nome: 'log', base: Number(base[1]), texto: base[0] });
                        j += base[0].length;
                        continue;
                    }
                    const nome = nomes.find((n) => palavra.startsWith(n, j));
                    if (nome) {
                        const tipo = nome in ExpressaoMatematica.FUNCOES ? 'funcao' : 'constante';
                        tokens.push({ tipo, nome, texto: nome });
                        j += nome.length;
                    } else {
                        const letra = palavra[j];
                        if (!/[a-z]/.test(letra)) throw new ErroEntrada(`Não entendi a letra "${Formatador.escapar(letra)}".`);
                        tokens.push({ tipo: 'letra', nome: letra, texto: letra });
                        j++;
                    }
                }
                i = fim;
            } else if ('+-*/^()|!'.includes(c)) {
                tokens.push({ tipo: 'sinal', texto: c });
                i++;
            } else {
                throw new ErroEntrada(`Não entendi o símbolo "${Formatador.escapar(c)}".`);
            }
        }
        return tokens;
    }

    /* ---------- 2. Montar a conta, respeitando a ordem das operações ---------- */

    get atual() {
        return this.tokens[this.posicao];
    }

    eh(texto) {
        const token = this.atual;
        return token && token.tipo === 'sinal' && token.texto === texto;
    }

    pular(texto) {
        if (!this.eh(texto)) {
            throw new ErroEntrada(texto === ')' ? 'Falta fechar um parêntese.' : `Faltou "${texto}" na expressão.`);
        }
        this.posicao++;
    }

    /** Soma e subtração. */
    expressao() {
        let esquerda = this.termo();
        while (this.eh('+') || this.eh('-')) {
            const sinal = this.atual.texto;
            this.posicao++;
            const direita = this.termo();
            const a = esquerda;
            esquerda = sinal === '+' ? (v) => a(v) + direita(v) : (v) => a(v) - direita(v);
        }
        return esquerda;
    }

    /** O próximo pedaço começa algo que pode ser multiplicado sem sinal? (2x, 3(x+1), x sen x) */
    comecaFator() {
        const token = this.atual;
        if (!token) return false;
        if (['numero', 'letra', 'constante', 'funcao'].includes(token.tipo)) return true;
        if (token.tipo === 'sinal' && token.texto === '(') return true;
        // "|" abre um módulo só quando não estamos dentro de outro (aí ele fecha).
        return token.tipo === 'sinal' && token.texto === '|' && this.dentroDeModulo === 0;
    }

    /** Multiplicação e divisão (com ou sem sinal). */
    termo() {
        let esquerda = this.unario();
        for (;;) {
            if (this.eh('*') || this.eh('/')) {
                const sinal = this.atual.texto;
                this.posicao++;
                const direita = this.unario();
                const a = esquerda;
                esquerda = sinal === '*' ? (v) => a(v) * direita(v) : (v) => a(v) / direita(v);
            } else if (this.comecaFator()) {
                const direita = this.potencia();
                const a = esquerda;
                esquerda = (v) => a(v) * direita(v);
            } else {
                return esquerda;
            }
        }
    }

    /** Sinal na frente: −x² = −(x²). */
    unario() {
        if (this.eh('-')) {
            this.posicao++;
            const valor = this.unario();
            return (v) => -valor(v);
        }
        if (this.eh('+')) {
            this.posicao++;
            return this.unario();
        }
        return this.potencia();
    }

    /** Potência, da direita para a esquerda: 2^3^2 = 2^(3^2). */
    potencia() {
        const base = this.fatorial();
        if (this.eh('^')) {
            this.posicao++;
            const expoente = this.unario();
            return (v) => ExpressaoMatematica.elevar(base(v), expoente(v));
        }
        return base;
    }

    /** Potência que aceita base negativa com expoente fracionário de denominador ímpar: (−8)^(1/3) = −2. */
    static elevar(base, expoente) {
        if (base < 0 && !Number.isInteger(expoente)) {
            const inverso = 1 / expoente;
            if (Math.abs(inverso - Math.round(inverso)) < 1e-9 && Math.round(inverso) % 2 !== 0) {
                return -((-base) ** expoente);
            }
        }
        return base ** expoente;
    }

    fatorial() {
        const valor = this.primario();
        if (this.eh('!')) {
            this.posicao++;
            return (v) => ExpressaoMatematica.fatorialDe(valor(v));
        }
        return valor;
    }

    static fatorialDe(n) {
        if (n < 0 || !Number.isInteger(Math.round(n * 1e9) / 1e9) || n > 170) return NaN;
        let resultado = 1;
        for (let i = 2; i <= Math.round(n); i++) resultado *= i;
        return resultado;
    }

    primario() {
        const token = this.atual;
        if (!token) throw new ErroEntrada('A expressão terminou antes da hora. Falta um número ou uma letra.');
        this.posicao++;

        if (token.tipo === 'numero') {
            const valor = token.valor;
            return () => valor;
        }
        if (token.tipo === 'constante') {
            const valor = ExpressaoMatematica.CONSTANTES[token.nome];
            return () => valor;
        }
        if (token.tipo === 'letra') {
            const nome = token.nome;
            this.variaveis.add(nome);
            return (v) => v[nome];
        }
        if (token.tipo === 'funcao') {
            const conta = token.base
                ? (valor) => Math.log(valor) / Math.log(token.base)
                : ExpressaoMatematica.FUNCOES[token.nome];
            // sen(x) ou sen x (sem parênteses, vale para a próxima potência: sen x² = sen(x²))
            const argumento = this.potencia();
            return (v) => conta(argumento(v));
        }
        if (token.texto === '(') {
            const dentro = this.expressao();
            this.pular(')');
            return dentro;
        }
        if (token.texto === '|') {
            this.dentroDeModulo++;
            const dentro = this.expressao();
            this.dentroDeModulo--;
            this.pular('|');
            return (v) => Math.abs(dentro(v));
        }
        if (token.texto === ')') throw new ErroEntrada('Tem um parêntese fechando sem ter aberto.');
        throw new ErroEntrada(`Faltou um número antes de "${Formatador.escapar(token.texto)}".`);
    }
}
