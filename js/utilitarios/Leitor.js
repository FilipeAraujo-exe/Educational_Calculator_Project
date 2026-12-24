/**
 * Lê e valida o que o aluno digitou nos campos.
 * Aceita vírgula decimal (2,5), frações (3/4) e o sinal "−".
 */
class Leitor {
    /**
     * Passa um número escrito no padrão brasileiro para o padrão do JavaScript:
     *   "2,5" → "2.5"   "1.000" → "1000"   "1.234,56" → "1234.56"   "−3" → "-3"
     * Ponto sozinho com grupos de 3 algarismos é separador de milhar (1.500 = mil e quinhentos);
     * nos outros casos ele é vírgula decimal (2.5 = 2,5).
     */
    static normalizar(texto) {
        let s = String(texto ?? '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-');
        if (s.includes(',')) {
            s = s.replace(/\./g, '').replace(',', '.');
        } else if (/^[-+]?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) {
            s = s.replace(/\./g, '');
        }
        return s;
    }

    /** Converte o texto em número. Lança ErroEntrada se não for válido. */
    static numero(valor, rotulo) {
        const texto = Leitor.normalizar(valor);

        const fracao = texto.match(/^([-+]?\d+)\/(\d+)$/);
        if (fracao) {
            if (Number(fracao[2]) === 0) {
                throw new ErroEntrada(`Em “${rotulo}” o denominador não pode ser zero.`);
            }
            return Number(fracao[1]) / Number(fracao[2]);
        }

        if (texto === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(texto)) {
            throw new ErroEntrada(`Preencha “${rotulo}” com um número.`);
        }
        return Number(texto);
    }

    /** Converte o texto em número inteiro. */
    static inteiro(valor, rotulo) {
        const n = Leitor.numero(valor, rotulo);
        if (!Number.isInteger(n)) {
            throw new ErroEntrada(`“${rotulo}” precisa ser um número inteiro.`);
        }
        return n;
    }

    /** Verdadeiro se o campo estiver em branco. */
    static vazio(valor) {
        return String(valor ?? '').trim() === '';
    }

    /**
     * Lista de números separados por espaço ou ponto e vírgula.
     * Vírgula seguida de espaço também separa ("2, 4, 6").
     */
    static lista(texto, rotulo) {
        texto = String(texto || '').trim();
        if (!texto) {
            throw new ErroEntrada(`Digite os números em “${rotulo}”.`);
        }
        const partes = texto.includes(';')
            ? texto.split(';')
            : texto.replace(/,\s+/g, ' ').split(/\s+/);

        return partes
            .map((parte) => parte.trim())
            .filter(Boolean)
            .map((parte) => Leitor.numero(parte, rotulo));
    }

    /** Lê uma fração ("3/4") ou um decimal ("0,75") e devolve [numerador, denominador]. */
    static fracao(texto, rotulo) {
        texto = String(texto || '').trim().replace(/\s+/g, '').replace('−', '-');
        if (!texto) {
            throw new ErroEntrada(`Digite a fração em “${rotulo}”.`);
        }

        const partes = texto.match(/^([-+]?\d+)\/([-+]?\d+)$/);
        if (partes) {
            const numerador = Number(partes[1]);
            const denominador = Number(partes[2]);
            if (denominador === 0) {
                throw new ErroEntrada(`Em “${rotulo}” o denominador não pode ser zero.`);
            }
            return denominador < 0 ? [-numerador, -denominador] : [numerador, denominador];
        }

        // Decimal: 0,75 → 75/100
        const valor = Leitor.numero(texto, rotulo);
        const casas = (Leitor.normalizar(texto).split('.')[1] || '').length;
        const denominador = 10 ** casas;
        return [Math.round(valor * denominador), denominador];
    }
}
