/**
 * Lê o enunciado de uma questão direta de Física ou Química e descobre qual fórmula usar.
 * Não usa inteligência artificial: aproveita as fórmulas que as calculadoras já têm.
 *
 *   1. Acha os dados: números com unidade ("72 km/h", "2 mol", "500 mL", "1,6 × 10^-19 C")
 *      e o texto que vem antes de cada um ("velocidade inicial de ...").
 *   2. Acha o que a questão pede ("qual a aceleração?", "calcule a concentração em mol/L").
 *   3. Testa cada fórmula de Física e Química: os dados precisam caber nas variáveis
 *      (mesma grandeza, nomes parecidos) e a incógnita precisa combinar com o pedido.
 *   4. Converte cada dado para a unidade da calculadora (km/h → m/s, mL → L, °C → K...).
 *
 * interpretar(texto, catalogo) devolve { id, valores, tipo, lido } ou null.
 */
class InterpretadorCiencias {
    /**
     * Unidades conhecidas: [grandeza, fator para a unidade de base da grandeza].
     * Temperatura é tratada à parte (tem deslocamento, não só fator).
     */
    static UNIDADES = {
        // comprimento
        m: ['comprimento', 1], cm: ['comprimento', 0.01], mm: ['comprimento', 0.001], km: ['comprimento', 1000],
        dm: ['comprimento', 0.1], 'µm': ['comprimento', 1e-6], nm: ['comprimento', 1e-9], fm: ['comprimento', 1e-15],
        Mpc: ['mpc', 1],
        // tempo
        s: ['tempo', 1], ms: ['tempo', 0.001], min: ['tempo', 60], h: ['tempo', 3600],
        dias: ['tempo', 86400], anos: ['tempo', 31557600],
        // velocidade e aceleração
        'm/s': ['velocidade', 1], 'km/h': ['velocidade', 1 / 3.6], 'km/s': ['velocidade', 1000], 'cm/s': ['velocidade', 0.01],
        'm/s²': ['aceleracao', 1],
        'rad/s': ['angular', 1], rpm: ['angular', Math.PI / 30], 'rad/s²': ['angular2', 1], rad: ['radiano', 1],
        // massa
        kg: ['massa', 1], g: ['massa', 0.001], mg: ['massa', 1e-6], t: ['massa', 1000], u: ['u', 1],
        // força, energia, potência
        N: ['forca', 1], kN: ['forca', 1000],
        J: ['energia', 1], kJ: ['energia', 1000], cal: ['energia', 4.186], kcal: ['energia', 4186],
        eV: ['energia', 1.602176634e-19], MeV: ['energia', 1.602176634e-13], kWh: ['energia', 3.6e6], Wh: ['energia', 3600],
        W: ['potencia', 1], kW: ['potencia', 1000], MW: ['potencia', 1e6],
        'N·m': ['torque', 1], 'kg·m/s': ['momento', 1], 'N·s': ['momento', 1], 'N/m': ['mola', 1],
        // pressão
        Pa: ['pressao', 1], kPa: ['pressao', 1000], atm: ['pressao', 101325], mmHg: ['pressao', 133.322], cmHg: ['pressao', 1333.22],
        // eletricidade e magnetismo
        V: ['tensao', 1], kV: ['tensao', 1000], mV: ['tensao', 0.001],
        A: ['corrente', 1], mA: ['corrente', 0.001],
        'Ω': ['resistencia', 1], 'kΩ': ['resistencia', 1000], 'MΩ': ['resistencia', 1e6],
        C: ['carga', 1], mC: ['carga', 0.001], 'µC': ['carga', 1e-6], nC: ['carga', 1e-9], pC: ['carga', 1e-12],
        F: ['capacitancia', 1], mF: ['capacitancia', 0.001], 'µF': ['capacitancia', 1e-6], nF: ['capacitancia', 1e-9], pF: ['capacitancia', 1e-12],
        T: ['campo-magnetico', 1], mT: ['campo-magnetico', 0.001], H: ['indutancia', 1], mH: ['indutancia', 0.001],
        'N/C': ['campo-eletrico', 1], 'V/m': ['campo-eletrico', 1], Wb: ['fluxo', 1],
        Hz: ['frequencia', 1], kHz: ['frequencia', 1000], MHz: ['frequencia', 1e6], GHz: ['frequencia', 1e9],
        dB: ['decibel', 1],
        // volume e área
        'm³': ['volume', 1], L: ['volume', 0.001], mL: ['volume', 1e-6], 'cm³': ['volume', 1e-6], 'dm³': ['volume', 0.001],
        'm²': ['area', 1], 'cm²': ['area', 1e-4], 'mm²': ['area', 1e-6],
        // densidade e química
        'kg/m³': ['densidade', 1], 'g/cm³': ['densidade', 1000], 'g/mL': ['densidade', 1000], 'g/L': ['densidade', 1], 'kg/L': ['densidade', 1000],
        mol: ['mol', 1], mmol: ['mol', 0.001],
        'mol/L': ['molaridade', 1], M: ['molaridade', 1], 'mol/kg': ['molalidade', 1],
        'g/mol': ['massa-molar', 1], 'kg/mol': ['massa-molar', 1000],
        'cal/(g·°C)': ['calor-especifico', 1], 'cal/g': ['calor-latente', 1], 'J/mol': ['energia-molar', 1],
        'mol/(L·s)': ['velocidade-reacao', 1], ppm: ['ppm', 1], '%': ['porcento', 1],
        // ângulo
        '°': ['angulo', 1], '°C⁻¹': ['coeficiente-dilatacao', 1], 'K⁻¹': ['coeficiente-dilatacao', 1],
    };

    /** Como as unidades aparecem escritas no texto (já sem acento e em minúsculas onde não importa). */
    static APELIDOS = [
        [/\bquil[oô]metros?\s+por\s+hora\b/gi, 'km/h'], [/\bkm\s*\/\s*h\b|\bkmh\b|\bkm\s+por\s+hora\b/gi, 'km/h'],
        [/\bmetros?\s+por\s+segundo\s+(ao\s+quadrado|quadrado)\b/gi, 'm/s²'], [/\bm\s*\/\s*s\s*(\^\s*2|2|²)(?![\d,])/g, 'm/s²'],
        [/\bmetros?\s+por\s+segundo\b/gi, 'm/s'], [/\bm\s*\/\s*s\b/g, 'm/s'],
        [/\bquil[oô]metros?\b/gi, 'km'], [/\bcent[ií]metros?\s+c[uú]bicos?\b/gi, 'cm³'], [/\bcent[ií]metros?\b/gi, 'cm'],
        [/\bmil[ií]metros?\b/gi, 'mm'], [/\bmetros?\s+c[uú]bicos?\b/gi, 'm³'], [/\bmetros?\s+quadrados?\b/gi, 'm²'], [/\bmetros?\b/gi, 'm'],
        [/\bsegundos?\b/gi, 's'], [/\bminutos?\b/gi, 'min'], [/\bhoras?\b/gi, 'h'], [/\bdias?\b/gi, 'dias'], [/\banos?\b/gi, 'anos'],
        [/\bquilogramas?\b|\bquilos?\b/gi, 'kg'], [/\bmiligramas?\b/gi, 'mg'], [/\bgramas?\b/gi, 'g'], [/\btoneladas?\b/gi, 't'],
        [/\bnewtons?\b/gi, 'N'], [/\bquilojoules?\b/gi, 'kJ'], [/\bjoules?\b/gi, 'J'], [/\bquilocalorias?\b/gi, 'kcal'], [/\bcalorias?\b/gi, 'cal'],
        [/\bquilowatts?[\s-]hora\b/gi, 'kWh'], [/\bkw\s*h\b/gi, 'kWh'], [/\bquilowatts?\b/gi, 'kW'], [/\bwatts?\b/gi, 'W'],
        [/\bpascals?\b/gi, 'Pa'], [/\batmosferas?\b/gi, 'atm'], [/\bvolts?\b/gi, 'V'], [/\bamp[eè]res?\b/gi, 'A'],
        [/\bmiliamp[eè]res?\b/gi, 'mA'], [/\bohms?\b|\bohm\b/gi, 'Ω'], [/\bk\s*ohms?\b/gi, 'kΩ'], [/\bcoulombs?\b/gi, 'C'],
        [/\bmicrocoulombs?\b/gi, 'µC'], [/\bfarads?\b/gi, 'F'], [/\bmicrofarads?\b/gi, 'µF'], [/\bteslas?\b/gi, 'T'],
        [/\bhertz\b/gi, 'Hz'], [/\bdecib[eé]is\b|\bdecibels?\b/gi, 'dB'],
        [/\bmililitros?\b/gi, 'mL'], [/\blitros?\b/gi, 'L'], [/\bmols?\b|\bmoles\b/gi, 'mol'],
        [/\bmol\s*\/\s*l\b|\bmol\s*l\s*[-−]\s*1\b|\bmol\s*\.\s*l\s*[-−]1\b|\bmolar\b/gi, 'mol/L'],
        [/\bg\s*\/\s*l\b/gi, 'g/L'], [/\bg\s*\/\s*ml\b/gi, 'g/mL'], [/\bg\s*\/\s*cm\s*(3|³|\^3)\b/gi, 'g/cm³'], [/\bkg\s*\/\s*m\s*(3|³|\^3)/gi, 'kg/m³'],
        [/\bg\s*\/\s*mol\b/gi, 'g/mol'], [/\bml\b/g, 'mL'], [/\bcm\s*(\^3|3)\b/g, 'cm³'], [/\bm\s*(\^3)\b/g, 'm³'], [/\bcm\s*(\^2)\b/g, 'cm²'], [/\bm\s*\^2\b/g, 'm²'],
        [/\bcal\s*\/\s*\(?\s*g\s*[.·×x]?\s*(°|º)\s*c\s*\)?/gi, 'cal/(g·°C)'], [/\bcal\s*\/\s*g\b/gi, 'cal/g'],
        [/(°|º)\s*C\s*(\^\s*\(?\s*-\s*1\)?|-1|⁻¹)/gi, '°C⁻¹'], [/\bK\s*(\^\s*-\s*1|⁻¹)/g, 'K⁻¹'],
        [/\bgraus?\s+celsius\b|º\s*c\b|°\s*c\b|\bgraus?\s+c\b/gi, '°C'], [/\bkelvins?\b/gi, 'K'], [/\bgraus?\s+fahrenheit\b|º\s*f\b|°\s*f\b/gi, '°F'],
        [/\bgraus?\b|º/gi, '°'], [/\bpor\s*cento\b/gi, '%'],
    ];

    /** Palavras do enunciado que querem dizer o mesmo que palavras dos nomes das variáveis. */
    static SINONIMOS = {
        deslocamento: 'distancia', espaco: 'distancia', percorre: 'distancia', percorreu: 'distancia', percorrida: 'distancia', percorrido: 'distancia', percurso: 'distancia', trajeto: 'distancia',
        intervalo: 'tempo', duracao: 'tempo', demora: 'tempo', leva: 'tempo', gasta: 'tempo', durante: 'tempo',
        rapidez: 'velocidade', veloc: 'velocidade',
        ddp: 'tensao', voltagem: 'tensao', diferenca: 'tensao', potencial: 'tensao',
        molaridade: 'concentracao', concentracao: 'concentracao',
        calor: 'calor', quantidade: 'quantidade',
        aquecida: 'temperatura', aquecido: 'temperatura', resfriado: 'temperatura', temperatura: 'temperatura',
        altura: 'altura', queda: 'altura', cai: 'altura', abandonado: 'altura',
        peso: 'peso', carga: 'carga', corrente: 'corrente', resistor: 'resistencia', resistencia: 'resistencia',
        mola: 'constante', deformacao: 'deformacao', alongamento: 'deformacao', comprimida: 'deformacao', esticada: 'deformacao',
        passa: 'final', passar: 'final', passou: 'final', depois: 'final', novo: 'final', nova: 'final', final: 'final', finais: 'final', atinge: 'final', chega: 'final',
        inicialmente: 'inicial', inicial: 'inicial', antes: 'inicial', ocupa: 'inicial', iniciais: 'inicial',
        soluto: 'soluto', solucao: 'solucao', solvente: 'solvente',
    };

    static PALAVRAS_VAZIAS = new Set(('de da do das dos um uma com que para por sua seu suas seus sobre sob num numa '
        + 'qual quais calcule determine encontre obtenha quanto quantos quanta quantas ache estime valor sera seria '
        + 'esse essa este esta isso nesse nessa neste nessa entao como onde quando apos ate igual vale mesmo '
        + 'corpo objeto movel carro bola pedra particula sistema questao considere dado dados sendo seja admita').split(' '));

    /* ---------- Entrada ---------- */

    static interpretar(texto, catalogo) {
        const limpo = InterpretadorCiencias.limpar(texto);
        if (!limpo) return null;
        const dados = InterpretadorCiencias.dados(limpo);
        const comUnidade = dados.filter((d) => d.grandeza && !d.implicito);
        if (!comUnidade.length) return null;
        const associacao = InterpretadorCiencias.associacao(limpo, dados, catalogo);
        if (associacao) return associacao;
        const pedido = InterpretadorCiencias.pedido(limpo);
        if (!pedido.palavras.length && !pedido.grandeza) return null;

        let melhor = null;
        for (const conteudo of catalogo.conteudos.values()) {
            if (!conteudo.tipos || conteudo.area === 'matematica') continue;
            for (const tipo of conteudo.tipos) {
                for (const id of Object.keys(tipo.isolar)) {
                    const proposta = InterpretadorCiencias.avaliar(conteudo, tipo, id, dados, pedido);
                    if (proposta && (!melhor || proposta.pontos > melhor.pontos)) melhor = proposta;
                }
            }
        }
        if (!melhor || melhor.pontos < 12) return null;
        return InterpretadorCiencias.resposta(melhor);
    }

    /** Associação de resistores: "resistores de 6 Ω e 3 Ω em paralelo" (vários valores da mesma grandeza). */
    static associacao(texto, dados, catalogo) {
        const t = InterpretadorCiencias.simples(texto);
        if (!/resistor|resistencia/.test(t) || !/serie|paralelo/.test(t) || !catalogo.buscar('resistores')) return null;
        const resistencias = dados.filter((d) => d.grandeza === 'resistencia');
        if (resistencias.length < 2) return null;
        const ohms = resistencias.map((d) => CalculadoraDeFormulas.paraDigitar(d.valor * InterpretadorCiencias.UNIDADES[d.unidade][1]));
        const tensao = dados.find((d) => d.grandeza === 'tensao');
        const tipo = /paralelo/.test(t) && !/serie/.test(t) ? 'paralelo' : /serie/.test(t) && !/paralelo/.test(t) ? 'serie' : null;
        if (!tipo) return null;
        const valores = { tipo, lista: ohms.join('; ') };
        if (tensao) valores.U = CalculadoraDeFormulas.paraDigitar(tensao.valor * InterpretadorCiencias.UNIDADES[tensao.unidade][1]);
        return {
            id: 'resistores',
            valores,
            tipo: `Associação de resistores em ${tipo === 'serie' ? 'série' : 'paralelo'}`,
            lido: `resistências ${ohms.join('; ')} Ω${tensao ? `; tensão ${valores.U} V` : ''}`,
        };
    }

    static limpar(texto) {
        let s = String(texto || '')
            .replace(/\r?\n/g, ' ')
            .replace(/[−–—]/g, '-')
            .replace(/[·•]/g, '·')
            .replace(/(\d)\s*[xX×*·]\s*10\s*\^?\s*\(?\s*(-?\d+)\s*\)?/g, '$1e$2')       // 1,6 × 10^-19 → 1,6e-19
            .replace(/(\d)\s*[xX×*·]\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (_, d, e) => d + 'e' + [...e].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join(''))
            .replace(/\b10\s*\^\s*(-?\d+)/g, '1e$1')
            // Enganos da foto: "g = 10 m/s?" (o ² virou ?) e "10 O" (o Ω virou O) num texto sobre resistor.
            .replace(/(\bg\s*=\s*\d+(?:[.,]\d+)?\s*)m\s*\/\s*s\s*[?2]/g, '$1m/s²')
            .replace(/(\d)\s*[OQ](?=\s|[,.;)]|$)/g, (trecho, d, posicao, tudo) => (/resist|ohm/i.test(tudo) ? `${d} Ω` : trecho))
            .replace(/\s+/g, ' ')
            .trim();
        for (const [padrao, unidade] of InterpretadorCiencias.APELIDOS) s = s.replace(padrao, unidade);
        // "5 h por dia durante 30 dias" → "150 h"
        s = s.replace(/(\d+(?:,\d+)?)\s*(h|min)\s+(?:por|ao)\s+dias?,?\s+(?:durante|em|por|ao longo de)\s+(?:um mês|1 mês)/gi, (_, n, u) => `${InterpretadorCiencias.texto(Number(n.replace(',', '.')) * 30)} ${u}`)
            .replace(/(\d+(?:,\d+)?)\s*(h|min)\s+(?:por|ao)\s+dias?,?\s+(?:durante|em|por|ao longo de)\s+(\d+)\s*dias/gi, (_, n, u, d) => `${InterpretadorCiencias.texto(Number(n.replace(',', '.')) * Number(d))} ${u}`);
        return s;
    }

    static texto(n) {
        return String(Number(n.toPrecision(10))).replace('.', ',');
    }

    /** Tira acento e deixa em minúsculas, para comparar palavras. */
    static simples(texto) {
        return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    /** Palavras com significado: sem acento, sem palavras vazias e trocando sinônimos. */
    static palavras(texto) {
        return InterpretadorCiencias.simples(texto)
            .split(/[^a-z0-9]+/)
            .filter((p) => (p.length >= 3 || p === 'ph') && !InterpretadorCiencias.PALAVRAS_VAZIAS.has(p) && !/^\d+$/.test(p))
            .map((p) => InterpretadorCiencias.SINONIMOS[p] || p);
    }

    /* ---------- Dados ---------- */

    /** Todas as unidades, da mais longa para a mais curta ("m/s²" antes de "m"), prontas para RegExp. */
    static padraoDeUnidades() {
        return Object.keys(InterpretadorCiencias.UNIDADES).concat(['°C', 'K', '°F'])
            .sort((a, b) => b.length - a.length)
            .map((u) => u.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'))
            .join('|');
    }

    static dados(texto) {
        const numero = '(-?\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|-?\\d+(?:[.,]\\d+)?(?:e-?\\d+)?)';
        const re = new RegExp(`${numero}\\s*(${InterpretadorCiencias.padraoDeUnidades()})?(?![A-Za-zÀ-ÿ²³µΩ/⁻])`, 'g');
        const dados = [];
        let fimAnterior = 0;
        let m;
        while ((m = re.exec(texto))) {
            const bruto = m[1];
            const antes = texto.slice(Math.max(fimAnterior, m.index - 60), m.index);
            fimAnterior = m.index + m[0].length;
            // Número colado em letra ("H2O", "CO2", "v0") não é dado.
            if (m.index > 0 && /[A-Za-zÀ-ÿ]/.test(texto[m.index - 1])) continue;
            const valor = /^-?\d{1,3}(\.\d{3})+/.test(bruto) && !/e/.test(bruto)
                ? Number(bruto.replace(/\./g, '').replace(',', '.'))
                : Number(bruto.replace(',', '.'));
            if (!Number.isFinite(valor)) continue;
            const unidade = m[2] || '';
            // Depois do número também vale, até a próxima vírgula ou número ("20 m de altura").
            const depois = texto.slice(m.index + m[0].length, m.index + m[0].length + 30).split(/[,;.?]|\d/)[0];
            const dado = { valor, unidade, texto: m[0].trim(), contexto: `${antes} ${depois}`, posicao: m.index };
            if (unidade === '°C' || unidade === 'K' || unidade === '°F') dado.grandeza = 'temperatura';
            else if (unidade) dado.grandeza = InterpretadorCiencias.UNIDADES[unidade][0];
            dados.push(dado);
        }
        // Dados escondidos em palavras: "parte do repouso", "até parar".
        const t = InterpretadorCiencias.simples(texto);
        if (/repouso|abandonad|solt[oa]\b|largad/.test(t)) dados.push({ valor: 0, unidade: 'm/s', grandeza: 'velocidade', contexto: 'velocidade inicial', implicito: true, texto: 'repouso' });
        if (/ate parar|ate (o|a) (carro|movel|corpo)? ?parar|ate a parada|para completamente|ate ficar parad/.test(t)) dados.push({ valor: 0, unidade: 'm/s', grandeza: 'velocidade', contexto: 'velocidade final', implicito: true, texto: 'até parar' });
        const temperaturas = dados.filter((d) => d.grandeza === 'temperatura' && d.unidade !== 'K');
        if (temperaturas.length === 2 && temperaturas[0].unidade === temperaturas[1].unidade) {
            const [a, b] = temperaturas;
            a.opcional = true;
            b.opcional = true;
            dados.push({ valor: b.valor - a.valor, unidade: a.unidade, grandeza: 'temperatura', contexto: 'variação de temperatura', implicito: true, variacao: true, texto: `de ${a.texto} para ${b.texto}` });
        }
        return dados;
    }

    /** O que a questão pede: as palavras depois de "qual", "calcule"... e a unidade pedida ("em m/s"). */
    static pedido(texto) {
        const gatilho = /\b(qual|quais|calcule|calcular|determine|determinar|encontre|obtenha|quanto|quantos|quanta|quantas|ache|estime|indique|converta|transforme|expresse)\b|\bque\s+(?=fra[cç][aã]o|massa|quantidade|porcentagem|volume|valor)/gi;
        let ultimo = null;
        let m;
        while ((m = gatilho.exec(texto))) ultimo = m;
        if (!ultimo) {
            // Sem pergunta: tenta "x = ?" no fim.
            return { palavras: [], grandeza: null, unidade: null, texto: '', fixas: new Set(), todas: [] };
        }
        let trecho = texto.slice(ultimo.index).split(/[?]/)[0];
        const ponto = trecho.search(/\.\s+[A-ZÀ-Ý]/);
        if (ponto > 0) trecho = trecho.slice(0, ponto);
        let grandeza = null;
        const unidade = trecho.match(new RegExp(`(?:^|\\s)(?:em|para)\\s+(${InterpretadorCiencias.padraoDeUnidades()})(?![A-Za-zÀ-ÿ/²³⁻])`));
        if (unidade) grandeza = ['°C', 'K', '°F'].includes(unidade[1]) ? 'temperatura' : InterpretadorCiencias.UNIDADES[unidade[1]][0];
        const semNumeros = trecho.replace(/-?\d[\d.,e-]*\s*\S*/g, ' ');
        return { palavras: InterpretadorCiencias.palavras(semNumeros), grandeza, unidade: unidade ? unidade[1] : null, texto: trecho, fixas: InterpretadorCiencias.fixas(texto), todas: InterpretadorCiencias.palavras(texto.replace(/-?\d[\d.,e-]*\s*\S*/g, ' ')) };
    }

    /** Grandezas que a questão diz que ficam constantes ("à temperatura constante", "isobárica"). */
    static fixas(texto) {
        const t = InterpretadorCiencias.simples(texto);
        const fixas = new Set();
        if (/temperatura constante|isoterm/.test(t)) fixas.add('temperatura');
        if (/pressao constante|isobar/.test(t)) fixas.add('pressao');
        if (/volume constante|isocor|isovolum|isometric/.test(t)) fixas.add('volume');
        return fixas;
    }

    /* ---------- Comparação com as fórmulas ---------- */

    static grandezaDe(unidade) {
        if (['°C', 'K', '°F'].includes(unidade)) return 'temperatura';
        const u = InterpretadorCiencias.UNIDADES[unidade];
        return u ? u[0] : unidade ? `outra:${unidade}` : '';
    }

    /** Quantas palavras de um texto combinam com o nome de uma variável (pelas 5 primeiras letras). */
    static parecido(palavras, variavel) {
        const nome = InterpretadorCiencias.palavras(variavel.nome);
        let pontos = 0;
        for (const p of new Set(palavras)) {
            const raiz = p.slice(0, 5);
            if (nome.some((n) => n.startsWith(raiz) || p.startsWith(n.slice(0, 5)))) pontos += 1;
        }
        return pontos;
    }

    /** Variáveis que podem ficar com o valor padrão: constantes e a gravidade. */
    static constante(variavel) {
        return /gravidade|constante|permissividade|velocidade da luz|planck|avogadro|carga elementar|calor espec[ií]fico da [aá]gua|densidade da [aá]gua|massa do el[eé]tron|\bR\b|n[uú]mero de mols de el[eé]trons|faraday|boltzmann/i.test(variavel.nome)
            && variavel.padrao !== ''
            || (/[aâ]ngulo/i.test(variavel.nome) && variavel.padrao === '0');
    }

    static avaliar(conteudo, tipo, idIncognita, dados, pedido) {
        const incognita = tipo.variaveis.find((v) => v.id === idIncognita);
        const gIncognita = InterpretadorCiencias.grandezaDe(incognita.unidade);
        if (pedido.grandeza && pedido.grandeza !== gIncognita) return null;
        if (gIncognita === 'temperatura' && pedido.unidade && pedido.unidade !== incognita.unidade && conteudo.id === 'escalas-termometricas') return null;
        const alvo = InterpretadorCiencias.parecido(pedido.palavras, incognita);
        // A primeira palavra depois de "qual/quanto" é o que a questão pede ("Quanto TEMPO leva para chegar ao chão?").
        const principal = pedido.palavras.length && InterpretadorCiencias.parecido(pedido.palavras.slice(0, 1), incognita) ? 10 : 0;
        if (!alvo && !pedido.grandeza) return null;

        const fixa = (v) => /inicial|final/i.test(v.nome) && pedido.fixas.has(InterpretadorCiencias.grandezaDe(v.unidade));
        if (fixa(incognita)) return null;
        const fixos = tipo.variaveis.filter((v) => v !== incognita && fixa(v));
        if (fixos.length === 1) return null;
        const conhecidas = tipo.variaveis.filter((v) => v !== incognita && !fixos.includes(v));
        // Liga cada variável a um dado da mesma grandeza (busca exaustiva: são poucos).
        const usados = new Set();
        const escolha = new Map();
        let melhor = { pontos: -Infinity, escolha: null };
        const contexto = dados.map((d) => InterpretadorCiencias.palavras(d.contexto));
        const ordens = dados.map((d) => {
            const mesmos = dados.filter((o) => o.grandeza === d.grandeza && !o.implicito);
            return [mesmos.indexOf(d), mesmos.length];
        });
        const percorrer = (i, pontos) => {
            if (i === conhecidas.length) {
                let total = pontos;
                for (let k = 0; k < dados.length; k++) {
                    if (!usados.has(k) && dados[k].grandeza && !dados[k].implicito && !dados[k].opcional) total -= 7;
                }
                if (total > melhor.pontos) melhor = { pontos: total, escolha: new Map(escolha) };
                return;
            }
            const v = conhecidas[i];
            const g = InterpretadorCiencias.grandezaDe(v.unidade);
            for (let k = 0; k < dados.length; k++) {
                if (usados.has(k)) continue;
                const d = dados[k];
                const parecido = InterpretadorCiencias.parecido(contexto[k], v);
                const tempoSemUnidade = !g && d.grandeza === 'tempo' && /tempo|meia-vida|idade/i.test(v.nome);
                const combina = g ? d.grandeza === g || (g.startsWith('outra:') && d.unidade === v.unidade)
                    : tempoSemUnidade || (!d.grandeza && parecido > 0);
                if (!combina) continue;
                usados.add(k);
                escolha.set(v.id, k);
                const ordem = ordens[k];
                const sequencia = /inicial/i.test(v.nome) && ordem[0] === 0 && ordem[1] > 1 ? 1 : /final/i.test(v.nome) && ordem[0] === ordem[1] - 1 && ordem[1] > 1 ? 1 : 0;
                const ehVariacao = /varia[cç][aã]o|diferen[cç]a/i.test(v.nome);
                const ajuste = d.variacao ? (ehVariacao ? 6 : -20) : d.opcional && ehVariacao ? -8 : d.implicito ? -4 : 0;
                percorrer(i + 1, pontos + 10 + 3 * parecido + ajuste + sequencia);
                usados.delete(k);
                escolha.delete(v.id);
            }
            if (InterpretadorCiencias.constante(v)) percorrer(i + 1, pontos - 1);
        };
        percorrer(0, 0);
        if (!melhor.escolha || !melhor.escolha.size) return null;
        // Cada variável que não é constante precisa de um dado.
        for (const v of conhecidas) if (!melhor.escolha.has(v.id) && !InterpretadorCiencias.constante(v)) return null;

        const assunto = InterpretadorCiencias.palavras(`${conteudo.nome} ${tipo.nome} ${conteudo.descricao} ${tipo.variaveis.map((v) => v.nome).join(' ')}`);
        let tema = 0;
        for (const p of new Set(pedido.todas)) if (assunto.some((a) => a.slice(0, 5) === p.slice(0, 5))) tema += 1;
        const pontos = melhor.pontos + Math.min(tema, 8) + 8 * alvo + principal + (pedido.grandeza ? 6 : 0) - 0.5 * tipo.variaveis.length;
        return { conteudo, tipo, incognita, conhecidas, fixos, escolha: melhor.escolha, dados, pedido, pontos: pontos + 2 * fixos.length };
    }

    /* ---------- Conversão de unidades ---------- */

    static converter(dado, variavel) {
        const de = dado.unidade;
        const para = variavel.unidade;
        if (!de || de === para) return dado.valor;
        if (dado.grandeza === 'temperatura') {
            const variacao = /varia[cç][aã]o|Δ|diferen[cç]a/i.test(variavel.nome + variavel.simbolo);
            let kelvin;
            if (de === 'K') kelvin = dado.valor;
            else if (de === '°C') kelvin = dado.valor + (variacao ? 0 : 273);
            else kelvin = ((dado.valor - 32) * 5) / 9 + (variacao ? 0 : 273);
            if (para === 'K') return kelvin;
            if (para === '°C') return kelvin - (variacao && de !== 'K' ? 0 : 273);
            if (para === '°F') return ((kelvin - 273) * 9) / 5 + 32;
            return dado.valor;
        }
        const a = InterpretadorCiencias.UNIDADES[de];
        const b = InterpretadorCiencias.UNIDADES[para];
        if (!a || !b || a[0] !== b[0]) return dado.valor;
        return (dado.valor * a[1]) / b[1];
    }

    /**
     * Depois do cálculo: mostra a resposta também na unidade da questão (km/h, kWh, °C...).
     */
    static completar(resultado, achado) {
        if (!achado || !achado.converter) return resultado;
        const { de, para, tipo, incognita } = achado.converter;
        try {
            const x = {};
            for (const v of tipo.variaveis) {
                if (v !== incognita) x[v.id] = CalculadoraDeFormulas.ler(achado.valores[CalculadoraDeFormulas.campoDe(tipo, v)], v.nome);
            }
            const valor = tipo.isolar[incognita.id][1](x);
            if (!Number.isFinite(valor)) return resultado;
            const inverso = InterpretadorCiencias.converter({ valor, unidade: de, grandeza: InterpretadorCiencias.grandezaDe(de) }, { unidade: para, nome: incognita.nome, simbolo: incognita.simbolo });
            const n = CalculadoraDeFormulas.numero(inverso);
            const f = CalculadoraDeFormulas.numero(valor);
            const conta = de === 'm/s' && para === 'km/h' ? `${f} × 3,6 = ${n}` : de === 'K' && para === '°C' ? `${f} − 273 = ${n}` : `${f} ${de} = ${n} ${para}`;
            resultado.passo(`Na unidade da questão (${para}): ${conta}${conta.endsWith(para) ? '' : ' ' + para}`);
            resultado.definirResposta(`${resultado.resposta} &nbsp;= <mark>${n} ${para}</mark>`);
        } catch {
            // Sem conversão: fica só a resposta da calculadora.
        }
        return resultado;
    }

    /* ---------- Saída ---------- */

    static resposta({ conteudo, tipo, incognita, conhecidas, fixos, escolha, dados, pedido }) {
        const valores = { tipo: tipo.id, incognita: `${tipo.id}:${incognita.id}` };
        const lidos = [];
        for (const v of fixos) valores[CalculadoraDeFormulas.campoDe(tipo, v)] = InterpretadorCiencias.grandezaDe(v.unidade) === 'temperatura' ? '300' : '1';
        if (fixos.length) lidos.push(`${fixos.map((v) => v.simbolo).join(' = ')} (constante)`);
        for (const v of conhecidas) {
            const campo = CalculadoraDeFormulas.campoDe(tipo, v);
            if (!escolha.has(v.id)) {
                valores[campo] = v.padrao;
                continue;
            }
            const dado = dados[escolha.get(v.id)];
            const convertido = InterpretadorCiencias.converter(dado, v);
            valores[campo] = CalculadoraDeFormulas.paraDigitar(convertido);
            const conta = dado.unidade && dado.unidade !== v.unidade ? ` (${dado.texto})` : dado.implicito ? ` (${dado.texto})` : '';
            lidos.push(`${v.simbolo} = ${valores[campo]}${v.unidade ? ' ' + v.unidade : ''}${conta}`);
        }
        // Unidade em que a resposta deve aparecer também: a pedida ("em km/h") ou a dos dados (km e h).
        const gIncognita = InterpretadorCiencias.grandezaDe(incognita.unidade);
        let unidade = pedido.unidade && pedido.unidade !== incognita.unidade ? pedido.unidade : null;
        if (!unidade && gIncognita === 'velocidade' && incognita.unidade === 'm/s') {
            const usados = [...escolha.values()].map((k) => dados[k].unidade);
            if (usados.includes('km/h') || (usados.includes('km') && usados.includes('h'))) unidade = 'km/h';
        }
        if (!unidade && incognita.unidade === 'K' && [...escolha.values()].some((k) => dados[k].unidade === '°C')) unidade = '°C';
        return {
            id: conteudo.id,
            converter: unidade ? { de: incognita.unidade, para: unidade, tipo, incognita } : null,
            valores,
            tipo: `${conteudo.nome} · ${tipo.nome}`,
            lido: `dados ${lidos.join('; ')}; pede ${incognita.nome.toLowerCase()} (${incognita.simbolo})`,
        };
    }
}
