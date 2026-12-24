/**
 * Conversão de unidades de medida: comprimento, massa, capacidade, área, tempo,
 * velocidade, temperatura, potência e energia.
 * As unidades da lista mudam conforme a grandeza escolhida.
 * Temperatura é um caso especial: as escalas não começam no mesmo zero,
 * então não basta multiplicar (veja converterTemperatura).
 */
class ConversaoUnidades extends Conteudo {
    /** Cada unidade guarda quanto vale na unidade base (m, g, L, m², s, m/s, W, J). */
    static GRANDEZAS = {
        comprimento: {
            unidades: [['km', 1000], ['hm', 100], ['dam', 10], ['m', 1], ['dm', 0.1], ['cm', 0.01], ['mm', 0.001],
                ['mi', 1609.344, 'milha (mi)'], ['yd', 0.9144, 'jarda (yd)'], ['ft', 0.3048, 'pé (ft)'], ['pol', 0.0254, 'polegada (pol)']],
            de: 'km',
            para: 'm',
            degrau: 10,
        },
        massa: {
            unidades: [['t', 1e6], ['kg', 1000], ['hg', 100], ['dag', 10], ['g', 1], ['dg', 0.1], ['cg', 0.01], ['mg', 0.001],
                ['lb', 453.59237, 'libra (lb)'], ['oz', 28.349523125, 'onça (oz)']],
            de: 'kg',
            para: 'g',
            degrau: 10,
        },
        capacidade: {
            unidades: [['m³', 1000], ['kL', 1000], ['hL', 100], ['daL', 10], ['L', 1], ['dm³', 1], ['dL', 0.1], ['cL', 0.01], ['mL', 0.001], ['cm³', 0.001]],
            de: 'L',
            para: 'mL',
            degrau: 10,
        },
        area: {
            unidades: [['km²', 1e6], ['ha', 1e4], ['hm²', 1e4], ['dam²', 100], ['m²', 1], ['dm²', 0.01], ['cm²', 1e-4], ['mm²', 1e-6]],
            de: 'm²',
            para: 'cm²',
            degrau: 100,
        },
        tempo: {
            unidades: [['semana', 604800], ['dia', 86400], ['h', 3600], ['min', 60], ['s', 1]],
            de: 'h',
            para: 'min',
            degrau: null,
        },
        velocidade: {
            unidades: [['km/h', 1 / 3.6], ['m/s', 1], ['mph', 0.44704, 'mph (milha por hora)'], ['nó', 1852 / 3600]],
            de: 'km/h',
            para: 'm/s',
            degrau: null,
        },
        temperatura: {
            unidades: [['°C', null, '°C (Celsius)'], ['°F', null, '°F (Fahrenheit)'], ['K', null, 'K (Kelvin)']],
            de: '°C',
            para: '°F',
            degrau: null,
        },
        potencia: {
            unidades: [['MW', 1e6], ['kW', 1000], ['W', 1], ['cv', 735.49875, 'cv (cavalo-vapor)'], ['hp', 745.699872, 'hp (horsepower)']],
            de: 'kW',
            para: 'cv',
            degrau: null,
        },
        energia: {
            unidades: [['MWh', 3.6e9], ['kWh', 3.6e6], ['Wh', 3600], ['kJ', 1000], ['J', 1, 'J (joule)'], ['kcal', 4184], ['cal', 4.184, 'cal (caloria)']],
            de: 'kWh',
            para: 'J',
            degrau: null,
        },
    };

    /** Lembretes mostrados no fim do passo a passo de cada grandeza. */
    static LEMBRETES = {
        comprimento: '1 pol = 2,54 cm · 1 pé = 30,48 cm · 1 jarda = 0,9144 m · 1 milha = 1,609344 km',
        massa: '1 lb = 453,59237 g (cerca de 0,4536 kg) · 1 oz = 28,3495 g · 1 lb = 16 oz',
        capacidade: 'Lembre: 1 L = 1 dm³ e 1 mL = 1 cm³. Uma caixa de 1 m³ guarda 1.000 litros.',
        area: 'Na área cada degrau vale 100 (e não 10), porque são duas dimensões. 1 hectare (ha) = 10.000 m².',
        velocidade: 'Atalho: de km/h para m/s divida por 3,6; de m/s para km/h multiplique por 3,6 (1 km/h = 1.000 m ÷ 3.600 s).',
        potencia: '1 cv (cavalo-vapor) = 735,5 W · 1 hp (horsepower) = 745,7 W: são parecidos, mas não iguais.',
        energia: '1 kWh = 1.000 W durante 1 hora = 3.600.000 J · 1 cal = 4,184 J · 1 MWh = 1.000 kWh',
    };

    constructor() {
        const inicial = ConversaoUnidades.GRANDEZAS.comprimento;
        super({
            id: 'unidades',
            nivel: 1,
            nome: 'Conversão de unidades',
            descricao: 'Converta medidas de comprimento (m, km, milha, polegada), massa (kg, libra, onça), volume, área, tempo, velocidade (km/h, m/s), temperatura (Celsius, Fahrenheit, Kelvin), potência (kW, cavalos, cv, hp) e energia (J, cal, kWh, MWh).',
            campos: [
                Campo.selecao('grandeza', 'Grandeza', [
                    ['comprimento', 'Comprimento (m)'],
                    ['massa', 'Massa (g)'],
                    ['capacidade', 'Capacidade e volume (L)'],
                    ['area', 'Área (m²)'],
                    ['tempo', 'Tempo (s)'],
                    ['velocidade', 'Velocidade (km/h, m/s)'],
                    ['temperatura', 'Temperatura (°C, °F, K)'],
                    ['potencia', 'Potência (W, kW, cv, hp)'],
                    ['energia', 'Energia (J, cal, Wh, kWh, MWh)'],
                ], 'comprimento'),
                Campo.numero('valor', 'Valor', '2,5'),
                Campo.selecao('de', 'De', ConversaoUnidades.listaDeUnidades(inicial), inicial.de),
                Campo.selecao('para', 'Para', ConversaoUnidades.listaDeUnidades(inicial), inicial.para),
            ],
        });
    }

    static listaDeUnidades(grandeza) {
        // O 3º item (opcional) é o nome por extenso mostrado na lista.
        return grandeza.unidades.map(([unidade, , nome]) => [unidade, nome || unidade]);
    }

    opcoes(valores) {
        const grandeza = ConversaoUnidades.GRANDEZAS[valores.grandeza];
        const lista = ConversaoUnidades.listaDeUnidades(grandeza);
        return { de: lista, para: lista };
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'grandeza') {
            const grandeza = ConversaoUnidades.GRANDEZAS[valores.grandeza];
            valores.de = grandeza.de;
            valores.para = grandeza.para;
        }
        return valores;
    }

    calcular(valores) {
        const f = Formatador.numeroOuCientifica;
        const grandeza = ConversaoUnidades.GRANDEZAS[valores.grandeza];
        const valor = Leitor.numero(valores.valor, 'Valor');
        const unidades = new Map(grandeza.unidades.map(([unidade, fator]) => [unidade, fator]));
        const de = valores.de;
        const para = valores.para;

        if (!unidades.has(de) || !unidades.has(para)) {
            throw new ErroEntrada('Escolha as unidades “De” e “Para”.');
        }
        if (valores.grandeza === 'temperatura') {
            return ConversaoUnidades.converterTemperatura(valor, de, para);
        }

        const fator = unidades.get(de) / unidades.get(para);
        const r = valor * fator;
        const resultado = new Resultado(`${Formatador.numero(valor)} ${de} = <mark>${f(r)}</mark> ${para}`);

        if (fator === 1) {
            return resultado.passo(`${de} e ${para} são a mesma medida: o valor não muda.`);
        }

        resultado.passo(`1 ${de} = ${f(fator)} ${para}`);

        // Escada das unidades (sistema métrico)
        if (grandeza.degrau) {
            const degraus = Math.log10(fator) / Math.log10(grandeza.degrau);
            if (Math.abs(degraus - Math.round(degraus)) < 1e-9) {
                const n = Math.round(degraus);
                resultado.passo(
                    `Na escada das unidades são ${Math.abs(n)} degrau(s) para ${n > 0 ? 'baixo' : 'cima'}: ` +
                    `cada degrau ${n > 0 ? 'multiplica' : 'divide'} por ${grandeza.degrau}.`
                );
            }
        }

        if (fator > 1) {
            resultado
                .passo(`A unidade ${para} é menor, então o número fica maior: multiplique por ${f(fator)}.`)
                .passo(`${Formatador.numero(valor)} × ${f(fator)} = <b>${f(r)}</b> ${para}`);
        } else {
            resultado
                .passo(`A unidade ${para} é maior, então o número fica menor: divida por ${f(1 / fator)}.`)
                .passo(`${Formatador.numero(valor)} ÷ ${f(1 / fator)} = <b>${f(r)}</b> ${para}`);
        }

        const lembrete = ConversaoUnidades.LEMBRETES[valores.grandeza];
        if (lembrete) {
            resultado.passo(lembrete, null);
        }
        return resultado;
    }

    /**
     * Temperatura: as escalas têm zeros diferentes, então passamos sempre por Celsius.
     *   °F = 1,8 · °C + 32      °C = (°F − 32) ÷ 1,8      K = °C + 273,15
     */
    static converterTemperatura(valor, de, para) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const resultado = new Resultado();

        if (de === para) {
            return resultado
                .definirResposta(`${f(valor)} ${de} = <mark>${f(valor)}</mark> ${para}`)
                .passo('As duas escalas são iguais: o valor não muda.');
        }

        // 1) Leva o valor para Celsius.
        let celsius = valor;
        if (de === '°F') {
            celsius = (valor - 32) / 1.8;
            resultado.passo(`°C = (°F − 32) ÷ 1,8 = (${f(valor)} − 32) ÷ 1,8 = ${f(valor - 32)} ÷ 1,8 = ${f(celsius)} °C`);
        } else if (de === 'K') {
            celsius = valor - 273.15;
            resultado.passo(`°C = K − 273,15 = ${f(valor)} − 273,15 = ${f(celsius)} °C`);
        }
        if (celsius < -273.15 - 1e-9) {
            throw new ErroEntrada('Essa temperatura fica abaixo do zero absoluto (−273,15 °C = 0 K), que é a menor possível.');
        }

        // 2) Leva de Celsius para a escala pedida.
        let r = celsius;
        if (para === '°F') {
            r = 1.8 * celsius + 32;
            resultado.passo(`°F = 1,8 · °C + 32 = 1,8 · ${p(celsius)} + 32 = ${f(1.8 * celsius)} + 32 = <b>${f(r)}</b> °F`);
        } else if (para === 'K') {
            r = celsius + 273.15;
            resultado.passo(`K = °C + 273,15 = ${f(celsius)} + 273,15 = <b>${f(r)}</b> K`);
        }

        return resultado
            .definirResposta(`${f(valor)} ${de} = <mark>${f(r)}</mark> ${para}`)
            .passo('A água congela a 0 °C = 32 °F = 273,15 K e ferve a 100 °C = 212 °F = 373,15 K (ao nível do mar).', null);
    }
}
