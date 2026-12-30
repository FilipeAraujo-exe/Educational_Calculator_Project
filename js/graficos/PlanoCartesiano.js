/**
 * Plano cartesiano interativo (canvas) da calculadora de gráficos.
 *
 * Desenha funções, retas verticais, curvas de equações com x e y, regiões de
 * inequações, pontos e polígonos. Mostra os pontos importantes (zeros, onde
 * corta o eixo y, máximos, mínimos e cruzamentos) e as coordenadas de onde o
 * aluno toca na curva.
 *
 * Zoom: rodinha do mouse, pinça com dois dedos ou botões + e −.
 * Mover: arrastar com o mouse ou com um dedo.
 *
 * Uso:
 *   const plano = new PlanoCartesiano(elemento);
 *   plano.mostrar(itens, parametros);  // itens de InterpretadorDeLinha + cor
 */
class PlanoCartesiano {
    static ESCALA_INICIAL = 40;     // pixels por unidade ao abrir
    static ESCALA_MIN = 1e-4;
    static ESCALA_MAX = 1e7;
    static PASSO_ZOOM = 1.4;
    static RAIO_TOQUE = 14;         // distância (px) para "pegar" um ponto ou a curva

    constructor(elemento) {
        this.elemento = elemento;
        this.itens = [];
        this.parametros = {};
        this.notaveis = [];
        this.marcado = null;     // ponto mostrado com as coordenadas
        this.dedos = new Map();
        this.quadroPedido = false;

        elemento.classList.add('plano');
        elemento.innerHTML = `
            <canvas class="plano-tela" aria-label="Plano cartesiano" role="img"></canvas>
            <div class="plano-etiqueta" hidden></div>
            <div class="plano-botoes" role="group" aria-label="Zoom do gráfico">
                <button type="button" data-acao="mais" aria-label="Aproximar" title="Aproximar">+</button>
                <button type="button" data-acao="menos" aria-label="Afastar" title="Afastar">−</button>
                <button type="button" data-acao="ajustar" aria-label="Enquadrar as curvas" title="Enquadrar as curvas">⤢</button>
                <button type="button" data-acao="inicio" aria-label="Voltar ao começo" title="Voltar ao começo">↺</button>
                <button type="button" data-acao="tela-cheia" aria-label="Tela cheia" title="Tela cheia">⛶</button>
            </div>`;
        this.tela = elemento.querySelector('canvas');
        this.pincel = this.tela.getContext('2d');
        this.etiqueta = elemento.querySelector('.plano-etiqueta');

        elemento.querySelector('.plano-botoes').addEventListener('click', (evento) => {
            const botao = evento.target.closest('button');
            if (botao) this.agir(botao.dataset.acao);
        });
        this.ligarGestos();
        document.addEventListener('fullscreenchange', () => {
            if (!document.fullscreenElement) elemento.classList.remove('plano-cheio');
            this.pedirDesenho();
        });
        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && elemento.classList.contains('plano-cheio') && !document.fullscreenElement) {
                elemento.classList.remove('plano-cheio');
                this.pedirDesenho();
            }
        });

        this.voltarAoInicio();
        new ResizeObserver(() => this.pedirDesenho()).observe(elemento);
    }

    /* ---------- Dados ---------- */

    /** itens: lista de { ...item do InterpretadorDeLinha, cor, visivel }. parametros: { a: 2, ... } */
    mostrar(itens, parametros = {}) {
        this.itens = itens;
        this.parametros = parametros;
        this.marcado = null;
        this.pedirDesenho(true);
    }

    /** Valores das letras para as contas: x, t (o mesmo eixo), y e os parâmetros. */
    ambiente(x, y = 0) {
        return { ...this.parametros, x, t: x, y };
    }

    funcaoDe(item) {
        const base = this.parametros;
        const env = { ...base, x: 0, t: 0, y: 0 };
        return (x) => {
            env.x = x;
            env.t = x;
            const y = item.f(env);
            return typeof y === 'number' ? y : NaN;
        };
    }

    get visiveis() {
        return this.itens.filter((item) => item.visivel !== false);
    }

    /* ---------- Vista (centro e escala) ---------- */

    // Ao exportar, o desenho é feito numa tela de fora com o mesmo tamanho da que está na página.
    get largura() {
        return this.tamanhoFixo ? this.tamanhoFixo.largura : this.tela.clientWidth || 1;
    }

    get altura() {
        return this.tamanhoFixo ? this.tamanhoFixo.altura : this.tela.clientHeight || 1;
    }

    voltarAoInicio() {
        this.vista = { cx: 0, cy: 0, ex: PlanoCartesiano.ESCALA_INICIAL, ey: PlanoCartesiano.ESCALA_INICIAL };
        this.pedirDesenho(true);
    }

    paraTelaX(x) {
        return this.largura / 2 + (x - this.vista.cx) * this.vista.ex;
    }

    paraTelaY(y) {
        return this.altura / 2 - (y - this.vista.cy) * this.vista.ey;
    }

    paraPlanoX(px) {
        return this.vista.cx + (px - this.largura / 2) / this.vista.ex;
    }

    paraPlanoY(py) {
        return this.vista.cy - (py - this.altura / 2) / this.vista.ey;
    }

    get limites() {
        return {
            x0: this.paraPlanoX(0), x1: this.paraPlanoX(this.largura),
            y0: this.paraPlanoY(this.altura), y1: this.paraPlanoY(0),
        };
    }

    /** Zoom mantendo parado o ponto da tela (px, py). */
    ampliar(fator, px = this.largura / 2, py = this.altura / 2) {
        const x = this.paraPlanoX(px);
        const y = this.paraPlanoY(py);
        const limitar = (e) => Math.min(PlanoCartesiano.ESCALA_MAX, Math.max(PlanoCartesiano.ESCALA_MIN, e));
        this.vista.ex = limitar(this.vista.ex * fator);
        this.vista.ey = limitar(this.vista.ey * fator);
        this.vista.cx = x - (px - this.largura / 2) / this.vista.ex;
        this.vista.cy = y + (py - this.altura / 2) / this.vista.ey;
        this.pedirDesenho(true);
    }

    arrastar(dx, dy) {
        this.vista.cx -= dx / this.vista.ex;
        this.vista.cy += dy / this.vista.ey;
        this.pedirDesenho(true);
    }

    /** Ajusta a altura do quadro para caber as funções que estão na tela (e os pontos). */
    enquadrar() {
        const { x0, x1 } = this.limites;
        const ys = [];
        const xs = [];
        for (const item of this.visiveis) {
            if (item.tipo === 'funcao' || item.tipo === 'regiao') {
                const f = this.funcaoDe(item);
                for (let i = 0; i <= 200; i++) {
                    const y = f(x0 + ((x1 - x0) * i) / 200);
                    if (isFinite(y)) ys.push(y);
                }
            } else if (item.tipo === 'pontos' || item.tipo === 'poligono') {
                const env = this.ambiente(0);
                for (const ponto of item.lista) {
                    xs.push(ponto.x(env));
                    ys.push(ponto.y(env));
                }
            }
        }
        if (!ys.length) return this.voltarAoInicio();
        // Corta os 2% de cada ponta (assíntotas não esticam o quadro até o infinito).
        ys.sort((a, b) => a - b);
        const corte = Math.floor(ys.length * 0.02);
        let menor = ys[corte];
        let maior = ys[ys.length - 1 - corte];
        // Só pontos e polígonos (sem função): enquadra também na horizontal.
        if (xs.length && !this.visiveis.some((item) => item.tipo === 'funcao' || item.tipo === 'regiao')) {
            const xMenor = Math.min(...xs);
            const xMaior = Math.max(...xs);
            const folgaX = Math.max((xMaior - xMenor) * 0.15, 1);
            this.vista.cx = (xMenor + xMaior) / 2;
            this.vista.ex = this.largura / (xMaior - xMenor + 2 * folgaX);
        }
        if (maior - menor < 1e-9) {
            menor -= 1;
            maior += 1;
        }
        const folga = (maior - menor) * 0.12;
        this.vista.cy = (menor + maior) / 2;
        this.vista.ey = this.altura / (maior - menor + 2 * folga);
        this.pedirDesenho(true);
    }

    agir(acao) {
        if (acao === 'mais') this.ampliar(PlanoCartesiano.PASSO_ZOOM);
        else if (acao === 'menos') this.ampliar(1 / PlanoCartesiano.PASSO_ZOOM);
        else if (acao === 'inicio') this.voltarAoInicio();
        else if (acao === 'ajustar') this.enquadrar();
        else if (acao === 'tela-cheia') this.alternarTelaCheia();
    }

    alternarTelaCheia() {
        const cheio = this.elemento.classList.toggle('plano-cheio');
        if (cheio && this.elemento.requestFullscreen) {
            this.elemento.requestFullscreen().catch(() => {});
        } else if (!cheio && document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        }
        this.pedirDesenho(true);
    }

    /* ---------- Gestos ---------- */

    posicao(evento) {
        const caixa = this.tela.getBoundingClientRect();
        return { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
    }

    ligarGestos() {
        const tela = this.tela;
        tela.style.touchAction = 'none';

        tela.addEventListener('wheel', (evento) => {
            evento.preventDefault();
            const { x, y } = this.posicao(evento);
            this.ampliar(Math.exp(-evento.deltaY * (evento.ctrlKey ? 0.01 : 0.0015)), x, y);
        }, { passive: false });

        tela.addEventListener('pointerdown', (evento) => {
            tela.setPointerCapture(evento.pointerId);
            const p = this.posicao(evento);
            this.dedos.set(evento.pointerId, { ...p, inicio: p, moveu: false });
        });

        tela.addEventListener('pointermove', (evento) => {
            const p = this.posicao(evento);
            const dedo = this.dedos.get(evento.pointerId);
            if (!dedo) {
                // Mouse passando por cima: mostra as coordenadas da curva mais perto.
                if (evento.pointerType === 'mouse') this.marcarPerto(p.x, p.y, false);
                return;
            }
            if (this.dedos.size === 2) {
                const [a, b] = [...this.dedos.values()];
                const outro = a === dedo ? b : a;
                const antes = Math.hypot(dedo.x - outro.x, dedo.y - outro.y);
                const depois = Math.hypot(p.x - outro.x, p.y - outro.y);
                if (antes > 0 && depois > 0) {
                    this.ampliar(depois / antes, (p.x + outro.x) / 2, (p.y + outro.y) / 2);
                }
                this.arrastar((p.x - dedo.x) / 2, (p.y - dedo.y) / 2);
                a.moveu = b.moveu = true;
            } else {
                if (Math.hypot(p.x - dedo.inicio.x, p.y - dedo.inicio.y) > 5) dedo.moveu = true;
                if (dedo.moveu) this.arrastar(p.x - dedo.x, p.y - dedo.y);
            }
            dedo.x = p.x;
            dedo.y = p.y;
        });

        const soltar = (evento) => {
            const dedo = this.dedos.get(evento.pointerId);
            this.dedos.delete(evento.pointerId);
            // Toque sem arrastar: marca o ponto da curva ali.
            if (dedo && !dedo.moveu && evento.type === 'pointerup' && !this.dedos.size) {
                const p = this.posicao(evento);
                this.marcarPerto(p.x, p.y, true);
            }
        };
        tela.addEventListener('pointerup', soltar);
        tela.addEventListener('pointercancel', soltar);
        tela.addEventListener('pointerleave', (evento) => {
            if (evento.pointerType === 'mouse' && !this.dedos.size && this.marcado && !this.marcado.fixo) {
                this.marcado = null;
                this.pedirDesenho();
            }
        });
    }

    /** Procura um ponto importante ou um ponto da curva perto de (px, py). */
    marcarPerto(px, py, fixo) {
        const raio = PlanoCartesiano.RAIO_TOQUE * (fixo ? 1.4 : 1);
        let melhor = null;
        let distancia = raio;
        for (const ponto of this.notaveis) {
            const d = Math.hypot(this.paraTelaX(ponto.x) - px, this.paraTelaY(ponto.y) - py);
            if (d < distancia) {
                distancia = d;
                melhor = { ...ponto };
            }
        }
        if (!melhor) {
            const x = this.paraPlanoX(px);
            for (const item of this.visiveis) {
                if (item.tipo !== 'funcao') continue;
                const y = this.funcaoDe(item)(x);
                if (!isFinite(y)) continue;
                const d = Math.abs(this.paraTelaY(y) - py);
                if (d < distancia) {
                    distancia = d;
                    melhor = { x, y, cor: item.cor, rotulo: '' };
                }
            }
        }
        if (!melhor && this.marcado && this.marcado.fixo && !fixo) return;
        this.marcado = melhor ? { ...melhor, fixo } : null;
        this.pedirDesenho();
    }

    /* ---------- Desenho ---------- */

    /** Junta vários pedidos num só desenho por quadro. "analisar" recalcula os pontos importantes. */
    pedirDesenho(analisar = false) {
        if (analisar) {
            clearTimeout(this.esperaAnalise);
            this.esperaAnalise = setTimeout(() => {
                this.calcularNotaveis();
                this.pedirDesenho();
            }, 140);
        }
        if (this.quadroPedido) return;
        this.quadroPedido = true;
        requestAnimationFrame(() => {
            this.quadroPedido = false;
            this.desenhar();
        });
    }

    prepararTela() {
        const razao = this.razaoFixa || window.devicePixelRatio || 1;
        const w = Math.round(this.largura * razao);
        const h = Math.round(this.altura * razao);
        if (this.tela.width !== w || this.tela.height !== h) {
            this.tela.width = w;
            this.tela.height = h;
        }
        this.pincel.setTransform(razao, 0, 0, razao, 0, 0);
        this.pincel.clearRect(0, 0, this.largura, this.altura);
    }

    desenhar() {
        this.prepararTela();
        this.desenharQuadricula();
        for (const item of this.visiveis) {
            try {
                this.desenharItem(item);
            } catch (erro) {
                // Um item com conta impossível não impede os outros de aparecer.
            }
        }
        this.desenharNotaveis();
        this.desenharMarcado();
    }

    /** Passo "redondo" (1, 2, 5, 10, 20, 50...) para ter uma linha a cada ~"pixels". */
    static passo(escala, pixels = 80) {
        const bruto = pixels / escala;
        const ordem = 10 ** Math.floor(Math.log10(bruto));
        const normal = bruto / ordem;
        const fator = normal < 1.5 ? 1 : normal < 3.5 ? 2 : normal < 7.5 ? 5 : 10;
        return fator * ordem;
    }

    static rotuloDoNumero(valor, passo) {
        const casas = Math.max(0, -Math.floor(Math.log10(passo) + 1e-9));
        if (Math.abs(valor) >= 1e6 || (Math.abs(valor) < 1e-4 && valor !== 0)) {
            return valor.toExponential(1).replace('.', ',').replace('e', '·10^').replace('+', '');
        }
        return valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: Math.min(casas, 10) }).replace('-', '−');
    }

    nomesDosEixos() {
        const funcoes = this.visiveis.filter((item) => item.tipo === 'funcao');
        if (funcoes.length && funcoes.every((item) => item.doTempo)) {
            const nomes = [...new Set(funcoes.map((item) => item.nome.replace(/\(t\)$/, '')))];
            return { x: 't', y: nomes.length === 1 ? nomes[0] : 'y' };
        }
        return { x: 'x', y: 'y' };
    }

    desenharQuadricula() {
        const p = this.pincel;
        const { x0, x1, y0, y1 } = this.limites;
        const W = this.largura;
        const H = this.altura;
        const passoX = PlanoCartesiano.passo(this.vista.ex);
        const passoY = PlanoCartesiano.passo(this.vista.ey);

        const linhas = (passo, inicio, fim, cor, largura, vertical) => {
            p.beginPath();
            for (let v = Math.ceil(inicio / passo) * passo; v <= fim; v += passo) {
                const pos = Math.round(vertical ? this.paraTelaX(v) : this.paraTelaY(v)) + 0.5;
                if (vertical) {
                    p.moveTo(pos, 0);
                    p.lineTo(pos, H);
                } else {
                    p.moveTo(0, pos);
                    p.lineTo(W, pos);
                }
            }
            p.strokeStyle = cor;
            p.lineWidth = largura;
            p.stroke();
        };
        // Quadradinhos menores (5 por divisão) e as linhas principais.
        linhas(passoX / 5, x0, x1, '#f1f1f1', 1, true);
        linhas(passoY / 5, y0, y1, '#f1f1f1', 1, false);
        linhas(passoX, x0, x1, '#dcdcdc', 1, true);
        linhas(passoY, y0, y1, '#dcdcdc', 1, false);

        // Eixos (presos na borda quando saem da tela, para os números continuarem visíveis).
        const eixoX = Math.round(this.paraTelaY(0)) + 0.5;
        const eixoY = Math.round(this.paraTelaX(0)) + 0.5;
        p.strokeStyle = '#000';
        p.lineWidth = 1.5;
        p.beginPath();
        if (eixoX >= 0 && eixoX <= H) {
            p.moveTo(0, eixoX);
            p.lineTo(W, eixoX);
        }
        if (eixoY >= 0 && eixoY <= W) {
            p.moveTo(eixoY, 0);
            p.lineTo(eixoY, H);
        }
        p.stroke();

        // Números dos eixos
        p.font = '12px Arial, Helvetica, sans-serif';
        p.fillStyle = '#000';
        const contorno = (texto, x, y) => {
            p.lineWidth = 3;
            p.strokeStyle = 'rgba(255,255,255,0.9)';
            p.strokeText(texto, x, y);
            p.fillText(texto, x, y);
        };
        const linhaDosNumerosX = Math.min(Math.max(eixoX + 4, 4), H - 18);
        p.textAlign = 'center';
        p.textBaseline = 'top';
        for (let v = Math.ceil(x0 / passoX) * passoX; v <= x1; v += passoX) {
            if (Math.abs(v) < passoX / 2) continue;
            contorno(PlanoCartesiano.rotuloDoNumero(v, passoX), this.paraTelaX(v), linhaDosNumerosX);
        }
        const colunaDosNumerosY = Math.min(Math.max(eixoY - 5, 30), W - 5);
        p.textAlign = 'right';
        p.textBaseline = 'middle';
        for (let v = Math.ceil(y0 / passoY) * passoY; v <= y1; v += passoY) {
            if (Math.abs(v) < passoY / 2) continue;
            contorno(PlanoCartesiano.rotuloDoNumero(v, passoY), colunaDosNumerosY, this.paraTelaY(v));
        }
        if (eixoX >= 0 && eixoX <= H && eixoY >= 0 && eixoY <= W) {
            p.textAlign = 'right';
            p.textBaseline = 'top';
            contorno('0', eixoY - 5, eixoX + 4);
        }

        // Nomes dos eixos (x e y, ou t e s nas funções do tempo)
        const nomes = this.nomesDosEixos();
        p.font = 'italic bold 14px Arial, Helvetica, sans-serif';
        if (eixoX >= 0 && eixoX <= H) {
            p.textAlign = 'right';
            p.textBaseline = 'bottom';
            contorno(nomes.x, W - 6, eixoX - 4);
        }
        if (eixoY >= 0 && eixoY <= W) {
            p.textAlign = 'left';
            p.textBaseline = 'top';
            contorno(nomes.y, eixoY + 6, 6);
        }
    }

    desenharItem(item) {
        const desenhos = {
            funcao: () => this.desenharFuncao(item),
            vertical: () => this.desenharVertical(item),
            implicita: () => this.desenharImplicita(item.F, item.cor, false),
            regiao: () => this.desenharRegiao(item),
            regiaoVertical: () => this.desenharRegiaoVertical(item),
            regiaoImplicita: () => this.desenharRegiaoImplicita(item),
            pontos: () => this.desenharPontos(item),
            poligono: () => this.desenharPoligono(item),
        };
        const desenho = desenhos[item.tipo];
        if (desenho) desenho();
    }

    /** Pontos da curva y = f(x) de uma ponta à outra da tela, em trechos (quebra nas assíntotas e buracos). */
    trechosDaFuncao(f) {
        const W = this.largura;
        const H = this.altura;
        const limite = H * 50;
        const trechos = [];
        let atual = [];
        const fechar = () => {
            if (atual.length > 1) trechos.push(atual);
            atual = [];
        };
        const ty = (y) => Math.max(-limite, Math.min(limite, this.paraTelaY(y)));

        // Subdivide onde a curva muda rápido (fica lisa perto de √x, tg x...).
        const segmento = (pxA, yA, pxB, yB, nivel) => {
            const bomA = isFinite(yA);
            const bomB = isFinite(yB);
            const pyA = this.paraTelaY(yA);
            const pyB = this.paraTelaY(yB);
            const precisa = (bomA !== bomB) || (bomA && bomB && Math.abs(pyB - pyA) > 3);
            if (nivel < 7 && precisa) {
                const pxM = (pxA + pxB) / 2;
                const yM = f(this.paraPlanoX(pxM));
                // Assíntota: o meio sai para fora dos dois lados com sinais trocados (1/x, tg x).
                if (bomA && bomB && isFinite(yM) && nivel >= 4 && Math.abs(pyB - pyA) > H) {
                    const fora = (yM > Math.max(yA, yB) || yM < Math.min(yA, yB));
                    if (fora || Math.sign(yA) !== Math.sign(yB)) {
                        segmento(pxA, yA, pxM, yM, nivel + 1);
                        segmento(pxM, yM, pxB, yB, nivel + 1);
                        return;
                    }
                }
                segmento(pxA, yA, pxM, yM, nivel + 1);
                segmento(pxM, yM, pxB, yB, nivel + 1);
                return;
            }
            if (!bomB) {
                fechar();
                return;
            }
            if (!bomA) {
                fechar();
                atual.push([pxB, ty(yB)]);
                return;
            }
            // Salto enorme no último nível = assíntota: não liga os dois lados.
            if (Math.abs(pyB - pyA) > H * 2) {
                fechar();
                atual.push([pxB, ty(yB)]);
                return;
            }
            if (!atual.length) atual.push([pxA, ty(yA)]);
            atual.push([pxB, ty(yB)]);
        };

        const passo = 2;
        let pxAnterior = -passo;
        let yAnterior = f(this.paraPlanoX(pxAnterior));
        for (let px = 0; px <= W + passo; px += passo) {
            const y = f(this.paraPlanoX(px));
            segmento(pxAnterior, yAnterior, px, y, 0);
            pxAnterior = px;
            yAnterior = y;
        }
        fechar();
        return trechos;
    }

    tracar(trechos, cor, largura = 2.5, tracejado = false) {
        const p = this.pincel;
        p.save();
        p.strokeStyle = cor;
        p.lineWidth = largura;
        p.lineJoin = 'round';
        p.lineCap = 'round';
        p.setLineDash(tracejado ? [8, 6] : []);
        p.beginPath();
        for (const trecho of trechos) {
            p.moveTo(trecho[0][0], trecho[0][1]);
            for (let i = 1; i < trecho.length; i++) p.lineTo(trecho[i][0], trecho[i][1]);
        }
        p.stroke();
        p.restore();
    }

    desenharFuncao(item) {
        this.tracar(this.trechosDaFuncao(this.funcaoDe(item)), item.cor);
    }

    desenharVertical(item) {
        const x = item.valor(this.ambiente(0));
        if (!isFinite(x)) return;
        const px = this.paraTelaX(x);
        this.tracar([[[px, 0], [px, this.altura]]], item.cor, 2.5, item.estrita);
    }

    /** Curva F(x, y) = 0 pelo método dos quadradinhos (marching squares). */
    linhasImplicitas(F) {
        const W = this.largura;
        const H = this.altura;
        const lado = 4;
        const colunas = Math.ceil(W / lado) + 1;
        const linhas = Math.ceil(H / lado) + 1;
        const env = this.ambiente(0);
        const valor = (px, py) => {
            env.x = this.paraPlanoX(px);
            env.t = env.x;
            env.y = this.paraPlanoY(py);
            const v = F(env);
            return typeof v === 'number' ? v : NaN;
        };
        const grade = new Float64Array(colunas * linhas);
        for (let j = 0; j < linhas; j++) {
            for (let i = 0; i < colunas; i++) grade[j * colunas + i] = valor(i * lado, j * lado);
        }
        const segmentos = [];
        const cruzamento = (pa, pb, va, vb) => {
            const t = va / (va - vb);
            return [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t];
        };
        for (let j = 0; j < linhas - 1; j++) {
            for (let i = 0; i < colunas - 1; i++) {
                const cantos = [
                    { v: grade[j * colunas + i], p: [i * lado, j * lado] },
                    { v: grade[j * colunas + i + 1], p: [(i + 1) * lado, j * lado] },
                    { v: grade[(j + 1) * colunas + i + 1], p: [(i + 1) * lado, (j + 1) * lado] },
                    { v: grade[(j + 1) * colunas + i], p: [i * lado, (j + 1) * lado] },
                ];
                if (cantos.some((c) => !isFinite(c.v))) continue;
                const pontos = [];
                for (let k = 0; k < 4; k++) {
                    const a = cantos[k];
                    const b = cantos[(k + 1) % 4];
                    if ((a.v < 0) !== (b.v < 0)) pontos.push(cruzamento(a.p, b.p, a.v, b.v));
                }
                if (pontos.length < 2) continue;
                // Troca de sinal por "pulo" (como 1/x) não é curva: o valor no meio é enorme.
                const meio = valor(i * lado + lado / 2, j * lado + lado / 2);
                const maior = Math.max(...cantos.map((c) => Math.abs(c.v)));
                if (!isFinite(meio) || Math.abs(meio) > maior * 2) continue;
                segmentos.push([pontos[0], pontos[1]]);
                if (pontos.length === 4) segmentos.push([pontos[2], pontos[3]]);
            }
        }
        return segmentos;
    }

    desenharImplicita(F, cor, tracejado) {
        this.tracar(this.linhasImplicitas(F), cor, 2.5, tracejado);
    }

    pintar(cor, desenho) {
        const p = this.pincel;
        p.save();
        p.globalAlpha = 0.22;
        p.fillStyle = cor;
        desenho(p);
        p.restore();
    }

    desenharRegiao(item) {
        const f = this.funcaoDe(item);
        const acima = item.sinal === '>' || item.sinal === '>=';
        const H = this.altura;
        this.pintar(item.cor, (p) => {
            p.beginPath();
            for (let px = 0; px <= this.largura; px += 1) {
                const y = f(this.paraPlanoX(px + 0.5));
                if (!isFinite(y)) continue;
                const py = Math.max(-1, Math.min(H + 1, this.paraTelaY(y)));
                if (acima) p.rect(px, 0, 1, py);
                else p.rect(px, py, 1, H - py);
            }
            p.fill();
        });
        this.tracar(this.trechosDaFuncao(f), item.cor, 2.5, item.estrita);
    }

    desenharRegiaoVertical(item) {
        const x = item.valor(this.ambiente(0));
        if (!isFinite(x)) return;
        const px = Math.max(-1, Math.min(this.largura + 1, this.paraTelaX(x)));
        const esquerda = item.sinal === '<' || item.sinal === '<=';
        this.pintar(item.cor, (p) => {
            if (esquerda) p.fillRect(0, 0, px, this.altura);
            else p.fillRect(px, 0, this.largura - px, this.altura);
        });
        this.tracar([[[px, 0], [px, this.altura]]], item.cor, 2.5, item.estrita);
    }

    desenharRegiaoImplicita(item) {
        const lado = 3;
        const env = this.ambiente(0);
        const vale = (v) => (item.sinal === '<' || item.sinal === '<=' ? v < 0 : v > 0);
        this.pintar(item.cor, (p) => {
            p.beginPath();
            for (let py = 0; py < this.altura; py += lado) {
                env.y = this.paraPlanoY(py + lado / 2);
                for (let px = 0; px < this.largura; px += lado) {
                    env.x = this.paraPlanoX(px + lado / 2);
                    env.t = env.x;
                    const v = item.F(env);
                    if (isFinite(v) && vale(v)) p.rect(px, py, lado, lado);
                }
            }
            p.fill();
        });
        this.desenharImplicita(item.F, item.cor, item.estrita);
    }

    bolinha(px, py, cor, raio = 5, vazada = false) {
        const p = this.pincel;
        p.beginPath();
        p.arc(px, py, raio, 0, Math.PI * 2);
        p.fillStyle = vazada ? '#fff' : cor;
        p.fill();
        p.lineWidth = 2;
        p.strokeStyle = vazada ? cor : '#fff';
        p.stroke();
    }

    textoDoPonto(texto, px, py, cor = '#000') {
        const p = this.pincel;
        p.font = 'bold 13px Arial, Helvetica, sans-serif';
        p.textAlign = 'left';
        p.textBaseline = 'bottom';
        p.lineWidth = 3;
        p.strokeStyle = 'rgba(255,255,255,0.95)';
        p.strokeText(texto, px + 8, py - 6);
        p.fillStyle = cor;
        p.fillText(texto, px + 8, py - 6);
    }

    coordenadasDoItem(item) {
        const env = this.ambiente(0);
        return item.lista.map((ponto) => ({ nome: ponto.nome, x: ponto.x(env), y: ponto.y(env) }));
    }

    desenharPontos(item) {
        for (const ponto of this.coordenadasDoItem(item)) {
            if (!isFinite(ponto.x) || !isFinite(ponto.y)) continue;
            const px = this.paraTelaX(ponto.x);
            const py = this.paraTelaY(ponto.y);
            this.bolinha(px, py, item.cor, 5.5);
            const nome = ponto.nome ? `${ponto.nome} ` : '';
            this.textoDoPonto(`${nome}${AnaliseDeFuncao.ponto(ponto.x, ponto.y)}`, px, py, item.cor);
        }
    }

    desenharPoligono(item) {
        const vertices = this.coordenadasDoItem(item).filter((v) => isFinite(v.x) && isFinite(v.y));
        if (vertices.length < 2) return;
        const caminho = (p) => {
            p.beginPath();
            vertices.forEach((v, i) => {
                const px = this.paraTelaX(v.x);
                const py = this.paraTelaY(v.y);
                if (i) p.lineTo(px, py);
                else p.moveTo(px, py);
            });
            p.closePath();
        };
        this.pintar(item.cor, (p) => {
            caminho(p);
            p.fill();
        });
        const p = this.pincel;
        p.save();
        caminho(p);
        p.strokeStyle = item.cor;
        p.lineWidth = 2.5;
        p.lineJoin = 'round';
        p.stroke();
        p.restore();
        for (const v of vertices) {
            const px = this.paraTelaX(v.x);
            const py = this.paraTelaY(v.y);
            this.bolinha(px, py, item.cor, 4.5);
            if (v.nome) this.textoDoPonto(v.nome, px, py, item.cor);
        }
    }

    /* ---------- Pontos importantes ---------- */

    /** Zeros, corte no eixo y, máximos, mínimos e cruzamentos das funções que estão na tela. */
    calcularNotaveis() {
        const { x0, x1, y0, y1 } = this.limites;
        const dentro = (p) => isFinite(p.y) && p.y >= y0 && p.y <= y1 && p.x >= x0 && p.x <= x1;
        const funcoes = this.visiveis.filter((item) => item.tipo === 'funcao');
        const notaveis = [];
        const nomes = this.nomesDosEixos();
        for (const item of funcoes) {
            const f = this.funcaoDe(item);
            const zeros = AnaliseDeFuncao.zeros(f, x0, x1).slice(0, AnaliseDeFuncao.MAXIMO_DE_PONTOS);
            for (const x of zeros) notaveis.push({ x, y: 0, cor: item.cor, rotulo: 'zero', indice: item.indice });
            const corte = AnaliseDeFuncao.cortaEixoY(f, x0, x1);
            if (corte && !zeros.some((x) => Math.abs(x) < 1e-9)) {
                notaveis.push({ ...corte, cor: item.cor, rotulo: `corta o eixo ${nomes.y}`, indice: item.indice });
            }
            const extremos = AnaliseDeFuncao.extremos(f, x0, x1).filter(dentro).slice(0, AnaliseDeFuncao.MAXIMO_DE_PONTOS);
            for (const e of extremos) notaveis.push({ x: e.x, y: e.y, cor: item.cor, rotulo: e.tipo, indice: item.indice });
        }
        for (let i = 0; i < funcoes.length; i++) {
            for (let j = i + 1; j < funcoes.length; j++) {
                const cruzamentos = AnaliseDeFuncao.intersecoes(this.funcaoDe(funcoes[i]), this.funcaoDe(funcoes[j]), x0, x1)
                    .filter(dentro)
                    .slice(0, AnaliseDeFuncao.MAXIMO_DE_PONTOS);
                for (const c of cruzamentos) notaveis.push({ ...c, cor: '#000', rotulo: 'cruzamento', pares: [funcoes[i].indice, funcoes[j].indice] });
            }
        }
        this.notaveis = notaveis.filter(dentro);
    }

    desenharNotaveis() {
        for (const ponto of this.notaveis) {
            this.bolinha(this.paraTelaX(ponto.x), this.paraTelaY(ponto.y), '#6b6b6b', 4, true);
        }
    }

    desenharMarcado() {
        if (this.tamanhoFixo) return; // a etiqueta das coordenadas não vai para a imagem exportada
        const m = this.marcado;
        if (!m) {
            this.etiqueta.hidden = true;
            return;
        }
        const px = this.paraTelaX(m.x);
        const py = this.paraTelaY(m.y);
        this.bolinha(px, py, m.cor || '#000', 6);
        this.etiqueta.hidden = false;
        this.etiqueta.innerHTML = (m.rotulo ? `<small>${Formatador.escapar(m.rotulo)}</small>` : '') +
            `<strong>${AnaliseDeFuncao.ponto(m.x, m.y)}</strong>`;
        // A etiqueta fica perto do ponto, sem sair da tela.
        const largura = this.etiqueta.offsetWidth;
        const altura = this.etiqueta.offsetHeight;
        const esquerda = Math.min(Math.max(px + 12, 4), this.largura - largura - 4);
        const topo = py - altura - 12 < 4 ? py + 14 : py - altura - 12;
        this.etiqueta.style.left = `${esquerda}px`;
        this.etiqueta.style.top = `${Math.min(topo, this.altura - altura - 4)}px`;
    }

    /**
     * Desenha o gráfico numa tela nova, "escala" vezes mais nítida, com fundo branco.
     * "legenda": lista de { cor, texto } escrita embaixo do plano (qual curva é qual).
     */
    exportar(escala = 2, legenda = []) {
        const largura = this.largura;
        const altura = this.altura;
        const tela = this.tela;
        const pincel = this.pincel;
        const plano = document.createElement('canvas');
        try {
            this.tela = plano;
            this.pincel = plano.getContext('2d');
            this.tamanhoFixo = { largura, altura };
            this.razaoFixa = escala;
            this.desenhar();
        } finally {
            this.tela = tela;
            this.pincel = pincel;
            this.tamanhoFixo = null;
            this.razaoFixa = null;
        }

        // Legenda: uma linha por curva, com a cor dela; e o nome do site no canto.
        const medir = document.createElement('canvas').getContext('2d');
        medir.font = 'bold 15px Arial, Helvetica, sans-serif';
        const linhas = [];
        for (const item of legenda) {
            let texto = item.texto;
            while (medir.measureText(texto).width > largura - 60 && texto.length > 4) texto = texto.slice(0, -2);
            linhas.push({ cor: item.cor, texto: texto === item.texto ? texto : `${texto}…` });
        }
        const alturaLegenda = (linhas.length ? 16 + linhas.length * 24 : 0) + 26;
        const final = document.createElement('canvas');
        final.width = Math.round(largura * escala);
        final.height = Math.round((altura + alturaLegenda) * escala);
        const p = final.getContext('2d');
        p.scale(escala, escala);
        p.fillStyle = '#fff';
        p.fillRect(0, 0, largura, altura + alturaLegenda);
        p.drawImage(plano, 0, 0, largura, altura);
        p.strokeStyle = '#898989';
        p.lineWidth = 1;
        p.strokeRect(0.5, 0.5, largura - 1, altura - 1);
        p.textBaseline = 'middle';
        linhas.forEach((linha, i) => {
            const y = altura + 20 + i * 24;
            p.fillStyle = linha.cor;
            p.fillRect(14, y - 3, 26, 6);
            p.fillStyle = '#000';
            p.font = 'bold 15px Arial, Helvetica, sans-serif';
            p.fillText(linha.texto, 50, y);
        });
        p.font = '12px Arial, Helvetica, sans-serif';
        p.fillStyle = '#6b6b6b';
        p.textAlign = 'right';
        p.fillText('Feito no QuantixLab', largura - 10, altura + alturaLegenda - 13);
        return final;
    }
}
