/**
 * Desenhos SVG das figuras geométricas, com as medidas escritas.
 */
class Desenhos {
    static moldura(conteudo) {
        return `
            <svg viewBox="0 0 300 190" role="img" aria-label="Desenho da figura">
                <g fill="var(--azul-claro)" stroke="var(--azul)" stroke-width="3" stroke-linejoin="round">
                    ${conteudo}
                </g>
            </svg>`;
    }

    static texto(x, y, texto, ancora = 'middle') {
        return `<text x="${x}" y="${y}" text-anchor="${ancora}" class="texto-svg" fill="var(--tinta)" stroke="none">${texto}</text>`;
    }

    static tracejado(x1, y1, x2, y2) {
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--vermelho)" stroke-width="2" stroke-dasharray="6 5"/>`;
    }

    /** Sólidos geométricos em perspectiva simples. "medidas" são textos já formatados. */
    static solido(nome, medidas) {
        const [m1, m2, m3] = medidas;
        const T = Desenhos.texto;
        const D = Desenhos.tracejado;

        switch (nome) {
            case 'cubo':
            case 'paralelepipedo': {
                const cubo = nome === 'cubo';
                const x = cubo ? 80 : 50;
                const y = 55;
                const w = cubo ? 110 : 160;
                const h = cubo ? 110 : 90;
                const dx = 45;
                const dy = -35;
                return Desenhos.moldura(
                    `<polygon points="${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}" opacity=".85"/>` +
                    `<polygon points="${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" opacity=".7"/>` +
                    `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>` +
                    T(x + w / 2, y + h + 22, 'a = ' + m1) +
                    (cubo ? '' : T(x + w + dx / 2 + 6, y + h + dy / 2 + 18, 'b = ' + m2, 'start')) +
                    (cubo ? '' : T(x - 8, y + h / 2 + 4, 'c = ' + m3, 'end'))
                );
            }
            case 'cilindro':
                return Desenhos.moldura(
                    `<path d="M80,40 L80,150 A70,18 0 0 0 220,150 L220,40"/>` +
                    `<ellipse cx="150" cy="40" rx="70" ry="18"/>` +
                    `<line x1="150" y1="40" x2="220" y2="40" stroke="var(--vermelho)" stroke-width="3"/>` +
                    D(240, 40, 240, 150) +
                    T(185, 33, 'r = ' + m1) +
                    T(246, 100, 'h = ' + m2, 'start')
                );
            case 'cone':
                return Desenhos.moldura(
                    `<path d="M70,150 L150,20 L230,150 A80,20 0 0 1 70,150 Z"/>` +
                    D(150, 20, 150, 150) +
                    `<line x1="150" y1="150" x2="230" y2="150" stroke="var(--vermelho)" stroke-width="3"/>` +
                    T(190, 145, 'r = ' + m1) +
                    T(156, 95, 'h = ' + m2, 'start')
                );
            case 'piramide':
                return Desenhos.moldura(
                    `<polygon points="60,150 200,150 240,115 150,25" opacity=".85"/>` +
                    `<polygon points="60,150 200,150 150,25"/>` +
                    D(60, 150, 100, 115) + D(100, 115, 240, 115) + D(100, 115, 150, 25) +
                    D(150, 25, 150, 132) +
                    T(130, 172, 'l = ' + m1) +
                    T(156, 90, 'h = ' + m2, 'start')
                );
            case 'esfera':
                return Desenhos.moldura(
                    `<circle cx="150" cy="92" r="75"/>` +
                    `<ellipse cx="150" cy="92" rx="75" ry="18" fill="none" stroke-dasharray="6 5" stroke-width="2"/>` +
                    `<line x1="150" y1="92" x2="225" y2="92" stroke="var(--vermelho)" stroke-width="3"/>` +
                    T(188, 84, 'r = ' + m1)
                );
            default:
                return '';
        }
    }

    /** Polígono regular com as diagonais que saem de um vértice (divide em triângulos). */
    static poligono(n) {
        if (n > 24) return '';
        const cx = 150;
        const cy = 95;
        const r = 80;
        const pontos = Array.from({ length: n }, (_, i) => {
            const angulo = -Math.PI / 2 + (2 * Math.PI * i) / n;
            return [cx + r * Math.cos(angulo), cy + r * Math.sin(angulo)];
        });
        const contorno = pontos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        const diagonais = pontos
            .slice(2, n - 1)
            .map(([x, y]) => Desenhos.tracejado(pontos[0][0], pontos[0][1], x.toFixed(1), y.toFixed(1)))
            .join('');
        return Desenhos.moldura(`<polygon points="${contorno}"/>${diagonais}`);
    }

    /** Teorema de Tales: três paralelas cortadas por duas transversais. */
    static tales(a, b, c, x) {
        const T = Desenhos.texto;
        const paralela = (y, nome) =>
            `<line x1="15" y1="${y}" x2="275" y2="${y}" stroke-width="2"/>` + T(288, y + 4, nome);
        return Desenhos.moldura(
            paralela(30, 'r') + paralela(90, 's') + paralela(170, 't') +
            `<line x1="60" y1="12" x2="122" y2="188" stroke="var(--vermelho)" stroke-width="3"/>` +
            `<line x1="185" y1="12" x2="265" y2="188" stroke="var(--vermelho)" stroke-width="3"/>` +
            T(68, 64, 'a = ' + a, 'end') +
            T(92, 136, 'b = ' + b, 'end') +
            T(220, 64, 'c = ' + c, 'start') +
            T(250, 136, 'x = ' + x, 'start')
        );
    }

    /** Gráfico de barras horizontais. "nomes" já devem estar escapados. */
    static barras(nomes, valores) {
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
                `<text x="${inicio - 10}" y="${y + 25}" text-anchor="end" class="texto-svg" fill="var(--tinta)">${nome}</text>` +
                `<rect x="${inicio}" y="${y + 8}" width="${largura}" height="${linha - 16}" rx="4" ` +
                `fill="${destaque ? 'var(--marca-texto)' : 'var(--azul)'}" stroke="${destaque ? 'var(--tinta)' : 'none'}"/>` +
                `<text x="${inicio + largura + 8}" y="${y + 25}" class="texto-svg" fill="var(--tinta)">${Formatador.numero(valores[i])}</text>`;
        });

        return `<svg class="largo" viewBox="0 0 600 ${altura}" role="img" aria-label="Gráfico de barras">${svg}</svg>`;
    }

    /** Desenha a figura pelo nome. "medidas" são textos já formatados. */
    static figura(nome, medidas) {
        const [m1, m2, m3] = medidas;
        const T = Desenhos.texto;
        const D = Desenhos.tracejado;

        switch (nome) {
            case 'quadrado':
                return Desenhos.moldura(
                    `<rect x="90" y="25" width="120" height="120"/>` +
                    T(150, 172, 'lado = ' + m1)
                );
            case 'retangulo':
                return Desenhos.moldura(
                    `<rect x="45" y="35" width="210" height="110"/>` +
                    T(150, 172, 'base = ' + m1) +
                    T(262, 95, 'altura = ' + m2, 'end')
                );
            case 'triangulo':
                return Desenhos.moldura(
                    `<polygon points="40,150 260,150 110,30"/>` +
                    D(110, 30, 110, 150) +
                    T(150, 176, 'base = ' + m1) +
                    T(116, 105, 'h = ' + m2, 'start')
                );
            case 'paralelogramo':
                return Desenhos.moldura(
                    `<polygon points="35,150 215,150 265,40 85,40"/>` +
                    D(85, 40, 85, 150) +
                    T(125, 176, 'base = ' + m1) +
                    T(91, 105, 'h = ' + m2, 'start')
                );
            case 'trapezio':
                return Desenhos.moldura(
                    `<polygon points="25,150 275,150 205,45 95,45"/>` +
                    D(95, 45, 95, 150) +
                    T(150, 176, 'B = ' + m1) +
                    T(150, 36, 'b = ' + m2) +
                    T(101, 105, 'h = ' + m3, 'start')
                );
            case 'losango':
                return Desenhos.moldura(
                    `<polygon points="150,12 270,92 150,172 30,92"/>` +
                    D(30, 92, 270, 92) +
                    D(150, 12, 150, 172) +
                    T(205, 86, 'D = ' + m1) +
                    T(156, 140, 'd = ' + m2, 'start')
                );
            case 'circulo':
                return Desenhos.moldura(
                    `<circle cx="150" cy="92" r="75"/>` +
                    `<line x1="150" y1="92" x2="225" y2="92" stroke="var(--vermelho)" stroke-width="3"/>` +
                    `<circle cx="150" cy="92" r="4" fill="var(--vermelho)" stroke="none"/>` +
                    T(188, 84, 'r = ' + m1)
                );
            case 'triangulo-retangulo':
                return Desenhos.moldura(
                    `<polygon points="60,155 250,155 60,30"/>` +
                    `<polyline points="60,137 78,137 78,155" fill="none" stroke-width="2"/>` +
                    T(165, 85, 'a = ' + m1, 'start') +
                    T(54, 98, 'b = ' + m2, 'end') +
                    T(155, 178, 'c = ' + m3)
                );
            default:
                return '';
        }
    }
}
