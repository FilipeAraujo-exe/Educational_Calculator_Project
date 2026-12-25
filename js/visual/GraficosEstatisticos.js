/**
 * Gráficos de estatística em SVG: colunas, barras, pictograma, linhas, setores e histograma.
 * Os nomes das categorias já devem chegar escapados (Formatador.escapar).
 */
class GraficosEstatisticos {
    /** Cores das fatias do gráfico de setores (claras, para o número preto ficar legível). */
    static CORES = ['#4DFFBC', '#FFD84D', '#7FB8FF', '#FF9C8A', '#C9A7FF', '#9BE36B', '#FFB65C', '#D9D9D9',
        '#6FE3E8', '#F59BD2', '#BFBFBF', '#E8E06F', '#A3C4F3', '#F7C59F', '#B5E48C'];

    /** Área de desenho dos gráficos com eixos. */
    static LARGURA = 600;
    static ESQUERDA = 64;
    static DIREITA = 580;
    static TOPO = 24;

    static texto(x, y, texto, ancora = 'middle', extra = '') {
        return `<text x="${x}" y="${y}" text-anchor="${ancora}" class="texto-svg" fill="var(--tinta)"${extra}>${texto}</text>`;
    }

    static svg(altura, rotulo, conteudo) {
        return `<svg class="largo" viewBox="0 0 ${GraficosEstatisticos.LARGURA} ${altura}" role="img" aria-label="${rotulo}">${conteudo}</svg>`;
    }

    /** Passo "redondo" para a escala do eixo vertical (1, 2, 5, 10, 20, 50…). */
    static passoDaEscala(amplitude) {
        if (amplitude <= 0) return 1;
        const bruto = amplitude / 5;
        const ordem = 10 ** Math.floor(Math.log10(bruto));
        const normal = bruto / ordem;
        const fator = normal <= 1 ? 1 : normal <= 2 ? 2 : normal <= 5 ? 5 : 10;
        return fator * ordem;
    }

    /**
     * Eixos com linhas de grade. Devolve { svg, y(valor), base, alturaTotal }.
     * "baixo" é o espaço reservado embaixo para os nomes.
     */
    static eixos(minimo, maximo, alturaDoGrafico, baixo) {
        const G = GraficosEstatisticos;
        const menor = Math.min(0, minimo);
        const passo = G.passoDaEscala(Math.max(maximo, 0) - menor || 1);
        const inicio = Math.floor(menor / passo) * passo;
        const fim = Math.max(Math.ceil(maximo / passo) * passo, inicio + passo);
        const fundo = G.TOPO + alturaDoGrafico;
        const y = (valor) => fundo - ((valor - inicio) / (fim - inicio)) * alturaDoGrafico;

        let svg = '';
        for (let valor = inicio; valor <= fim + passo / 1000; valor += passo) {
            const altura = y(valor).toFixed(1);
            const zero = Math.abs(valor) < passo / 1000;
            svg +=
                `<line x1="${G.ESQUERDA}" y1="${altura}" x2="${G.DIREITA}" y2="${altura}" ` +
                `stroke="${zero ? 'var(--tinta)' : 'var(--quadricula)'}" stroke-width="${zero ? 2 : 1}"/>` +
                G.texto(G.ESQUERDA - 8, Number(altura) + 5, Formatador.numero(Math.round(valor * 1e6) / 1e6), 'end');
        }
        svg += `<line x1="${G.ESQUERDA}" y1="${G.TOPO}" x2="${G.ESQUERDA}" y2="${fundo}" stroke="var(--tinta)" stroke-width="2"/>`;
        return { svg, y, base: y(Math.max(inicio, 0)), alturaTotal: fundo + baixo };
    }

    /** Nomes embaixo de cada coluna; inclinados quando são muitos. */
    static nomesEmbaixo(nomes, centro, fundo) {
        const G = GraficosEstatisticos;
        const inclinar = nomes.length > 6;
        return nomes
            .map((nome, i) => {
                const x = centro(i).toFixed(1);
                const y = fundo + 22;
                return inclinar
                    ? G.texto(x, y, nome, 'end', ` transform="rotate(-35 ${x} ${y})"`)
                    : G.texto(x, y, nome);
            })
            .join('');
    }

    static espacoEmbaixo(nomes) {
        if (nomes.length <= 6) return 36;
        const maior = Math.max(...nomes.map((nome) => nome.length));
        return 30 + Math.min(maior, 18) * 6;
    }

    /** Colunas verticais. A maior aparece destacada. */
    static colunas(nomes, valores) {
        const G = GraficosEstatisticos;
        const baixo = G.espacoEmbaixo(nomes);
        const eixo = G.eixos(0, Math.max(...valores), 240, baixo);
        const faixa = (G.DIREITA - G.ESQUERDA) / nomes.length;
        const centro = (i) => G.ESQUERDA + faixa * (i + 0.5);
        const largura = Math.min(faixa * 0.6, 70);
        const maior = Math.max(...valores);

        const colunas = valores
            .map((valor, i) => {
                const topo = eixo.y(valor);
                const destaque = valor === maior;
                return (
                    `<rect x="${(centro(i) - largura / 2).toFixed(1)}" y="${topo.toFixed(1)}" width="${largura.toFixed(1)}" ` +
                    `height="${Math.max(eixo.base - topo, 1).toFixed(1)}" rx="3" ` +
                    `fill="${destaque ? 'var(--marca-texto)' : 'var(--azul)'}" stroke="${destaque ? 'var(--tinta)' : 'none'}"/>` +
                    G.texto(centro(i).toFixed(1), (topo - 6).toFixed(1), Formatador.numero(valor))
                );
            })
            .join('');

        return G.svg(eixo.alturaTotal, 'Gráfico de colunas', eixo.svg + colunas + G.nomesEmbaixo(nomes, centro, eixo.base));
    }

    /** Barras deitadas. A maior aparece destacada. */
    static barras(nomes, valores) {
        const G = GraficosEstatisticos;
        const maior = Math.max(...valores) || 1;
        const linha = 40;
        const topo = 10;
        const inicio = 160;
        const fim = 540;
        const altura = topo * 2 + nomes.length * linha;
        let svg = '';

        nomes.forEach((nome, i) => {
            const y = topo + i * linha;
            const largura = Math.max((valores[i] / maior) * (fim - inicio), 2);
            const destaque = valores[i] === maior;
            svg +=
                G.texto(inicio - 10, y + 25, nome, 'end') +
                `<rect x="${inicio}" y="${y + 8}" width="${largura.toFixed(1)}" height="${linha - 16}" rx="4" ` +
                `fill="${destaque ? 'var(--marca-texto)' : 'var(--azul)'}" stroke="${destaque ? 'var(--tinta)' : 'none'}"/>` +
                G.texto((inicio + largura + 8).toFixed(1), y + 25, Formatador.numero(valores[i]), 'start');
        });

        return G.svg(altura, 'Gráfico de barras', svg);
    }

    /** Uma figura (bonequinho) de 22 × 26, cortada na fração indicada (de 0 a 1). */
    static figura(x, y, fracao, indice) {
        const desenho =
            `<circle cx="${x + 11}" cy="${y + 6}" r="5.5"/>` +
            `<path d="M${x + 2},${y + 26} L${x + 4},${y + 15} Q${x + 11},${y + 10} ${x + 18},${y + 15} L${x + 20},${y + 26} Z"/>`;
        const corte = fracao < 1
            ? `<clipPath id="corte-figura-${indice}"><rect x="${x}" y="${y}" width="${(22 * fracao).toFixed(1)}" height="28"/></clipPath>`
            : '';
        const usaCorte = fracao < 1 ? ` clip-path="url(#corte-figura-${indice})"` : '';
        return `${corte}<g fill="var(--azul)"${usaCorte}>${desenho}</g>`;
    }

    /** Pictograma: cada figura vale "unidade"; a última pode aparecer cortada. */
    static pictograma(nomes, valores, unidade) {
        const G = GraficosEstatisticos;
        const linha = 38;
        const topo = 10;
        const inicio = 160;
        const passo = 26;
        let svg = '';
        let indice = 0;

        nomes.forEach((nome, i) => {
            const y = topo + i * linha;
            const quantidade = valores[i] / unidade;
            const inteiras = Math.floor(quantidade + 1e-9);
            const resto = quantidade - inteiras;
            svg += G.texto(inicio - 10, y + 22, nome, 'end');
            for (let k = 0; k < inteiras; k++) svg += G.figura(inicio + k * passo, y + 2, 1, indice++);
            if (resto > 1e-9) svg += G.figura(inicio + inteiras * passo, y + 2, resto, indice++);
        });

        const fimDasLinhas = topo + nomes.length * linha;
        svg +=
            G.figura(inicio, fimDasLinhas + 6, 1, indice++) +
            G.texto(inicio + 30, fimDasLinhas + 26, `= ${Formatador.numero(unidade)}`, 'start');
        return G.svg(fimDasLinhas + 44, 'Pictograma', svg);
    }

    /** Gráfico de linhas, com os valores escritos em cada ponto. */
    static linhas(nomes, valores) {
        const G = GraficosEstatisticos;
        const baixo = G.espacoEmbaixo(nomes);
        const eixo = G.eixos(Math.min(...valores), Math.max(...valores), 240, baixo);
        const faixa = (G.DIREITA - G.ESQUERDA) / nomes.length;
        const centro = (i) => G.ESQUERDA + faixa * (i + 0.5);
        const pontos = valores.map((valor, i) => [centro(i), eixo.y(valor)]);
        const caminho = pontos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

        const marcas = pontos
            .map(([x, y], i) =>
                `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="var(--marca-texto)" stroke="var(--tinta)" stroke-width="2"/>` +
                G.texto(x.toFixed(1), (y - 12).toFixed(1), Formatador.numero(valores[i])))
            .join('');

        return G.svg(
            eixo.alturaTotal,
            'Gráfico de linhas',
            eixo.svg +
                `<polyline points="${caminho}" fill="none" stroke="var(--azul)" stroke-width="3" stroke-linejoin="round"/>` +
                marcas +
                G.nomesEmbaixo(nomes, centro, Math.max(eixo.base, G.TOPO + 240)),
        );
    }

    /** Gráfico de setores (pizza), com a porcentagem nas fatias e a legenda ao lado. */
    static setores(nomes, valores) {
        const G = GraficosEstatisticos;
        const total = valores.reduce((soma, valor) => soma + valor, 0);
        const cx = 150;
        const cy = 150;
        const r = 125;
        let angulo = -Math.PI / 2;
        let fatias = '';
        let rotulos = '';

        valores.forEach((valor, i) => {
            const cor = G.CORES[i % G.CORES.length];
            const parte = (valor / total) * 2 * Math.PI;
            if (parte <= 0) return;
            if (parte >= 2 * Math.PI - 1e-9) {
                fatias += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cor}" stroke="var(--tinta)" stroke-width="1.5"/>`;
            } else {
                const x1 = cx + r * Math.cos(angulo);
                const y1 = cy + r * Math.sin(angulo);
                const x2 = cx + r * Math.cos(angulo + parte);
                const y2 = cy + r * Math.sin(angulo + parte);
                const grande = parte > Math.PI ? 1 : 0;
                fatias +=
                    `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${grande} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" ` +
                    `fill="${cor}" stroke="var(--tinta)" stroke-width="1.5" stroke-linejoin="round"/>`;
            }
            // A porcentagem só cabe dentro de fatias com mais de uns 18°.
            if (parte > 0.32) {
                const meio = angulo + parte / 2;
                rotulos += G.texto(
                    (cx + r * 0.62 * Math.cos(meio)).toFixed(1),
                    (cy + r * 0.62 * Math.sin(meio) + 5).toFixed(1),
                    Formatador.porcento(valor / total),
                    'middle',
                    ' fill="#000"',
                );
            }
            angulo += parte;
        });

        const legenda = nomes
            .map((nome, i) => {
                const y = 30 + i * 30;
                return (
                    `<rect x="310" y="${y - 14}" width="18" height="18" rx="3" fill="${G.CORES[i % G.CORES.length]}" stroke="var(--tinta)"/>` +
                    G.texto(336, y, `${nome}: ${Formatador.porcento(valores[i] / total)}`, 'start')
                );
            })
            .join('');

        const altura = Math.max(300, 30 + nomes.length * 30);
        return G.svg(altura, 'Gráfico de setores', fatias + rotulos + legenda);
    }

    /** Histograma: colunas encostadas, uma para cada classe [início; fim). */
    static histograma(limites, frequencias) {
        const G = GraficosEstatisticos;
        const eixo = G.eixos(0, Math.max(...frequencias), 240, 36);
        const largura = (G.DIREITA - G.ESQUERDA) / frequencias.length;
        const maior = Math.max(...frequencias);

        const colunas = frequencias
            .map((frequencia, i) => {
                const x = G.ESQUERDA + i * largura;
                const topo = eixo.y(frequencia);
                const destaque = frequencia === maior;
                return (
                    `<rect x="${x.toFixed(1)}" y="${topo.toFixed(1)}" width="${largura.toFixed(1)}" ` +
                    `height="${Math.max(eixo.base - topo, 0).toFixed(1)}" ` +
                    `fill="${destaque ? 'var(--marca-texto)' : 'var(--azul)'}" stroke="var(--tinta)" stroke-width="1.5"/>` +
                    (frequencia > 0 ? G.texto((x + largura / 2).toFixed(1), (topo - 6).toFixed(1), Formatador.numero(frequencia)) : '')
                );
            })
            .join('');

        const marcas = limites
            .map((limite, i) => G.texto((G.ESQUERDA + i * largura).toFixed(1), eixo.base + 22, Formatador.numero(limite)))
            .join('');

        return G.svg(eixo.alturaTotal, 'Histograma', eixo.svg + colunas + marcas);
    }
}
