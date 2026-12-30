/**
 * Desenha gráficos de funções em SVG (parábolas, retas, seno e cosseno).
 * Redesenha sozinho quando o tamanho da tela muda.
 *
 * O desenho (grossura da linha, bolinhas e nomes) nunca muda: o zoom só
 * mexe no fundo (quadrícula e números dos eixos) e a curva se reajusta a ele.
 * Zoom: pinça com dois dedos (juntar os dedos aproxima, abrir afasta), Ctrl + rodinha ou pinça no touchpad,
 * botões + e −. Com zoom, dá para arrastar o gráfico. O gráfico é redesenhado
 * a cada zoom, então a grade e os números dos eixos acompanham.
 * O botão ⛶ abre o gráfico em tela cheia (no celular, tenta deitar a tela).
 */
class Grafico {
    static MARGEM = 30;
    static CORES = ['var(--azul)', 'var(--vermelho)'];
    static ZOOM_MIN = 1; // o quadro original é o mais afastado possível
    static ZOOM_MAX = 50;
    static PASSO_ZOOM = 1.5;
    static contador = 0;

    constructor(elemento) {
        this.elemento = elemento;
        this.dados = null;
        this.idRecorte = `recorte-grafico-${++Grafico.contador}`;
        this.dedos = new Map(); // dedos (ou mouse) encostados no gráfico
        this.quadroPedido = false;

        elemento.innerHTML = `
            <div class="grafico-area"></div>
            <div class="grafico-zoom" role="group" aria-label="Zoom do gráfico">
                <button type="button" data-zoom="mais" aria-label="Aproximar" title="Aproximar">+</button>
                <button type="button" data-zoom="menos" aria-label="Afastar" title="Afastar">−</button>
                <button type="button" data-zoom="ajustar" aria-label="Voltar ao tamanho original" title="Voltar ao tamanho original">↺</button>
                <button type="button" data-zoom="tela-cheia" aria-label="Ver em tela cheia" title="Ver em tela cheia">⛶</button>
            </div>
            <p class="grafico-dica">Use dois dedos ou os botões + e − para dar zoom. Com zoom, arraste para mover.</p>`;
        this.area = elemento.querySelector('.grafico-area');
        this.botaoAjustar = elemento.querySelector('[data-zoom="ajustar"]');
        this.botaoTelaCheia = elemento.querySelector('[data-zoom="tela-cheia"]');
        this.telaCheia = false;

        elemento.querySelector('.grafico-zoom').addEventListener('click', (evento) => {
            const botao = evento.target.closest('button');
            if (!botao || !this.dados) return;
            const acao = botao.dataset.zoom;
            if (acao === 'tela-cheia') return this.alternarTelaCheia();
            // Enquanto o aluno não arrasta o gráfico, o "+" mira nos pontos importantes.
            if (acao === 'mais' && !this.vista.movido) this.mirarNosPontos();
            if (acao === 'ajustar') this.reiniciarVista();
            else this.ampliarEm(acao === 'mais' ? Grafico.PASSO_ZOOM : 1 / Grafico.PASSO_ZOOM);
            this.pedirDesenho();
        });
        this.ligarGestos();

        // Sair da tela cheia pelo botão "voltar" do celular ou pela tecla Esc.
        document.addEventListener('fullscreenchange', () => {
            if (!document.fullscreenElement && this.telaCheia) this.marcarTelaCheia(false);
        });
        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && this.telaCheia && !document.fullscreenElement) this.marcarTelaCheia(false);
        });

        this.observador = new ResizeObserver(() => this.desenhar());
        this.observador.observe(elemento);
    }

    mostrar(dados) {
        this.dados = dados;
        if (dados) {
            // Área "original" do gráfico: é dela que o zoom parte.
            const [x0, x1] = dados.intervaloX;
            // "intervaloY" fixa a altura do quadro (ex.: figuras que não podem ficar achatadas).
            this.base = { x: [x0, x1], y: dados.intervaloY || this.calcularIntervaloY(x0, x1) };
            this.reiniciarVista();
        }
        this.desenhar();
    }

    esconder() {
        if (this.telaCheia) this.sairTelaCheia();
        this.mostrar(null);
    }

    /* ---------- Tela cheia ---------- */

    alternarTelaCheia() {
        if (this.telaCheia) this.sairTelaCheia();
        else this.entrarTelaCheia();
    }

    async entrarTelaCheia() {
        this.marcarTelaCheia(true);
        // Tela cheia de verdade quando o navegador deixa; no iPhone, o gráfico
        // ocupa a janela inteira pelo CSS (classe "tela-cheia").
        if (this.elemento.requestFullscreen) {
            try {
                await this.elemento.requestFullscreen({ navigationUI: 'hide' });
                // No celular, deita a tela para o gráfico ficar mais largo (só funciona em alguns aparelhos).
                if (screen.orientation && screen.orientation.lock && matchMedia('(pointer: coarse)').matches) {
                    screen.orientation.lock('landscape').catch(() => {});
                }
            } catch {
                // Sem permissão para tela cheia: fica só o modo pelo CSS.
            }
        }
    }

    sairTelaCheia() {
        if (document.fullscreenElement === this.elemento) {
            if (screen.orientation && screen.orientation.unlock) {
                try {
                    screen.orientation.unlock();
                } catch {
                    // nada a fazer
                }
            }
            document.exitFullscreen().catch(() => {});
        }
        this.marcarTelaCheia(false);
    }

    marcarTelaCheia(ligada) {
        this.telaCheia = ligada;
        this.elemento.classList.toggle('tela-cheia', ligada);
        document.body.classList.toggle('grafico-em-tela-cheia', ligada);
        this.botaoTelaCheia.textContent = ligada ? '✕' : '⛶';
        const texto = ligada ? 'Sair da tela cheia' : 'Ver em tela cheia';
        this.botaoTelaCheia.setAttribute('aria-label', texto);
        this.botaoTelaCheia.title = texto;
        if (!ligada) this.elemento.scrollIntoView({ block: 'nearest' });
        this.pedirDesenho();
    }

    /* ---------- Vista (zoom e posição) ---------- */

    reiniciarVista() {
        const { x, y } = this.base;
        this.vista = { cx: (x[0] + x[1]) / 2, cy: (y[0] + y[1]) / 2, zoom: 1, movido: false };
    }

    /**
     * No "+", mira no ponto destacado (raiz, vértice...) mais perto do centro da tela.
     * Como esses pontos ficam em cima da curva, ela não sai da tela ao aproximar.
     * Sem pontos, mira na própria curva, no meio da tela.
     */
    mirarNosPontos() {
        const { x0, x1, y0, y1 } = this.janela();
        const { cx, cy } = this.vista;
        const pontos = (this.dados.pontos || []).filter((p) => isFinite(p.x) && isFinite(p.y));
        if (pontos.length) {
            // Distância medida em "telas", para x e y pesarem igual.
            const distancia = (p) => Math.hypot((p.x - cx) / (x1 - x0), (p.y - cy) / (y1 - y0));
            const alvo = pontos.reduce((melhor, p) => (distancia(p) < distancia(melhor) ? p : melhor));
            this.vista.cx = alvo.x;
            this.vista.cy = alvo.y;
        } else if ((this.dados.funcoes || []).length) {
            const y = this.dados.funcoes[0](cx);
            if (isFinite(y)) this.vista.cy = y;
        }
        // A trava do quadro é aplicada logo depois, junto com o zoom (ampliarEm).
    }

    /** Não deixa a parte visível sair do quadro original do gráfico. */
    limitarVista() {
        const { x, y } = this.base;
        const meiaX = (x[1] - x[0]) / 2 / this.vista.zoom;
        const meiaY = (y[1] - y[0]) / 2 / this.vista.zoom;
        const prender = (valor, menor, maior) => Math.min(maior, Math.max(menor, valor));
        this.vista.cx = prender(this.vista.cx, x[0] + meiaX, x[1] - meiaX);
        this.vista.cy = prender(this.vista.cy, y[0] + meiaY, y[1] - meiaY);
    }

    /** Intervalos de x e y que aparecem na tela agora. */
    janela() {
        const { x, y } = this.base;
        const { cx, cy, zoom } = this.vista;
        const meiaX = (x[1] - x[0]) / 2 / zoom;
        const meiaY = (y[1] - y[0]) / 2 / zoom;
        return { x0: cx - meiaX, x1: cx + meiaX, y0: cy - meiaY, y1: cy + meiaY };
    }

    /** Converte um ponto da tela (pixels dentro do SVG) para coordenadas da matemática. */
    paraMatematica(px, py) {
        const { x0, x1, y0, y1 } = this.janela();
        const { largura, altura } = this.tamanho;
        const m = Grafico.MARGEM;
        return {
            x: x0 + ((px - m) / (largura - 2 * m)) * (x1 - x0),
            y: y0 + ((altura - m - py) / (altura - 2 * m)) * (y1 - y0),
        };
    }

    /**
     * Multiplica o zoom por um fator, mantendo parado o ponto da tela (px, py).
     * Sem ponto, aproxima pelo centro.
     */
    ampliarEm(fator, px, py) {
        const novo = Math.min(Grafico.ZOOM_MAX, Math.max(Grafico.ZOOM_MIN, this.vista.zoom * fator));
        fator = novo / this.vista.zoom;
        if (px !== undefined && this.tamanho) {
            const alvo = this.paraMatematica(px, py);
            this.vista.cx = alvo.x + (this.vista.cx - alvo.x) / fator;
            this.vista.cy = alvo.y + (this.vista.cy - alvo.y) / fator;
        }
        this.vista.zoom = novo;
        this.limitarVista();
    }

    /** Move o gráfico acompanhando o dedo (dx, dy em pixels). */
    arrastar(dx, dy) {
        const { x0, x1, y0, y1 } = this.janela();
        const { largura, altura } = this.tamanho;
        const m = Grafico.MARGEM;
        this.vista.cx -= (dx / (largura - 2 * m)) * (x1 - x0);
        this.vista.cy += (dy / (altura - 2 * m)) * (y1 - y0);
        if (dx || dy) this.vista.movido = true;
        this.limitarVista();
    }

    /* ---------- Gestos ---------- */

    /** Posição do dedo dentro do SVG, em pixels. */
    posicao(evento) {
        const caixa = this.area.getBoundingClientRect();
        return { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
    }

    ligarGestos() {
        const area = this.area;

        area.addEventListener('pointerdown', (evento) => {
            if (!this.dados) return;
            if (evento.pointerType === 'mouse' && evento.button !== 0) return;
            this.dedos.set(evento.pointerId, this.posicao(evento));
            try {
                area.setPointerCapture(evento.pointerId);
            } catch {
                // alguns navegadores recusam; o gesto continua funcionando
            }
        });

        area.addEventListener('pointermove', (evento) => {
            const anterior = this.dedos.get(evento.pointerId);
            if (!anterior || !this.tamanho) return;
            const atual = this.posicao(evento);

            if (this.dedos.size >= 2) {
                // Pinça: compara a distância e o meio dos dois dedos antes e depois.
                const [a, b] = [...this.dedos.entries()].map(([id, p]) => (id === evento.pointerId ? atual : p));
                const [a0, b0] = [...this.dedos.values()];
                const distancia0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
                const distancia1 = Math.hypot(a.x - b.x, a.y - b.y);
                const meio0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
                const meio1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
                // Pinça ao contrário do comum, a pedido: juntar os dedos aproxima
                // (as bolinhas se afastam) e abrir os dedos afasta (as bolinhas se juntam).
                if (distancia1 > 10) this.ampliarEm(distancia0 / distancia1, meio0.x, meio0.y);
                this.arrastar(meio1.x - meio0.x, meio1.y - meio0.y);
            } else if (this.vista.zoom !== 1) {
                // Um dedo só move o gráfico quando há zoom; sem zoom, a página rola normalmente.
                this.arrastar(atual.x - anterior.x, atual.y - anterior.y);
            }
            this.dedos.set(evento.pointerId, atual);
            this.pedirDesenho();
        });

        const soltar = (evento) => this.dedos.delete(evento.pointerId);
        area.addEventListener('pointerup', soltar);
        area.addEventListener('pointercancel', soltar);

        // Pinça no touchpad (o navegador avisa como Ctrl + rodinha) ou Ctrl + rodinha do mouse.
        area.addEventListener('wheel', (evento) => {
            if (!this.dados || !evento.ctrlKey) return;
            evento.preventDefault();
            const p = this.posicao(evento);
            // Mesmo sentido da pinça no celular.
            this.ampliarEm(Math.exp(evento.deltaY * 0.01), p.x, p.y);
            this.pedirDesenho();
        }, { passive: false });

        // Dois toques seguidos voltam ao tamanho original.
        area.addEventListener('dblclick', () => {
            if (!this.dados) return;
            this.reiniciarVista();
            this.pedirDesenho();
        });
    }

    /** Junta vários movimentos num desenho só por quadro (fica mais leve no celular). */
    pedirDesenho() {
        if (this.quadroPedido) return;
        this.quadroPedido = true;
        requestAnimationFrame(() => {
            this.quadroPedido = false;
            this.desenhar();
        });
    }

    /* ---------- Desenho ---------- */

    /**
     * Em quantas partes cada intervalo entre números da régua é dividido na quadrícula.
     * O quadradinho vai encolhendo de forma contínua conforme o zoom
     * (do tamanho original até uns 10 pixels), sempre em partes "redondas".
     * @param pixelsOriginais tamanho do quadradinho sem zoom.
     */
    static divisoes(passo, zoom, pixelsDoPasso, pixelsOriginais) {
        const desejado = Math.max(10, pixelsOriginais / zoom ** 0.75);
        const algarismo = Math.round(passo / 10 ** Math.floor(Math.log10(passo) + 1e-9));
        const opcoes = { 1: [1, 2, 5, 10], 2: [1, 2, 4, 10], 5: [1, 2, 5, 10] }[algarismo] || [1];
        let escolhida = 1;
        for (const d of opcoes) {
            if (pixelsDoPasso / d < 8) continue; // menor que isso vira um borrão
            const erro = Math.abs(Math.log(pixelsDoPasso / d / desejado));
            if (erro < Math.abs(Math.log(pixelsDoPasso / escolhida / desejado))) escolhida = d;
        }
        return escolhida;
    }

    /** Escolhe um passo "redondo" para a grade (1, 2, 5, 10, 20...). */
    static passoBonito(intervalo) {
        const potencia = 10 ** Math.floor(Math.log10(intervalo));
        for (const m of [1, 2, 5, 10]) {
            if (m * potencia >= intervalo) return m * potencia;
        }
        return 10 * potencia;
    }

    /** Largura em pixels de um texto na fonte dos rótulos (.texto-svg: Arial negrito 12pt). */
    static larguraDoTexto(texto) {
        Grafico.regua ??= document.createElement('canvas').getContext('2d');
        if (!Grafico.regua) return texto.length * 10;
        Grafico.regua.font = '700 16px Arial, Helvetica, sans-serif';
        return Grafico.regua.measureText(texto).width;
    }

    /**
     * Escolhe onde escrever o rótulo de cada ponto para um não cobrir o outro.
     * Cada rótulo testa posições em volta do ponto (acima à direita primeiro) e fica
     * na primeira que não bate em outro rótulo, em outro ponto, num número dos eixos nem sai da área.
     * Se nenhuma servir, fica na que cobre menos.
     * @param {{px:number, py:number, rotulo?:string}[]} pontos posição de cada ponto já em pixels
     * @returns {{texto:string, x:number, y:number}[]} x e y são o início e a linha de base do texto
     */
    static posicionarRotulos(pontos, raio, limites, numeros = []) {
        const ALTURA = 16, SUBIDA = 12, FOLGA = 3;
        const ocupados = pontos.map((p) => ({ x0: p.px - raio - 2, y0: p.py - raio - 2, x1: p.px + raio + 2, y1: p.py + raio + 2 }));
        const sobra = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
        const fora = (c) => {
            const dentro = { x0: Math.max(c.x0, limites.esquerda), y0: Math.max(c.y0, limites.topo), x1: Math.min(c.x1, limites.direita), y1: Math.min(c.y1, limites.baixo) };
            return (c.x1 - c.x0) * (c.y1 - c.y0) - Math.max(0, dentro.x1 - dentro.x0) * Math.max(0, dentro.y1 - dentro.y0);
        };
        const resultado = [];
        for (const ponto of pontos) {
            if (!ponto.rotulo) continue;
            const w = Grafico.larguraDoTexto(ponto.rotulo);
            const { px, py } = ponto;
            // [x do início do texto, linha de base]
            const candidatos = [
                [px + 8, py - 9], [px - 8 - w, py - 9],
                [px + 8, py + 9 + SUBIDA], [px - 8 - w, py + 9 + SUBIDA],
                [px - w / 2, py - 12], [px - w / 2, py + 12 + SUBIDA],
                [px + raio + 6, py + 5], [px - raio - 6 - w, py + 5],
                [px - w / 2, py - 32], [px - w / 2, py + 32 + SUBIDA],
                [px + 8, py - 30], [px - 8 - w, py - 30],
                [px - w / 2, py - 52], [px + 8, py - 50], [px - 8 - w, py - 50],
                [px - w / 2, py + 52 + SUBIDA],
            ];
            let melhor = null;
            for (const [x, y] of candidatos) {
                const caixa = { x0: x - FOLGA, y0: y - SUBIDA - FOLGA, x1: x + w + FOLGA, y1: y - SUBIDA + ALTURA + FOLGA };
                // Cobrir um número do eixo é ruim, mas menos que cobrir outro rótulo ou ponto.
                const custo = ocupados.reduce((soma, o) => soma + sobra(caixa, o), 0) * 3
                    + numeros.reduce((soma, o) => soma + sobra(caixa, o), 0) + fora(caixa) * 6;
                if (!melhor || custo < melhor.custo) melhor = { x, y, caixa, custo };
                if (custo === 0) break;
            }
            ocupados.push(melhor.caixa);
            resultado.push({ texto: ponto.rotulo, x: melhor.x, y: melhor.y });
        }
        return resultado;
    }

    /** Calcula o intervalo de y olhando as funções e os pontos. */
    calcularIntervaloY(x0, x1) {
        const ys = [0];
        for (const funcao of this.dados.funcoes || []) {
            for (let i = 0; i <= 80; i++) {
                const y = funcao(x0 + ((x1 - x0) * i) / 80);
                if (isFinite(y)) ys.push(y);
            }
        }
        for (const ponto of this.dados.pontos || []) {
            ys.push(ponto.y);
        }
        for (const poligono of this.dados.poligonos || []) {
            for (const v of poligono.vertices) ys.push(v.y);
        }

        let y0 = Math.min(...ys);
        let y1 = Math.max(...ys);
        if (y1 - y0 < 1e-9) {
            y0 -= 1;
            y1 += 1;
        }
        const folga = (y1 - y0) * 0.12;
        return [y0 - folga, y1 + folga];
    }

    desenhar() {
        const el = this.elemento;
        if (!this.dados) {
            el.hidden = true;
            this.area.innerHTML = '';
            return;
        }
        el.hidden = false;

        const f = Formatador.numero;
        const m = Grafico.MARGEM;
        const largura = this.area.clientWidth || 600;
        // Em tela cheia, o gráfico ocupa toda a altura que sobra; fora dela, uma altura proporcional.
        const altura = this.telaCheia
            ? Math.max(200, this.area.clientHeight)
            : Math.round(Math.min(340, Math.max(230, largura * 0.5)));
        this.tamanho = { largura, altura };
        const { x0, x1, y0, y1 } = this.janela();
        const comZoom = this.vista.zoom !== 1;
        // O desenho é sempre o mesmo (linha, bolinhas e nomes); o zoom só muda o fundo.
        const traco = 3;
        const raio = 5.5;
        el.classList.toggle('com-zoom', comZoom);
        this.botaoAjustar.disabled = !comZoom && this.vista.cx === (this.base.x[0] + this.base.x[1]) / 2;

        // Converte coordenadas matemáticas em pixels.
        const X = (x) => m + ((x - x0) / (x1 - x0)) * (largura - 2 * m);
        const Y = (y) => altura - m - ((y - y0) / (y1 - y0)) * (altura - 2 * m);
        const dentro = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

        // Números dos eixos: sempre uns 8 na horizontal e 6 na vertical.
        const passoX = Grafico.passoBonito((x1 - x0) / 8);
        const passoY = Grafico.passoBonito((y1 - y0) / 6);
        // Quadrícula: ao aproximar, os quadradinhos ficam menores e mais numerosos.
        const larguraUtil = largura - 2 * m;
        const alturaUtil = altura - 2 * m;
        const { x: bx, y: by } = this.base;
        const originalX = (Grafico.passoBonito((bx[1] - bx[0]) / 8) / (bx[1] - bx[0])) * larguraUtil;
        const originalY = (Grafico.passoBonito((by[1] - by[0]) / 6) / (by[1] - by[0])) * alturaUtil;
        const gradeX = passoX / Grafico.divisoes(passoX, this.vista.zoom, (passoX / (x1 - x0)) * larguraUtil, originalX);
        const gradeY = passoY / Grafico.divisoes(passoY, this.vista.zoom, (passoY / (y1 - y0)) * alturaUtil, originalY);
        const eixoX = Math.min(Math.max(Y(0), m), altura - m);
        const eixoY = Math.min(Math.max(X(0), m), largura - m);
        // Arredonda para não aparecer 0,30000000000000004 nos números dos eixos.
        const limpo = (v, passo) => Number((Math.round(v / passo) * passo).toPrecision(12));
        let svg = `<defs><clipPath id="${this.idRecorte}"><rect x="${m}" y="${m}" width="${largura - 2 * m}" height="${altura - 2 * m}"/></clipPath></defs>`;

        // Quadrícula
        for (let v = Math.ceil(x0 / gradeX) * gradeX; v <= x1 + 1e-9; v += gradeX) {
            const valor = limpo(v, gradeX);
            svg += `<line x1="${X(valor)}" y1="${m}" x2="${X(valor)}" y2="${altura - m}" stroke="var(--quadricula)"/>`;
        }
        for (let v = Math.ceil(y0 / gradeY) * gradeY; v <= y1 + 1e-9; v += gradeY) {
            const valor = limpo(v, gradeY);
            svg += `<line x1="${m}" y1="${Y(valor)}" x2="${largura - m}" y2="${Y(valor)}" stroke="var(--quadricula)"/>`;
        }

        // Números dos eixos (as caixas deles entram como obstáculo para os rótulos dos pontos)
        const numerosDosEixos = [];
        const caixaDoNumero = (texto, x, y, ancora) => {
            const w = Grafico.larguraDoTexto(texto);
            const inicio = ancora === 'middle' ? x - w / 2 : x - w;
            numerosDosEixos.push({ x0: inicio, y0: y - 12, x1: inicio + w, y1: y + 4 });
        };
        for (let v = Math.ceil(x0 / passoX) * passoX; v <= x1 + 1e-9; v += passoX) {
            const valor = limpo(v, passoX);
            if (Math.abs(valor) > passoX * 1e-6) {
                caixaDoNumero(f(valor), X(valor), Math.min(eixoX + 16, altura - 8), 'middle');
                svg += `<text x="${X(valor)}" y="${Math.min(eixoX + 16, altura - 8)}" text-anchor="middle" class="texto-svg" fill="var(--suave)">${f(valor)}</text>`;
            }
        }
        for (let v = Math.ceil(y0 / passoY) * passoY; v <= y1 + 1e-9; v += passoY) {
            const valor = limpo(v, passoY);
            if (Math.abs(valor) > passoY * 1e-6) {
                caixaDoNumero(f(valor), Math.max(eixoY - 6, 26), Y(valor) + 4, 'end');
                svg += `<text x="${Math.max(eixoY - 6, 26)}" y="${Y(valor) + 4}" text-anchor="end" class="texto-svg" fill="var(--suave)">${f(valor)}</text>`;
            }
        }

        // Eixos x e y
        svg += `<line x1="${m}" y1="${eixoX}" x2="${largura - m}" y2="${eixoX}" stroke="var(--suave)" stroke-width="1.5"/>`;
        svg += `<line x1="${eixoY}" y1="${m}" x2="${eixoY}" y2="${altura - m}" stroke="var(--suave)" stroke-width="1.5"/>`;
        svg += `<text x="${largura - m + 4}" y="${eixoX + 4}" class="texto-svg" fill="var(--suave)">x</text>`;
        svg += `<text x="${eixoY}" y="${m - 8}" text-anchor="middle" class="texto-svg" fill="var(--suave)">y</text>`;

        // Curvas das funções (recortadas para não invadir os números dos eixos)
        const funcoes = this.dados.funcoes || [];
        let curvas = '';
        let legendas = '';
        funcoes.forEach((funcao, k) => {
            const cor = Grafico.CORES[k % 2];
            let caminho = '';
            let desenhando = false;
            for (let i = 0; i <= 240; i++) {
                const x = x0 + ((x1 - x0) * i) / 240;
                const y = funcao(x);
                const foraDaTela = !isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0);
                if (foraDaTela) {
                    desenhando = false;
                    continue;
                }
                caminho += (desenhando ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1);
                desenhando = true;
            }
            curvas += `<path d="${caminho}" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round"/>`;

            if (this.dados.legendas) {
                legendas += `<text x="${m + 8 + k * 90}" y="${m - 10}" class="texto-svg" fill="${cor}">${this.dados.legendas[k]}</text>`;
            }
        });

        // Retas verticais (x = constante)
        (this.dados.verticais || []).forEach((x, k) => {
            const cor = Grafico.CORES[(k + funcoes.length) % 2];
            curvas += `<line x1="${X(x)}" y1="${m}" x2="${X(x)}" y2="${altura - m}" stroke="${cor}" stroke-width="${traco}"/>`;
        });
        // Polígonos (ex.: figura original e figura transformada), cada um com uma cor
        (this.dados.poligonos || []).forEach((poligono, k) => {
            const cor = Grafico.CORES[k % 2];
            const contorno = poligono.vertices.map((v) => `${X(v.x).toFixed(1)},${Y(v.y).toFixed(1)}`).join(' ');
            curvas += `<polygon points="${contorno}" fill="${cor}" fill-opacity=".18" stroke="${cor}" stroke-width="${traco}" stroke-linejoin="round"${k ? ' stroke-dasharray="8 5"' : ''}/>`;
            if (poligono.legenda) {
                legendas += `<text x="${m + 8 + k * 80}" y="${m - 10}" class="texto-svg" fill="${cor}">${poligono.legenda}</text>`;
            }
        });
        svg += `<g clip-path="url(#${this.idRecorte})">${curvas}</g>${legendas}`;

        // Pontos destacados (só os que estão na parte visível)
        const visiveis = (this.dados.pontos || [])
            .filter((ponto) => dentro(ponto.x, ponto.y))
            .map((ponto) => ({ ...ponto, px: X(ponto.x), py: Y(ponto.y) }));
        for (const ponto of visiveis) {
            svg += `<circle cx="${ponto.px}" cy="${ponto.py}" r="${raio}" fill="var(--marca-texto)" stroke="var(--tinta)" stroke-width="2"/>`;
        }
        // Linhas dos eixos também contam como obstáculo: rótulo riscado pelo eixo fica difícil de ler.
        const linhasDosEixos = [
            { x0: m, y0: eixoX - 2, x1: largura - m, y1: eixoX + 2 },
            { x0: eixoY - 2, y0: m, x1: eixoY + 2, y1: altura - m },
        ];
        const posicoes = Grafico.posicionarRotulos(visiveis, raio, { esquerda: m, topo: 0, direita: largura, baixo: altura }, [...numerosDosEixos, ...linhasDosEixos]);
        for (const { texto, x, y } of posicoes) {
            svg += `<text x="${x}" y="${y}" class="texto-svg" fill="var(--tinta)" stroke="var(--papel)" stroke-width="4" paint-order="stroke">${texto}</text>`;
        }

        this.area.innerHTML = `<svg width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Gráfico">${svg}</svg>`;
    }
}
