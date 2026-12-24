/**
 * Fração geratriz de uma dízima periódica. Ex.: 0,1666… = 1/6.
 */
class FracaoGeratriz extends Conteudo {
    constructor() {
        super({
            id: 'dizima',
            nivel: 2,
            nome: 'Dízima periódica',
            descricao: 'Descubra a fração geratriz de uma dízima periódica, como 0,333… = 1/3.',
            campos: [
                Campo.texto('inteira', 'Parte inteira', '0'),
                Campo.texto('ante', 'Depois da vírgula, o que NÃO se repete', '1'),
                Campo.texto('periodo', 'Período (o que se repete)', '6'),
            ],
            dica: 'Exemplo: 0,1666… → parte inteira 0, não se repete 1, período 6. Em 0,333… deixe o segundo campo vazio.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const fb = Formatador.fracaoBruta;
        const textoInteira = String(valores.inteira ?? '').trim().replace('−', '-') || '0';
        const ante = String(valores.ante ?? '').trim();
        const periodo = String(valores.periodo ?? '').trim();

        if (!/^-?\d+$/.test(textoInteira)) throw new ErroEntrada('A parte inteira deve ser um número inteiro, como 0 ou 2.');
        if (!/^\d*$/.test(ante)) throw new ErroEntrada('A parte que não se repete deve ter só algarismos (ou ficar vazia).');
        if (!/^\d+$/.test(periodo)) throw new ErroEntrada('Digite o período: os algarismos que se repetem.');
        if (ante.length + periodo.length > 10) throw new ErroEntrada('Use no máximo 10 algarismos depois da vírgula.');

        const negativo = textoInteira.startsWith('-');
        const inteira = Math.abs(Number(textoInteira));
        const dizima = `${negativo ? '−' : ''}${inteira},${ante}<span class="periodo">${periodo}</span>…`;
        const repetida = `${negativo ? '−' : ''}${inteira},${ante}${periodo.repeat(3)}…`;

        // Regra prática da fração geratriz
        const numerador = Number(ante + periodo) - Number(ante || '0');
        const denominador = Number('9'.repeat(periodo.length) + '0'.repeat(ante.length));

        const resultado = new Resultado()
            .passo(`Dízima: ${repetida} (o traço em cima marca o período: ${dizima})`)
            .passo(
                `Numerador: junte o que não se repete com o período e subtraia o que não se repete: ` +
                `${ante + periodo} − ${ante || '0'} = ${f(numerador)}`
            )
            .passo(
                `Denominador: um 9 para cada algarismo do período (${periodo.length}) ` +
                `e um 0 para cada algarismo que não se repete (${ante.length}): ${denominador}`
            );

        const [sn, sd] = Matematica.simplificar(numerador, denominador);
        resultado.passo(`Parte depois da vírgula: ${fb(numerador, denominador)}${sn !== numerador ? ` = ${Formatador.fracao(numerador, denominador)} (simplificada)` : ''}`);

        let totalN = sn;
        if (inteira) {
            totalN = inteira * sd + sn;
            resultado.passo(`Some a parte inteira: ${inteira} + ${Formatador.fracao(sn, sd)} = ${fb(inteira * sd, sd)} + ${fb(sn, sd)} = ${Formatador.fracao(totalN, sd)}`);
        }
        if (negativo) totalN = -totalN;

        const final = Formatador.fracao(totalN, sd);
        return resultado
            .passo(`Confira: ${f(totalN)} ÷ ${f(sd)} ≅ ${f(totalN / sd)}`)
            .definirResposta(`${dizima} = <mark>${final}</mark>`);
    }
}
