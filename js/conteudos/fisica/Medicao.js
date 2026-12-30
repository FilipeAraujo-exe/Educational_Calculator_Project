/**
 * Física 1 · Mecânica: medição — prefixos do SI, algarismos significativos e arredondamento.
 */
class Medicao extends Conteudo {
    static PREFIXOS = [
        ['T', 12, 'tera'], ['G', 9, 'giga'], ['M', 6, 'mega'], ['k', 3, 'quilo'], ['h', 2, 'hecto'], ['da', 1, 'deca'],
        ['', 0, 'sem prefixo'], ['d', -1, 'deci'], ['c', -2, 'centi'], ['m', -3, 'mili'], ['μ', -6, 'micro'], ['n', -9, 'nano'], ['p', -12, 'pico'],
    ];

    constructor() {
        const opcoes = Medicao.PREFIXOS.map(([simbolo, expoente, nome]) => [simbolo || 'nenhum', `${simbolo ? `${simbolo} (${nome})` : nome} · 10^${expoente}`]);
        super({
            id: 'medicao',
            area: 'fisica',
            nivel: 1,
            nome: 'Medição (prefixos e algarismos significativos)',
            descricao: 'Conversão entre prefixos do SI (quilo, mili, micro, nano...), contagem de algarismos significativos e arredondamento em notação científica.',
            dica: 'Ex.: 3,5 km em m; 250 nm em μm. Para os algarismos significativos, digite o número como foi medido (0,00450 tem 3).',
            campos: [
                Campo.selecao('tipo', 'O que fazer', [
                    ['prefixo', 'converter prefixos do SI'],
                    ['significativos', 'contar algarismos significativos'],
                    ['arredondar', 'arredondar para N algarismos significativos'],
                ], 'prefixo'),
                Campo.numero('valor', 'Valor', '3,5'),
                Campo.selecao('de', 'De', opcoes, 'k'),
                Campo.selecao('para', 'Para', opcoes, 'nenhum'),
                Campo.texto('unidade', 'Unidade (opcional)', 'm'),
                Campo.texto('medida', 'Número medido', '0,004560'),
                Campo.numero('n', 'Quantos algarismos significativos', '2', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        const t = valores.tipo;
        return {
            tipo: 'O que fazer',
            valor: t === 'prefixo' ? 'Valor' : null,
            de: t === 'prefixo' ? 'De' : null,
            para: t === 'prefixo' ? 'Para' : null,
            unidade: t === 'prefixo' ? 'Unidade (opcional)' : null,
            medida: t === 'prefixo' ? null : 'Número medido',
            n: t === 'arredondar' ? 'Quantos algarismos significativos' : null,
        };
    }

    formulas(valores) {
        if (valores.tipo === 'prefixo') {
            return ['valor novo = valor × 10^(expoente de origem − expoente de destino)', 'T 10¹² · G 10⁹ · M 10⁶ · k 10³ · m 10⁻³ · μ 10⁻⁶ · n 10⁻⁹ · p 10⁻¹²'];
        }
        return ['Zeros à esquerda não contam: 0,0045 tem 2', 'Zeros entre algarismos contam: 1,005 tem 4', 'Zeros à direita depois da vírgula contam: 2,50 tem 3', 'Em contas: o resultado fica com a precisão do dado menos preciso'];
    }

    static prefixo(chave) {
        return Medicao.PREFIXOS.find(([simbolo]) => (simbolo || 'nenhum') === chave) || Medicao.PREFIXOS[6];
    }

    /** Algarismos significativos de um número escrito: devolve { quantos, digitos, expoente, ambiguo }. */
    static contar(texto) {
        let s = String(texto || '').trim().replace(/\s+/g, '').replace(/[−–-]/, '').replace(/^\+/, '');
        let expoente = 0;
        const potencia = s.match(/^(.*?)(?:[×xX*·]10\^?|e)\(?([-−+]?\d+)\)?$/);
        if (potencia) {
            s = potencia[1];
            expoente = Number(potencia[2].replace('−', '-'));
        }
        // Ponto com grupos de três é milhar (1.500); vírgula é decimal.
        if (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(s)) s = s.replace(/\./g, '');
        s = s.replace('.', ',');
        if (!/^(\d+,?\d*|,\d+)$/.test(s)) throw new ErroEntrada('Digite um número, como 0,00450 ou 4,50 × 10^-3.');
        const [inteira, decimal = ''] = s.split(',');
        const temVirgula = s.includes(',');
        const todos = (inteira + decimal).replace(/^0+/, '');
        if (!todos.replace(/0/g, '')) throw new ErroEntrada('O zero sozinho não tem algarismos significativos definidos.');
        let digitos = todos;
        let ambiguo = false;
        if (!temVirgula && /0$/.test(digitos)) {
            ambiguo = true;
            digitos = digitos.replace(/0+$/, '');
        }
        // Posição do primeiro algarismo significativo, para a notação científica.
        const valor = Number(`${inteira || '0'}.${decimal || '0'}`) * 10 ** expoente;
        return { quantos: digitos.length, digitos, valor, ambiguo };
    }

    calcular(valores) {
        const f = Formatador.numero;
        const resultado = new Resultado();

        if (valores.tipo === 'prefixo') {
            const valor = Leitor.numero(valores.valor, 'Valor');
            const [sDe, eDe, nDe] = Medicao.prefixo(valores.de);
            const [sPara, ePara, nPara] = Medicao.prefixo(valores.para);
            const unidade = Formatador.escapar(String(valores.unidade || '').trim());
            const salto = eDe - ePara;
            const novo = valor * 10 ** salto;
            const texto = (n, simbolo) => `${CalculadoraDeFormulas.numero(n)} ${simbolo}${unidade}`.trim();
            resultado
                .passo(`${sDe || 'Sem prefixo'} = 10<sup>${eDe}</sup> (${nDe}); ${sPara || 'sem prefixo'} = 10<sup>${ePara}</sup> (${nPara})`)
                .passo(`Multiplique por 10<sup>${eDe} − (${ePara})</sup> = 10<sup>${salto}</sup>: ${f(valor)} × 10<sup>${salto}</sup> = <b>${CalculadoraDeFormulas.numero(novo)}</b>`)
                .passo(`${salto > 0 ? 'Indo para uma unidade menor, o número aumenta' : salto < 0 ? 'Indo para uma unidade maior, o número diminui' : 'Mesmo prefixo: nada muda'}.`, null);
            return resultado.definirResposta(`${texto(valor, sDe)} = <mark>${texto(novo, sPara)}</mark>`);
        }

        const { quantos, digitos, valor, ambiguo } = Medicao.contar(valores.medida);
        if (valores.tipo === 'significativos') {
            resultado.passo(`Algarismos significativos: ${digitos.split('').join(' ')} → <b>${quantos}</b>`);
            if (ambiguo) resultado.passo('Zeros no fim de um número inteiro são ambíguos (podem ou não ser significativos). Para deixar claro, use notação científica.', null);
            const cientifica = valor.toExponential(Math.max(0, quantos - 1)).replace('.', ',');
            const [mantissa, exp] = cientifica.split('e');
            resultado.passo(`Em notação científica, com ${quantos} algarismos: ${mantissa} × 10<sup>${Number(exp)}</sup>`);
            return resultado.definirResposta(`<mark>${quantos}</mark> algarismo${quantos === 1 ? '' : 's'} significativo${quantos === 1 ? '' : 's'}`);
        }

        const n = Leitor.inteiro(valores.n, 'Quantos algarismos significativos');
        if (n < 1 || n > 15) throw new ErroEntrada('Escolha de 1 a 15 algarismos significativos.');
        const [mantissa, exp] = valor.toExponential(n - 1).split('e');
        const arredondado = Number(valor.toPrecision(n));
        resultado
            .passo(`O número tem ${quantos} algarismos significativos; ficamos com os ${n} primeiros e arredondamos pelo seguinte (5 ou mais: sobe).`)
            .passo(`Resultado: ${mantissa.replace('.', ',')} × 10<sup>${Number(exp)}</sup> = <b>${Formatador.exato(arredondado)}</b>`);
        return resultado.definirResposta(`<mark>${mantissa.replace('.', ',')} × 10<sup>${Number(exp)}</sup></mark>`);
    }
}
