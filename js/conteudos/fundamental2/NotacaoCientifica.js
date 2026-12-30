/**
 * Notação científica: de número comum para a × 10ⁿ e de volta.
 */
class NotacaoCientifica extends Conteudo {
    constructor() {
        super({
            id: 'notacao-cientifica',
            nivel: 2,
            nome: 'Notação científica',
            descricao: 'Escreva números muito grandes ou muito pequenos na forma a × 10ⁿ, e o contrário, com a ordem de grandeza e os algarismos significativos.',
            campos: [
                Campo.selecao('tipo', 'O que você quer fazer?', [
                    ['para', 'número comum → científica'],
                    ['de', 'científica → número comum'],
                ], 'para'),
                Campo.texto('n', 'Número', '0,00045'),
                Campo.numero('a', 'Número a (entre 1 e 10)', '3,2'),
                Campo.numero('e', 'Expoente de 10', '5'),
            ],
        });
    }

    rotulos(valores) {
        return valores.tipo === 'para'
            ? { n: 'Número', a: null, e: null }
            : { n: null, a: 'Número a (entre 1 e 10)', e: 'Expoente de 10' };
    }

    calcular(valores) {
        return valores.tipo === 'para' ? this.paraNotacao(valores.n) : this.deNotacao(valores.a, valores.e);
    }

    paraNotacao(texto) {
        const x = Leitor.numero(texto, 'Número');
        if (x === 0) throw new ErroEntrada('O zero não precisa de notação científica.');

        let expoente = Math.floor(Math.log10(Math.abs(x)));
        let mantissa = Math.round((x / 10 ** expoente) * 1e10) / 1e10;
        if (Math.abs(mantissa) >= 10) {
            mantissa /= 10;
            expoente++;
        }

        const original = Formatador.escapar(String(texto).trim());
        const resultado = new Resultado(`${original} = <mark>${Formatador.exato(mantissa)} × 10<sup>${expoente}</sup></mark>`)
            .passo('A notação científica tem a forma a × 10ⁿ, com a entre 1 e 10 (1 ≤ a < 10).')
            .passo(`Coloque a vírgula logo depois do primeiro algarismo diferente de zero: a = ${Formatador.exato(mantissa)}`);

        if (expoente === 0) {
            resultado.passo('A vírgula não precisou andar, então o expoente é 0.');
        } else if (expoente > 0) {
            resultado.passo(`A vírgula andou ${expoente} casa(s) para a <b>esquerda</b>: o número era grande, o expoente é positivo (${expoente}).`);
        } else {
            resultado.passo(`A vírgula andou ${-expoente} casa(s) para a <b>direita</b>: o número era pequeno, o expoente é negativo (${expoente}).`);
        }

        // Ordem de grandeza: a potência de 10 mais próxima (se a ≥ √10 ≅ 3,16, sobe uma)
        const ordem = Math.abs(mantissa) >= Math.sqrt(10) ? expoente + 1 : expoente;
        resultado.passo(`Ordem de grandeza: compare a = ${Formatador.exato(Math.abs(mantissa))} com √10 ≅ 3,16. ` +
            (ordem > expoente ? `Como a ≥ 3,16, a ordem sobe um: <b>10<sup>${ordem}</sup></b>.` : `Como a < 3,16, a ordem fica <b>10<sup>${ordem}</sup></b>.`));

        const significativos = NotacaoCientifica.significativos(texto);
        if (significativos) {
            resultado.passo(`Algarismos significativos: ${significativos}. Zeros à esquerda não contam; zeros entre algarismos e no fim, depois da vírgula, contam.`);
        }

        return resultado.passo(`Resposta: ${Formatador.exato(mantissa)} × 10<sup>${expoente}</sup> (ordem de grandeza 10<sup>${ordem}</sup>)`);
    }

    /** Conta os algarismos significativos do número como foi digitado ("0,00450" → 3). */
    static significativos(texto) {
        const s = Leitor.normalizar(texto).replace(/^[-+]/, '');
        if (!/^\d*\.?\d*$/.test(s)) return 0;
        const algarismos = s.replace('.', '').replace(/^0+/, '');
        // Sem vírgula, os zeros do fim de um inteiro (ex.: 4500) são ambíguos: não contam.
        const conta = s.includes('.') ? algarismos : algarismos.replace(/0+$/, '');
        return conta.length;
    }

    deNotacao(textoA, textoE) {
        const a = Leitor.numero(textoA, 'Número a');
        const n = Leitor.inteiro(textoE, 'Expoente de 10');
        if (Math.abs(n) > 30) throw new ErroEntrada('Use um expoente entre −30 e 30.');

        const decimal = this.deslocarVirgula(a, n);
        const resultado = new Resultado(`${Formatador.exato(a)} × 10<sup>${n}</sup> = <mark>${decimal}</mark>`);

        if (Math.abs(a) < 1 || Math.abs(a) >= 10) {
            resultado.passo(`Atenção: em notação científica o número a deveria estar entre 1 e 10, mas o cálculo funciona mesmo assim.`);
        }
        if (n > 0) {
            resultado.passo(`Expoente positivo: ande a vírgula ${n} casa(s) para a <b>direita</b> (o número fica maior), completando com zeros.`);
        } else if (n < 0) {
            resultado.passo(`Expoente negativo: ande a vírgula ${-n} casa(s) para a <b>esquerda</b> (o número fica menor), completando com zeros.`);
        } else {
            resultado.passo('10⁰ = 1, então o número não muda.');
        }
        return resultado.passo(`${Formatador.exato(a)} × 10<sup>${n}</sup> = <b>${decimal}</b>`);
    }

    /** Desloca a vírgula trabalhando com texto, para não perder algarismos. */
    deslocarVirgula(a, n) {
        const sinal = a < 0 ? '−' : '';
        const [inteira, decimal = ''] = String(Math.abs(a)).split('.');
        const algarismos = inteira + decimal;
        const posicao = inteira.length + n;
        let parteInteira;
        let parteDecimal;

        if (posicao <= 0) {
            parteInteira = '0';
            parteDecimal = '0'.repeat(-posicao) + algarismos;
        } else if (posicao >= algarismos.length) {
            parteInteira = algarismos + '0'.repeat(posicao - algarismos.length);
            parteDecimal = '';
        } else {
            parteInteira = algarismos.slice(0, posicao);
            parteDecimal = algarismos.slice(posicao);
        }

        parteInteira = parteInteira.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        parteDecimal = parteDecimal.replace(/0+$/, '');
        return sinal + parteInteira + (parteDecimal ? ',' + parteDecimal : '');
    }
}
