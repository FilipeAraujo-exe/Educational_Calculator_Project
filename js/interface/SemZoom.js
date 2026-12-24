/**
 * Tira o zoom da página inteira.
 * - Celular: o viewport (maximum-scale=1, user-scalable=no) e o CSS
 *   (touch-action: manipulation) cuidam da pinça e do toque duplo no Android;
 *   o Safari do iPhone ignora o viewport, então o gesto de pinça é cancelado aqui.
 * - Computador: cancela Ctrl + roda do mouse (e a pinça do touchpad, que chega
 *   como Ctrl + roda) e os atalhos Ctrl +, Ctrl − e Ctrl 0.
 * O gráfico continua com o zoom dele: ele trata Ctrl + roda antes, no próprio quadro.
 */
class SemZoom {
    /** Teclas que dão zoom junto com Ctrl (ou Cmd no Mac). */
    static TECLAS = ['+', '=', '-', '_', '0', 'Add', 'Subtract'];

    static ligar() {
        for (const tipo of ['gesturestart', 'gesturechange', 'gestureend']) {
            document.addEventListener(tipo, (evento) => evento.preventDefault(), { passive: false });
        }
        document.addEventListener(
            'wheel',
            (evento) => {
                if (evento.ctrlKey || evento.metaKey) evento.preventDefault();
            },
            { passive: false }
        );
        document.addEventListener('keydown', (evento) => {
            const comCtrl = evento.ctrlKey || evento.metaKey;
            const tecla = evento.key;
            const numerico = evento.code === 'NumpadAdd' || evento.code === 'NumpadSubtract' || evento.code === 'Numpad0';
            if (comCtrl && (SemZoom.TECLAS.includes(tecla) || numerico)) evento.preventDefault();
        });
    }
}

SemZoom.ligar();
