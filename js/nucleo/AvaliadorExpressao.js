/**
 * Resolve expressões numéricas uma operação por vez, mostrando cada etapa.
 * Ordem: parênteses mais internos → potência → × e ÷ → + e −.
 */
class AvaliadorExpressao {
    static OPERADORES = '+-*/^';
    static LIMITE_DE_PASSOS = 300;

    constructor(texto) {
        this.tokens = this.separarTokens(String(texto || ''));
    }

    /* ---------- 1. Separar a expressão em números, operadores e parênteses ---------- */

    separarTokens(texto) {
        AvaliadorExpressao.conferirParenteses(texto);
        const s = texto
            .replace(/[×xX]/g, '*')
            .replace(/[÷:]/g, '/')
            .replace(/[−–]/g, '-')
            .replace(/[[{]/g, '(')
            .replace(/[\]}]/g, ')')
            .replace(/\s+/g, '');

        if (!s) {
            throw new ErroEntrada('Digite uma expressão, por exemplo: 2 + 3 × (8 − 5)');
        }

        const tokens = [];
        const ultimo = () => tokens[tokens.length - 1];
        const ehDigito = (c) => /[\d.,]/.test(c || '');
        const vemDepoisDeOperador = () =>
            !tokens.length || ultimo() === '(' || (typeof ultimo() === 'string' && AvaliadorExpressao.OPERADORES.includes(ultimo()));
        const lerNumero = (inicio) => {
            let fim = inicio;
            while (fim < s.length && ehDigito(s[fim])) fim++;
            // Padrão brasileiro: 2,5 é decimal e 1.000 é mil.
            const valor = Number(Leitor.normalizar(s.slice(inicio, fim)));
            if (isNaN(valor)) {
                throw new ErroEntrada(`Número inválido: ${Formatador.escapar(s.slice(inicio, fim))}`);
            }
            return { valor, fim };
        };
        // Multiplicação implícita: 2(3+4) ou (1+2)(3+4)
        const inserirVezesSeNecessario = () => {
            if (ultimo() === ')' || typeof ultimo() === 'number') tokens.push('*');
        };

        let i = 0;
        while (i < s.length) {
            const c = s[i];

            if (ehDigito(c)) {
                const { valor, fim } = lerNumero(i);
                inserirVezesSeNecessario();
                tokens.push(valor);
                i = fim;
            } else if (c === '(') {
                inserirVezesSeNecessario();
                tokens.push('(');
                i++;
            } else if (c === ')') {
                tokens.push(')');
                i++;
            } else if (AvaliadorExpressao.OPERADORES.includes(c)) {
                // Sinal de + ou − no início ou logo após outro operador é sinal do número.
                if ((c === '-' || c === '+') && vemDepoisDeOperador()) {
                    i++;
                    if (c === '+') continue;
                    if (ehDigito(s[i])) {
                        const { valor, fim } = lerNumero(i);
                        // −2^2 deve ser −(2²) = −4, então não junta o sinal antes de potência.
                        if (s[fim] !== '^') {
                            tokens.push(-valor);
                            i = fim;
                            continue;
                        }
                    }
                    tokens.push(-1, '*');
                } else {
                    tokens.push(c);
                    i++;
                }
            } else {
                throw new ErroEntrada(`Não entendi o símbolo “${Formatador.escapar(c)}”. Use números, + − × ÷ ^ e parênteses.`);
            }
        }
        return tokens;
    }

    /** Confere se cada ( [ { fecha com o ) ] } do mesmo tipo, na ordem certa. */
    static conferirParenteses(texto) {
        const pares = { ')': '(', ']': '[', '}': '{' };
        const abertos = [];
        for (const c of texto) {
            if ('([{'.includes(c)) {
                abertos.push(c);
            } else if (c in pares) {
                const aberto = abertos.pop();
                if (!aberto) throw new ErroEntrada(`Tem um “${c}” sem o “${pares[c]}” correspondente.`);
                if (aberto !== pares[c]) throw new ErroEntrada(`O “${aberto}” foi fechado com “${c}”. Feche cada um com o seu par: ( ), [ ] e { }.`);
            }
        }
        if (abertos.length) throw new ErroEntrada(`Falta fechar um “${abertos.pop()}”.`);
    }

    /* ---------- 2. Escrever a expressão atual de forma bonita ---------- */

    paraTexto() {
        const simbolos = { '*': '×', '/': '÷', '-': '−' };
        return this.tokens
            .map((token, i) => {
                if (typeof token === 'number') {
                    const precisaParenteses = token < 0 && i > 0 && this.tokens[i - 1] !== '(';
                    return precisaParenteses ? `(${Formatador.numero(token)})` : Formatador.numero(token);
                }
                return simbolos[token] || token;
            })
            .join(' ')
            .replace(/\( /g, '(')
            .replace(/ \)/g, ')');
    }

    /* ---------- 3. Fazer uma única operação ---------- */

    darUmPasso() {
        const t = this.tokens;

        // Acha os parênteses mais internos: o último "(" antes do primeiro ")".
        let inicio = 0;
        let fim = t.length;
        let abre = -1;
        let achou = false;
        for (let i = 0; i < t.length; i++) {
            if (t[i] === '(') {
                abre = i;
            } else if (t[i] === ')') {
                if (abre < 0) throw new ErroEntrada('Tem um “)” sem o “(” correspondente.');
                inicio = abre + 1;
                fim = i;
                achou = true;
                break;
            }
        }
        if (!achou && abre >= 0) throw new ErroEntrada('Falta fechar um parêntese.');
        if (achou && fim === inicio) throw new ErroEntrada('Há parênteses vazios.');

        // (5) → 5
        if (achou && fim - inicio === 1 && typeof t[inicio] === 'number') {
            t.splice(inicio - 1, 3, t[inicio]);
            return 'Tire os parênteses';
        }

        // Escolhe a operação pela prioridade.
        let k = -1;
        let motivo = '';
        for (let i = fim - 2; i > inicio; i--) {
            if (t[i] === '^') {
                k = i;
                motivo = 'Potência primeiro';
                break;
            }
        }
        if (k < 0) {
            for (let i = inicio + 1; i < fim; i++) {
                if (t[i] === '*' || t[i] === '/') {
                    k = i;
                    motivo = 'Multiplicação e divisão, da esquerda para a direita';
                    break;
                }
            }
        }
        if (k < 0) {
            for (let i = inicio + 1; i < fim; i++) {
                if (t[i] === '+' || t[i] === '-') {
                    k = i;
                    motivo = 'Adição e subtração, da esquerda para a direita';
                    break;
                }
            }
        }
        if (k < 0) throw new ErroEntrada('A expressão está incompleta. Confira os sinais.');

        const a = t[k - 1];
        const b = t[k + 1];
        if (typeof a !== 'number' || typeof b !== 'number') {
            throw new ErroEntrada('Há dois sinais seguidos ou um sinal sobrando.');
        }

        let resultado;
        switch (t[k]) {
            case '+': resultado = a + b; break;
            case '-': resultado = a - b; break;
            case '*': resultado = a * b; break;
            case '/':
                if (b === 0) throw new ErroEntrada('Divisão por zero não existe.');
                resultado = a / b;
                break;
            default: resultado = a ** b;
        }
        resultado = Math.round(resultado * 1e12) / 1e12;
        t.splice(k - 1, 3, resultado);

        return achou ? `${motivo} (dentro dos parênteses)` : motivo;
    }

    /* ---------- 4. Resolver tudo ---------- */

    resolver() {
        const passos = [this.paraTexto()];
        let contador = 0;

        while (this.tokens.length > 1 || this.tokens[0] === '(') {
            if (++contador > AvaliadorExpressao.LIMITE_DE_PASSOS) {
                throw new ErroEntrada('Expressão longa demais.');
            }
            const motivo = this.darUmPasso();
            passos.push(`<small>${motivo}</small><br>= ${this.paraTexto()}`);
        }

        if (typeof this.tokens[0] !== 'number') {
            throw new ErroEntrada('Expressão incompleta.');
        }
        return { valor: this.tokens[0], passos };
    }
}
