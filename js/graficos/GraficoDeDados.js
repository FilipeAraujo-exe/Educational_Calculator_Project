/**
 * Gráficos de dados da calculadora de gráficos, num visual limpo:
 * colunas e barras finas sem contorno, grade bem clara, letras pequenas
 * e cores escritas direto no SVG (o arquivo exportado fica igual à tela).
 *
 * Os nomes das categorias já devem chegar escapados (Formatador.escapar).
 */
class GraficoDeDados {
    static LARGURA = 600;
    static ESQUERDA = 46;
    static DIREITA = 584;
    static TOPO = 18;
    static ALTURA = 210;

    /**
     * Largura do desenho (em unidades do SVG). No celular o desenho é feito mais estreito
     * em vez de só encolher: assim as letras continuam do tamanho certo para ler.
     */
    static larguraPara(pixels) {
        return Math.round(Math.min(600, Math.max(320, pixels)));
    }

    static ajustarLargura(pixels) {
        const largura = GraficoDeDados.larguraPara(pixels);
        GraficoDeDados.LARGURA = largura;
        GraficoDeDados.DIREITA = largura - 16;
        return largura;
    }

    static get estreito() {
        return GraficoDeDados.LARGURA < 520;
    }

    static COR = '#5BC4F0';        // azul da marca, um pouco mais firme para aparecer no branco
    static DESTAQUE = '#2FD39B';   // verde: o maior valor
    static TEXTO = '#333333';
    static SUAVE = '#7A7A7A';
    static GRADE = '#EDEDED';
    static EIXO = '#BDBDBD';
    static FONTE = 'Arial, Helvetica, sans-serif';

    /** Cores das fatias da rosca (as mesmas da marca primeiro). */
    static CORES = ['#4DFFBC', '#6FD3FF', '#FFC46B', '#FF9C8A', '#C9A7FF', '#9BE36B', '#F59BD2', '#6FE3E8',
        '#E8E06F', '#A3C4F3', '#F7C59F', '#B5E48C', '#D9D9D9', '#FFD84D', '#BFBFBF'];

    static texto(x, y, texto, { ancora = 'middle', tamanho = 11, cor = GraficoDeDados.TEXTO, peso = 400, extra = '' } = {}) {
        return `<text x="${x}" y="${y}" text-anchor="${ancora}" font-family="${GraficoDeDados.FONTE}" ` +
            `font-size="${tamanho}" font-weight="${peso}" fill="${cor}"${extra}>${texto}</text>`;
    }

    static svg(altura, rotulo, conteudo) {
        return `<svg class="grafico-limpo" viewBox="0 0 ${GraficoDeDados.LARGURA} ${altura}" role="img" aria-label="${rotulo}">${conteudo}</svg>`;
    }

    static numero(n) {
        return Formatador.numero(Math.round(n * 1e6) / 1e6);
    }

    /** Escala vertical com linhas de grade bem claras. Devolve { svg, y(valor), base, fundo }. */
    static escala(minimo, maximo) {
        const G = GraficoDeDados;
        const menor = Math.min(0, minimo);
        const passo = GraficosEstatisticos.passoDaEscala(Math.max(maximo, 0) - menor || 1);
        const inicio = Math.floor(menor / passo) * passo;
        const fim = Math.max(Math.ceil(maximo / passo) * passo, inicio + passo);
        const fundo = G.TOPO + G.ALTURA;
        const y = (valor) => fundo - ((valor - inicio) / (fim - inicio)) * G.ALTURA;
        let svg = '';
        for (let valor = inicio; valor <= fim + passo / 1000; valor += passo) {
            const altura = y(valor).toFixed(1);
            const zero = Math.abs(valor) < passo / 1000;
            svg += `<line x1="${G.ESQUERDA}" y1="${altura}" x2="${G.DIREITA}" y2="${altura}" stroke="${zero ? G.EIXO : G.GRADE}" stroke-width="1"/>` +
                G.texto(G.ESQUERDA - 8, Number(altura) + 4, G.numero(valor), { ancora: 'end', cor: G.SUAVE });
        }
        return { svg, y, base: y(Math.max(inicio, 0)), fundo };
    }

    /** Nomes embaixo; inclinados quando são muitos. Devolve { svg, espaco }. */
    static nomesEmbaixo(nomes, centro, fundo) {
        const G = GraficoDeDados;
        const inclinar = nomes.length > 6;
        const svg = nomes.map((nome, i) => {
            const x = centro(i).toFixed(1);
            const y = fundo + 18;
            return inclinar
                ? G.texto(x, y, nome, { ancora: 'end', tamanho: 11.5, extra: ` transform="rotate(-35 ${x} ${y})"` })
                : G.texto(x, y, nome, { tamanho: 11.5 });
        }).join('');
        const maior = Math.max(...nomes.map((nome) => nome.length));
        return { svg, espaco: inclinar ? 24 + Math.min(maior, 18) * 5 : 30 };
    }

    static colunas(nomes, valores) {
        const G = GraficoDeDados;
        const escala = G.escala(Math.min(...valores), Math.max(...valores));
        const faixa = (G.DIREITA - G.ESQUERDA) / nomes.length;
        const centro = (i) => G.ESQUERDA + faixa * (i + 0.5);
        const largura = Math.min(faixa * 0.42, 34);
        const maior = Math.max(...valores);
        const colunas = valores.map((valor, i) => {
            const y = escala.y(valor);
            const topo = Math.min(y, escala.base);
            const altura = Math.max(Math.abs(escala.base - y), 1);
            return `<rect x="${(centro(i) - largura / 2).toFixed(1)}" y="${topo.toFixed(1)}" width="${largura.toFixed(1)}" height="${altura.toFixed(1)}" rx="2" ` +
                `fill="${valor === maior ? G.DESTAQUE : G.COR}"/>` +
                G.texto(centro(i).toFixed(1), (valor >= 0 ? y - 6 : y + 14).toFixed(1), G.numero(valor), { peso: 700 });
        }).join('');
        const nomesSvg = G.nomesEmbaixo(nomes, centro, escala.fundo);
        return G.svg(escala.fundo + nomesSvg.espaco, 'Gráfico de colunas', escala.svg + colunas + nomesSvg.svg);
    }

    static barras(nomes, valores) {
        const G = GraficoDeDados;
        const maior = Math.max(...valores.map(Math.abs)) || 1;
        const linha = 30;
        const topo = 8;
        const inicio = G.estreito ? 100 : 150;
        const fim = G.LARGURA - 50;
        const svg = nomes.map((nome, i) => {
            const y = topo + i * linha;
            const largura = Math.max((Math.abs(valores[i]) / maior) * (fim - inicio), 2);
            return G.texto(inicio - 10, y + 19, nome, { ancora: 'end', tamanho: 11.5 }) +
                `<rect x="${inicio}" y="${y + 8}" width="${largura.toFixed(1)}" height="14" rx="2" fill="${Math.abs(valores[i]) === maior ? G.DESTAQUE : G.COR}"/>` +
                G.texto((inicio + largura + 7).toFixed(1), y + 19, G.numero(valores[i]), { ancora: 'start', peso: 700 });
        }).join('');
        const eixo = `<line x1="${inicio}" y1="${topo + 2}" x2="${inicio}" y2="${topo + nomes.length * linha + 2}" stroke="${G.EIXO}"/>`;
        return G.svg(topo * 2 + nomes.length * linha + 4, 'Gráfico de barras', eixo + svg);
    }

    static linhas(nomes, valores) {
        const G = GraficoDeDados;
        const escala = G.escala(Math.min(...valores), Math.max(...valores));
        const faixa = (G.DIREITA - G.ESQUERDA) / nomes.length;
        const centro = (i) => G.ESQUERDA + faixa * (i + 0.5);
        const pontos = valores.map((valor, i) => [centro(i), escala.y(valor)]);
        const caminho = pontos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        const marcas = pontos.map(([x, y], i) =>
            `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#fff" stroke="${G.COR}" stroke-width="2"/>` +
            G.texto(x.toFixed(1), (y - 10).toFixed(1), G.numero(valores[i]), { peso: 700 })).join('');
        const nomesSvg = G.nomesEmbaixo(nomes, centro, escala.fundo);
        return G.svg(escala.fundo + nomesSvg.espaco, 'Gráfico de linhas',
            escala.svg + `<polyline points="${caminho}" fill="none" stroke="${G.COR}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` +
            marcas + nomesSvg.svg);
    }

    /** Rosca (gráfico de setores com furo): fatias separadas por um fio branco, total no meio. */
    static setores(nomes, valores) {
        const G = GraficoDeDados;
        const total = valores.reduce((a, b) => a + b, 0);
        const cx = G.estreito ? G.LARGURA / 2 : 130;
        const cy = 120;
        const r = 104;
        const furo = 58;
        let angulo = -Math.PI / 2;
        let fatias = '';
        let rotulos = '';
        const ponto = (raio, a) => `${(cx + raio * Math.cos(a)).toFixed(2)},${(cy + raio * Math.sin(a)).toFixed(2)}`;
        valores.forEach((valor, i) => {
            const parte = (valor / total) * 2 * Math.PI;
            if (parte <= 0) return;
            const cor = G.CORES[i % G.CORES.length];
            if (parte >= 2 * Math.PI - 1e-9) {
                fatias += `<circle cx="${cx}" cy="${cy}" r="${(r + furo) / 2}" fill="none" stroke="${cor}" stroke-width="${r - furo}"/>`;
            } else {
                const grande = parte > Math.PI ? 1 : 0;
                const fimA = angulo + parte;
                fatias += `<path d="M${ponto(r, angulo)} A${r},${r} 0 ${grande} 1 ${ponto(r, fimA)} L${ponto(furo, fimA)} A${furo},${furo} 0 ${grande} 0 ${ponto(furo, angulo)} Z" ` +
                    `fill="${cor}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
            }
            if (parte > 0.38) {
                const meio = angulo + parte / 2;
                const [x, y] = ponto((r + furo) / 2, meio).split(',');
                rotulos += G.texto(x, (Number(y) + 4).toFixed(1), Formatador.porcento(valor / total), { peso: 700, cor: '#000' });
            }
            angulo += parte;
        });
        const centro = G.texto(cx, cy - 2, G.numero(total), { tamanho: 20, peso: 700 }) +
            G.texto(cx, cy + 16, 'total', { cor: G.SUAVE });
        // Legenda ao lado da rosca; numa tela estreita, embaixo dela.
        const esquerda = G.estreito ? 16 : 290;
        const primeira = G.estreito ? 258 : 34;
        const legenda = nomes.map((nome, i) => {
            const y = primeira + i * 24;
            return `<circle cx="${esquerda}" cy="${y - 4}" r="5" fill="${G.CORES[i % G.CORES.length]}"/>` +
                G.texto(esquerda + 13, y, `${nome}`, { ancora: 'start', tamanho: 12 }) +
                G.texto(G.DIREITA, y, `${G.numero(valores[i])} (${Formatador.porcento(valores[i] / total)})`, { ancora: 'end', tamanho: 12, cor: G.SUAVE });
        }).join('');
        const altura = G.estreito ? primeira + nomes.length * 24 : Math.max(244, 30 + nomes.length * 24);
        return G.svg(altura, 'Gráfico de setores', fatias + rotulos + centro + legenda);
    }

    /** Histograma: colunas encostadas (separadas por um fio branco), uma para cada classe. */
    static histograma(limites, frequencias) {
        const G = GraficoDeDados;
        const escala = G.escala(0, Math.max(...frequencias));
        const largura = (G.DIREITA - G.ESQUERDA) / frequencias.length;
        const colunas = frequencias.map((frequencia, i) => {
            const x = G.ESQUERDA + i * largura;
            const topo = escala.y(frequencia);
            return `<rect x="${x.toFixed(1)}" y="${topo.toFixed(1)}" width="${largura.toFixed(1)}" height="${Math.max(escala.base - topo, 0).toFixed(1)}" ` +
                `fill="${G.COR}" stroke="#fff" stroke-width="1.5"/>` +
                (frequencia > 0 ? G.texto((x + largura / 2).toFixed(1), (topo - 6).toFixed(1), G.numero(frequencia), { peso: 700 }) : '');
        }).join('');
        const marcas = limites.map((limite, i) =>
            G.texto((G.ESQUERDA + i * largura).toFixed(1), escala.fundo + 16, G.numero(limite), { cor: G.SUAVE })).join('');
        return G.svg(escala.fundo + 26, 'Histograma', escala.svg + colunas + marcas);
    }

    /** Dispersão: pontos e a reta de tendência tracejada. */
    static dispersao(pares, reta) {
        const G = GraficoDeDados;
        const xs = pares.map((p) => p[0]);
        const ys = pares.map((p) => p[1]);
        const escala = G.escala(Math.min(...ys), Math.max(...ys));
        let x0 = Math.min(0, ...xs);
        let x1 = Math.max(...xs);
        if (x1 === x0) x1 = x0 + 1;
        const passo = GraficosEstatisticos.passoDaEscala(x1 - x0);
        x0 = Math.floor(x0 / passo) * passo;
        x1 = Math.ceil(x1 / passo) * passo;
        const px = (x) => G.ESQUERDA + ((x - x0) / (x1 - x0)) * (G.DIREITA - G.ESQUERDA);
        let marcas = '';
        for (let v = x0; v <= x1 + passo / 2; v += passo) {
            marcas += `<line x1="${px(v).toFixed(1)}" y1="${G.TOPO}" x2="${px(v).toFixed(1)}" y2="${escala.fundo}" stroke="${G.GRADE}"/>` +
                G.texto(px(v).toFixed(1), escala.fundo + 16, G.numero(v), { cor: G.SUAVE });
        }
        let linha = '';
        if (reta) {
            linha = `<line x1="${px(x0).toFixed(1)}" y1="${escala.y(reta.a * x0 + reta.b).toFixed(1)}" x2="${px(x1).toFixed(1)}" y2="${escala.y(reta.a * x1 + reta.b).toFixed(1)}" ` +
                'stroke="#FF8A65" stroke-width="1.5" stroke-dasharray="6 4"/>';
        }
        const pontos = pares.map(([x, y]) =>
            `<circle cx="${px(x).toFixed(1)}" cy="${escala.y(y).toFixed(1)}" r="4" fill="${G.COR}" stroke="#fff" stroke-width="1"/>`).join('');
        const recorte = `<clipPath id="recorte-dispersao"><rect x="${G.ESQUERDA}" y="${G.TOPO}" width="${G.DIREITA - G.ESQUERDA}" height="${G.ALTURA}"/></clipPath>`;
        return G.svg(escala.fundo + 26, 'Gráfico de dispersão',
            `<defs>${recorte}</defs>${marcas}${escala.svg}<g clip-path="url(#recorte-dispersao)">${linha}</g>${pontos}`);
    }
}
