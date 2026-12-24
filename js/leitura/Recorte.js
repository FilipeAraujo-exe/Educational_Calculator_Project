/**
 * Recorte da foto, como num scanner: mostra a imagem com um retângulo que o
 * aluno ajusta (arrastando o meio ou os cantos) para deixar só a conta.
 * A leitura fica bem melhor quando o leitor vê só a conta, grande, sem o resto da folha.
 *
 * O retângulo é guardado em frações da imagem (0 a 1), então funciona em qualquer tamanho de tela.
 */
class Recorte {
    /** Menor tamanho do retângulo, em fração da imagem. */
    static MINIMO = 0.08;

    /**
     * @param area elemento que recebe a imagem e o retângulo.
     */
    constructor(area) {
        this.area = area;
        this.fonte = null;
        this.caixa = { x: 0, y: 0, w: 1, h: 1 };
        this.arrasto = null;

        area.innerHTML = `
            <canvas class="recorte-imagem"></canvas>
            <div class="recorte-caixa" role="group" aria-label="Parte da foto que será lida">
                <span class="alca" data-alca="nw"></span>
                <span class="alca" data-alca="ne"></span>
                <span class="alca" data-alca="sw"></span>
                <span class="alca" data-alca="se"></span>
            </div>`;
        this.tela = area.querySelector('.recorte-imagem');
        this.elCaixa = area.querySelector('.recorte-caixa');
        this.ligarGestos();
    }

    /**
     * Mostra a foto para recortar.
     * @param fonte canvas com a foto inteira.
     * @param caixa retângulo inicial {x, y, w, h} em frações (padrão: a foto quase inteira).
     */
    abrir(fonte, caixa = { x: 0.04, y: 0.04, w: 0.92, h: 0.92 }) {
        this.fonte = fonte;
        this.caixa = { ...caixa };

        // Mostra uma cópia menor (mais leve no celular); o recorte usa a foto original.
        const maior = Math.max(fonte.width, fonte.height);
        const escala = Math.min(1, 1400 / maior);
        this.tela.width = Math.round(fonte.width * escala);
        this.tela.height = Math.round(fonte.height * escala);
        this.tela.getContext('2d').drawImage(fonte, 0, 0, this.tela.width, this.tela.height);
        this.area.style.aspectRatio = `${fonte.width} / ${fonte.height}`;
        this.area.style.setProperty('--proporcao', fonte.width / fonte.height);
        this.desenharCaixa();
    }

    /** Devolve um canvas só com a parte escolhida, na resolução original. */
    recortar() {
        const { x, y, w, h } = this.caixa;
        const fonte = this.fonte;
        const sx = Math.round(x * fonte.width);
        const sy = Math.round(y * fonte.height);
        const sw = Math.max(1, Math.round(w * fonte.width));
        const sh = Math.max(1, Math.round(h * fonte.height));
        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        canvas.getContext('2d').drawImage(fonte, sx, sy, sw, sh, 0, 0, sw, sh);
        return canvas;
    }

    desenharCaixa() {
        const { x, y, w, h } = this.caixa;
        Object.assign(this.elCaixa.style, {
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            width: `${w * 100}%`,
            height: `${h * 100}%`,
        });
    }

    /* ---------- Arrastar ---------- */

    /** Posição do dedo em frações da imagem. */
    posicao(evento) {
        const r = this.area.getBoundingClientRect();
        return { x: (evento.clientX - r.left) / r.width, y: (evento.clientY - r.top) / r.height };
    }

    ligarGestos() {
        this.elCaixa.addEventListener('pointerdown', (evento) => {
            evento.preventDefault();
            const alca = evento.target.closest('.alca');
            this.arrasto = {
                tipo: alca ? alca.dataset.alca : 'mover',
                inicio: this.posicao(evento),
                caixa: { ...this.caixa },
            };
            try {
                this.elCaixa.setPointerCapture(evento.pointerId);
            } catch {
                // alguns navegadores recusam; o arrasto continua funcionando
            }
        });

        this.elCaixa.addEventListener('pointermove', (evento) => {
            if (!this.arrasto) return;
            const p = this.posicao(evento);
            const dx = p.x - this.arrasto.inicio.x;
            const dy = p.y - this.arrasto.inicio.y;
            this.caixa = Recorte.ajustar(this.arrasto.caixa, this.arrasto.tipo, dx, dy);
            this.desenharCaixa();
        });

        const soltar = () => (this.arrasto = null);
        this.elCaixa.addEventListener('pointerup', soltar);
        this.elCaixa.addEventListener('pointercancel', soltar);
    }

    /** Novo retângulo depois de mover o meio ("mover") ou um canto (nw, ne, sw, se). */
    static ajustar(c, tipo, dx, dy) {
        const min = Recorte.MINIMO;
        const prender = (v, a, b) => Math.min(b, Math.max(a, v));

        if (tipo === 'mover') {
            return {
                x: prender(c.x + dx, 0, 1 - c.w),
                y: prender(c.y + dy, 0, 1 - c.h),
                w: c.w,
                h: c.h,
            };
        }

        let esquerda = c.x;
        let topo = c.y;
        let direita = c.x + c.w;
        let baixo = c.y + c.h;
        if (tipo.includes('w')) esquerda = prender(esquerda + dx, 0, direita - min);
        if (tipo.includes('e')) direita = prender(direita + dx, esquerda + min, 1);
        if (tipo.includes('n')) topo = prender(topo + dy, 0, baixo - min);
        if (tipo.includes('s')) baixo = prender(baixo + dy, topo + min, 1);
        return { x: esquerda, y: topo, w: direita - esquerda, h: baixo - topo };
    }
}
