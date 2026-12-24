/**
 * IMC (índice de massa corporal) = massa ÷ altura².
 * A tabela de classificação vale para adultos; para crianças e
 * adolescentes o IMC é comparado com as curvas de crescimento.
 */
class Imc extends Conteudo {
    /** Faixas da OMS para adultos: [limite superior, classificação]. */
    static FAIXAS = [
        [18.5, 'Baixo peso'],
        [25, 'Peso normal'],
        [30, 'Sobrepeso'],
        [35, 'Obesidade grau I'],
        [40, 'Obesidade grau II'],
        [Infinity, 'Obesidade grau III'],
    ];

    constructor() {
        super({
            id: 'imc',
            nivel: 2,
            nome: 'IMC (índice de massa corporal)',
            descricao: 'Calcule o IMC = massa ÷ altura² e veja a faixa de classificação para adultos.',
            campos: [
                Campo.numero('massa', 'Massa (kg)', '70', { positivo: true }),
                Campo.numero('altura', 'Altura (m ou cm)', '1,75', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const massa = Leitor.numero(valores.massa, 'Massa');
        let altura = Leitor.numero(valores.altura, 'Altura');
        if (massa <= 0 || altura <= 0) throw new ErroEntrada('A massa e a altura devem ser maiores que zero.');

        const resultado = new Resultado();
        // Quem digita 175 quer dizer 175 cm.
        if (altura > 3) {
            resultado.passo(`A altura foi digitada em centímetros: ${f(altura)} cm ÷ 100 = ${f(altura / 100)} m`);
            altura /= 100;
        }
        if (altura > 3 || altura < 0.3) throw new ErroEntrada('Confira a altura: use metros (1,75) ou centímetros (175).');

        const quadrado = altura * altura;
        const imc = massa / quadrado;
        const indice = Imc.FAIXAS.findIndex(([limite]) => imc < limite);
        const faixa = Imc.FAIXAS[indice][1];

        const tabela = Imc.FAIXAS.map(([limite, nome], i) => {
            const inicio = i === 0 ? 'menos de 18,5' : limite === Infinity ? '40 ou mais' : `${f(Imc.FAIXAS[i - 1][0])} a ${f(limite - 0.1)}`;
            const texto = `${inicio}: ${nome}`;
            return `<span>${i === indice ? `<b>${texto} ←</b>` : texto}</span>`;
        });

        return resultado
            .passo(`altura² = ${f(altura)} × ${f(altura)} = ${f(quadrado)}`)
            .passo(`IMC = massa ÷ altura² = ${f(massa)} ÷ ${f(quadrado)} = <b>${f(imc)}</b>`)
            .passo(`Faixas para adultos (OMS):<div class="tabela">${tabela.join('')}</div>`)
            .passo('Para crianças e adolescentes, o IMC é comparado com as curvas de crescimento por idade e sexo, e não com esta tabela. O IMC é só uma estimativa: quem avalia a saúde é o profissional de saúde.', null)
            .definirResposta(`IMC ≅ <mark>${f(Math.round(imc * 10) / 10)}</mark> · ${faixa} (para adultos)`);
    }
}
