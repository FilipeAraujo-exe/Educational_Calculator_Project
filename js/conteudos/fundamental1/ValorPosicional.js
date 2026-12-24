/**
 * Valor posicional: quadro de ordens, decomposição e número por extenso.
 * Também mostra antecessor, sucessor e se o número é par ou ímpar (contagem).
 */
class ValorPosicional extends Conteudo {
    static ORDENS = [['unidade', 'unidades'], ['dezena', 'dezenas'], ['centena', 'centenas']];
    static CLASSES = ['', ' de milhar', ' de milhão', ' de bilhão'];
    static DECIMAIS = [
        ['décimo', 'décimos'],
        ['centésimo', 'centésimos'],
        ['milésimo', 'milésimos'],
        ['décimo de milésimo', 'décimos de milésimo'],
        ['centésimo de milésimo', 'centésimos de milésimo'],
        ['milionésimo', 'milionésimos'],
    ];
    static UNIDADES = [
        'zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
        'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove',
    ];
    static DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
    static CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
    static GRUPOS = [['bilhão', 'bilhões'], ['milhão', 'milhões'], ['mil', 'mil'], ['', '']];

    constructor() {
        super({
            id: 'valor-posicional',
            nivel: 1,
            nome: 'Valor posicional e extenso',
            descricao: 'Decomponha um número em unidades, dezenas, centenas… e veja como ele se escreve por extenso.',
            campos: [
                Campo.texto('n', 'Número', '3582,45'),
            ],
            dica: 'Pode digitar com ponto de milhar e vírgula decimal, como 3.582,45.',
        });
    }

    /** Lê o número como texto, para não perder algarismos. */
    lerNumero(texto) {
        let s = String(texto ?? '').trim().replace(/\s+/g, '');

        if (s.includes(',')) {
            s = s.replace(/\./g, '');            // 3.582,45 → 3582,45
        } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
            s = s.replace(/\./g, '');            // 3.582 → 3582
        } else {
            s = s.replace('.', ',');             // 2.5 → 2,5
        }

        if (!/^\d+(,\d+)?$/.test(s)) {
            throw new ErroEntrada('Digite um número positivo, por exemplo 3582 ou 3.582,45.');
        }

        let [inteira, decimal = ''] = s.split(',');
        inteira = inteira.replace(/^0+(?=\d)/, '');
        decimal = decimal.replace(/0+$/, '');

        if (inteira.length > 12) throw new ErroEntrada('Use no máximo 12 algarismos na parte inteira.');
        if (decimal.length > 6) throw new ErroEntrada('Use no máximo 6 casas decimais.');
        return { inteira, decimal };
    }

    calcular(valores) {
        const f = Formatador.numero;
        const { inteira, decimal } = this.lerNumero(valores.n);
        const quadro = [];
        const parcelas = [];
        const ordens = [];

        // Parte inteira: da maior ordem para a menor
        [...inteira].forEach((algarismo, i) => {
            const posicao = inteira.length - 1 - i;
            const d = Number(algarismo);
            const nome = this.nomeDaOrdem(posicao, d === 1 ? 0 : 1);
            const valor = d * 10 ** posicao;
            quadro.push(`<span><b>${algarismo}</b> → ${nome} = ${f(valor)}</span>`);
            if (d) {
                parcelas.push(f(valor));
                ordens.push(`${d} ${nome}`);
            }
        });

        // Parte decimal: décimos, centésimos…
        [...decimal].forEach((algarismo, i) => {
            const d = Number(algarismo);
            const nome = ValorPosicional.DECIMAIS[i][d === 1 ? 0 : 1];
            const valor = d / 10 ** (i + 1);
            quadro.push(`<span><b>${algarismo}</b> → ${nome} = ${f(valor)}</span>`);
            if (d) {
                parcelas.push(f(valor));
                ordens.push(`${d} ${nome}`);
            }
        });

        const numero = this.formatar(inteira, decimal);
        const resultado = new Resultado(`<mark>${numero}</mark> = ${parcelas.join(' + ') || '0'}`)
            .passo(`Quadro de ordens (cada algarismo vale conforme a posição):<div class="tabela">${quadro.join('')}</div>`)
            .passo(`Decomposição: ${numero} = ${parcelas.join(' + ') || '0'}`)
            .passo(`Por ordens: ${ordens.join(' + ') || 'zero'}`)
            .passo(`Por extenso: <b>${this.extensoCompleto(inteira, decimal)}</b>`);

        if (!decimal) {
            const n = Number(inteira);
            if (n > 0) {
                resultado.passo(`Antecessor: ${f(n - 1)} &nbsp; Sucessor: ${f(n + 1)}`);
            } else {
                resultado.passo(`Sucessor: ${f(n + 1)}`);
            }
            resultado.passo(`${f(n)} é ${n % 2 ? 'ímpar (termina em 1, 3, 5, 7 ou 9)' : 'par (termina em 0, 2, 4, 6 ou 8)'}.`);
        }
        return resultado;
    }

    nomeDaOrdem(posicao, plural) {
        return ValorPosicional.ORDENS[posicao % 3][plural] + ValorPosicional.CLASSES[Math.floor(posicao / 3)];
    }

    formatar(inteira, decimal) {
        const comPontos = inteira.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        return decimal ? `${comPontos},${decimal}` : comPontos;
    }

    /* ---------- Escrita por extenso ---------- */

    static ate999(n) {
        if (n === 100) return 'cem';
        const partes = [];
        const centena = Math.floor(n / 100);
        const resto = n % 100;

        if (centena) partes.push(ValorPosicional.CENTENAS[centena]);
        if (resto) {
            if (resto < 20) {
                partes.push(ValorPosicional.UNIDADES[resto]);
            } else {
                const dezena = Math.floor(resto / 10);
                const unidade = resto % 10;
                partes.push(unidade
                    ? `${ValorPosicional.DEZENAS[dezena]} e ${ValorPosicional.UNIDADES[unidade]}`
                    : ValorPosicional.DEZENAS[dezena]);
            }
        }
        return partes.join(' e ');
    }

    static extenso(n) {
        if (n === 0) return 'zero';

        const grupos = [
            Math.floor(n / 1e9) % 1000,
            Math.floor(n / 1e6) % 1000,
            Math.floor(n / 1e3) % 1000,
            n % 1000,
        ];

        const partes = [];
        grupos.forEach((g, i) => {
            if (!g) return;
            const [singular, plural] = ValorPosicional.GRUPOS[i];
            let texto;
            if (i === 2) texto = g === 1 ? 'mil' : `${ValorPosicional.ate999(g)} mil`;
            else if (i === 3) texto = ValorPosicional.ate999(g);
            else texto = `${ValorPosicional.ate999(g)} ${g === 1 ? singular : plural}`;
            partes.push({ texto, g });
        });

        // Usa "e" antes do último grupo quando ele é menor que 100 ou uma centena exata.
        return partes
            .map((parte, i) => {
                if (i === 0) return parte.texto;
                const ultimo = i === partes.length - 1;
                const usaE = ultimo && (parte.g < 100 || parte.g % 100 === 0);
                return (usaE ? ' e ' : ' ') + parte.texto;
            })
            .join('');
    }

    extensoCompleto(inteira, decimal) {
        const n = Number(inteira);
        if (!decimal) return ValorPosicional.extenso(n);

        const d = Number(decimal);
        const nomeDecimal = ValorPosicional.DECIMAIS[decimal.length - 1][d === 1 ? 0 : 1];
        const textoDecimal = `${ValorPosicional.extenso(d)} ${nomeDecimal}`;
        if (n === 0) return textoDecimal;
        return `${ValorPosicional.extenso(n)} ${n === 1 ? 'inteiro' : 'inteiros'} e ${textoDecimal}`;
    }
}
