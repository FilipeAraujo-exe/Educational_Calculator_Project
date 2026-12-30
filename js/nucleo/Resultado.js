/**
 * O que um cálculo devolve: a resposta, os passos da resolução
 * e, opcionalmente, um gráfico e um desenho da figura.
 *
 * Cada passo tem duas versões:
 *   - texto: a explicação detalhada (modo "Explicação detalhada");
 *   - conta: só a parte matemática (modo "Só a conta").
 * Se a conta não for informada, ela é extraída do texto automaticamente.
 * Use conta = null para esconder o passo no modo "Só a conta".
 */
class Resultado {
    constructor(resposta = '') {
        this.resposta = resposta;
        this.passos = [];
        this.grafico = null;
        this.figura = '';
    }

    /** Adiciona um passo. Retorna o próprio objeto para encadear chamadas. */
    passo(texto, conta) {
        this.passos.push({ texto, conta });
        return this;
    }

    definirResposta(html) {
        this.resposta = html;
        return this;
    }

    /**
     * Dados do gráfico:
     * { intervaloX: [min, max], intervaloY?: [min, max], funcoes: [fn], verticais: [x], pontos: [{ x, y, rotulo }],
     *   poligonos: [{ vertices: [{ x, y }], legenda? }], legendas: [] }
     */
    comGrafico(dados) {
        this.grafico = dados;
        return this;
    }

    comFigura(svg) {
        this.figura = svg;
        return this;
    }

    /** Textos da explicação detalhada. */
    get explicacoes() {
        return this.passos.map((passo) => passo.texto);
    }

    /** Só as contas, sem as frases de explicação. */
    get contas() {
        return this.passos
            .map((passo) => (passo.conta === undefined ? Resultado.extrairConta(passo.texto) : passo.conta))
            .filter(Boolean);
    }

    /** Palavras curtas que fazem parte da matemática, não da explicação. */
    static PALAVRAS_DA_CONTA = new Set([
        'sen', 'cos', 'tg', 'log', 'ln', 'det', 'mmc', 'mdc', 'rad',
        'mm', 'cm', 'dm', 'km', 'dam', 'hm', 'kg', 'mg', 'ml', 'ha', 'min',
        'dx', 'dy', 'xv', 'yv',
    ]);

    /** O pedaço de texto é uma palavra de explicação? (ex.: "divida", "lados") */
    static ehPalavra(token, tamanhoMinimo = 2) {
        const limpo = token.replace(/^[(“"]+|[),.;:!?”"]+$/g, '');
        return /^[A-Za-zÀ-ÿ]+$/.test(limpo)
            && limpo.length >= tamanhoMinimo
            && !Resultado.PALAVRAS_DA_CONTA.has(limpo.toLowerCase());
    }

    /**
     * Tira as frases de explicação e deixa só a conta.
     * Ex.: "Divida os dois lados por 2: x = 10 ÷ 2 = 5" → "x = 10 ÷ 2 = 5".
     * Passos sem nenhum "=", "≅" ou "→" são só explicação e somem.
     */
    static extrairConta(html) {
        if (!html) return null;

        // Tabelas, planilhas e contas armadas: mostra só o bloco.
        const bloco = html.search(/<(div|pre) class="(tabela|planilha|armada)"/);
        if (bloco >= 0) return html.slice(bloco);

        // Remove explicações curtas marcadas com <small>.
        const semSmall = html.replace(/<small>.*?<\/small>(<br>)?/g, '');

        // Separa as frases e fica só com as que têm conta.
        const contas = Resultado.frases(semSmall)
            .map((frase) => Resultado.limparFrase(frase))
            .filter(Boolean);

        return contas.length ? contas.join('<br>') : null;
    }

    /** Troca o conteúdo das tags por \0, para analisar só o texto sem perder as posições. */
    static mascarar(html) {
        return html.replace(/<[^>]*>/g, (tag) => '\u0000'.repeat(tag.length));
    }

    /** Divide o texto em frases ("… = 5. Depois …"), sem quebrar números como 1.000. */
    static frases(html) {
        const mascara = Resultado.mascarar(html);
        const frases = [];
        let inicio = 0;
        for (const quebra of mascara.matchAll(/[.!?]\s+(?=[A-ZÀ-Ú])/g)) {
            frases.push(html.slice(inicio, quebra.index));
            inicio = quebra.index + quebra[0].length;
        }
        frases.push(html.slice(inicio));
        return frases;
    }

    /** Deixa só a parte matemática de uma frase, ou null se ela não tiver conta. */
    static limparFrase(frase) {
        // Comentários entre parênteses, como "(veja o desenho)", saem.
        let conta = frase.replace(/\s*\(([^()]*)\)/g, (trecho, dentro) => {
            const palavras = Resultado.mascarar(dentro).split(/\s+/).filter((t) => Resultado.ehPalavra(t, 3));
            const temOperacao = /[×÷+−·*/^²³√]/.test(dentro);
            return palavras.length >= 2 && !temOperacao ? '' : trecho;
        });

        let mascara = Resultado.mascarar(conta);
        const ultimo = Math.max(mascara.lastIndexOf('='), mascara.lastIndexOf('≅'), mascara.lastIndexOf('→'));
        if (ultimo < 0) return null;

        // 1) Começo: corta a frase antes dos últimos dois-pontos…
        let inicio = mascara.lastIndexOf(':', ultimo) + 1;
        const primeiro = inicio + mascara.slice(inicio).search(/[=≅→]/);

        // …e as palavras de explicação antes da conta (mantém um rótulo curto, como "Área =").
        const antes = [...mascara.slice(inicio, primeiro).matchAll(/\S+/g)];
        if (antes.length > 3) {
            let corte = primeiro;
            for (let i = antes.length - 1; i >= 0; i--) {
                const token = antes[i];
                const ehRotulo = i === antes.length - 1;
                if (Resultado.ehPalavra(token[0]) && !ehRotulo) break;
                corte = inicio + token.index;
                if (Resultado.ehPalavra(token[0])) break;
            }
            inicio = corte;
        }

        // 2) Fim: depois do último "=", corta em ";" e quando começa outra frase de explicação.
        let fim = conta.length;
        // ";" seguido de palavra separa outra frase ("…; área total = …"); em "(2,5; 5)" não corta.
        const pontuacao = mascara.slice(ultimo).search(/;\s+[A-Za-zÀ-ÿ]{3}/);
        if (pontuacao >= 0) fim = ultimo + pontuacao;

        const depois = [...mascara.slice(ultimo + 1, fim).matchAll(/\S+/g)];
        for (let i = 0; i < depois.length; i++) {
            const token = depois[i][0];
            const proximas = depois.slice(i + 1, i + 4).map((t) => t[0]);
            const restoTemConta = /[×÷+−·√]/.test(mascara.slice(ultimo + 1 + depois[i].index, fim));
            // Logo depois de um sinal (÷, ×, =…) as palavras ainda fazem parte da conta.
            const anterior = i > 0 ? depois[i - 1][0] : '=';
            const depoisDeSinal = i > 0 && /[×÷+−·=≅→]$/.test(anterior);
            if (!restoTemConta && !depoisDeSinal && Resultado.ehPalavra(token, 4) && proximas.some((t) => Resultado.ehPalavra(t, 3))) {
                fim = ultimo + 1 + depois[i].index;
                break;
            }
        }

        const cortouOFim = fim < conta.length;
        conta = conta
            .slice(inicio, fim)
            .replace(/^(\s|<br>)+/, '')
            .replace(/[\s.,:]+$/, '');

        // Se o fim foi cortado, tira conectivos que sobraram ("… = 0 e a").
        if (cortouOFim) {
            for (let i = 0; i < 3; i++) {
                conta = conta.replace(/\s+(e|a|o|é|que|de|em)$/i, '').replace(/[\s.,]+$/, '');
            }
        }
        conta = conta.trim();

        // Parênteses desbalanceados indicam que o corte pegou só metade de algo.
        mascara = Resultado.mascarar(conta);
        const abre = (mascara.match(/\(/g) || []).length;
        const fecha = (mascara.match(/\)/g) || []).length;
        if (abre !== fecha) return null;

        return /[=≅→]/.test(mascara) ? conta : null;
    }
}
