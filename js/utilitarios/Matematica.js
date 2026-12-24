/**
 * Funções matemáticas de apoio usadas por vários conteúdos.
 */
class Matematica {
    /** Máximo divisor comum (algoritmo de Euclides). */
    static mdc(a, b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b) {
            [a, b] = [b, a % b];
        }
        return a;
    }

    /** Mínimo múltiplo comum. */
    static mmc(a, b) {
        return (a / Matematica.mdc(a, b)) * b;
    }

    /** Lista de fatores primos de n. Ex.: 12 → [2, 2, 3]. */
    static fatorar(n) {
        const fatores = [];
        for (let primo = 2; primo * primo <= n; primo++) {
            while (n % primo === 0) {
                fatores.push(primo);
                n /= primo;
            }
        }
        if (n > 1) {
            fatores.push(n);
        }
        return fatores;
    }

    /** Agrupa fatores repetidos em pares [base, expoente]. Ex.: [2, 2, 3] → [[2, 2], [3, 1]]. */
    static agruparPotencias(fatores) {
        const contagem = new Map();
        for (const fator of fatores) {
            contagem.set(fator, (contagem.get(fator) || 0) + 1);
        }
        return [...contagem];
    }

    /** Fatorial de n. */
    static fatorial(n) {
        let resultado = 1;
        for (let i = 2; i <= n; i++) {
            resultado *= i;
        }
        return resultado;
    }

    /** Simplifica a fração n/d, deixando o sinal no numerador. */
    static simplificar(n, d) {
        if (d < 0) {
            n = -n;
            d = -d;
        }
        const divisor = Matematica.mdc(n, d) || 1;
        return [n / divisor, d / divisor];
    }

    /**
     * Raiz quadrada simplificada de um inteiro: √45 = 3√5 → { fora: 3, dentro: 5 }.
     */
    static simplificarRaiz(n) {
        let fora = 1;
        let dentro = n;
        for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) {
            if (dentro % (k * k) === 0) {
                fora = k;
                dentro = n / (k * k);
                break;
            }
        }
        return { fora, dentro };
    }

    /** Verdadeiro se todos os números forem inteiros. */
    static saoInteiros(...numeros) {
        return numeros.every(Number.isInteger);
    }
}
