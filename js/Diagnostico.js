/**
 * Diagnóstico de tela. Só funciona quando o endereço termina em "?diag":
 * mostra no topo da página as medidas da barra de conteúdos e os erros de
 * JavaScript, para descobrir problemas que só acontecem num navegador.
 * No endereço normal não faz nada.
 */
(function () {
    if (!/[?&]diag\b/.test(location.search)) return;

    const erros = [];
    window.addEventListener('error', (evento) => {
        erros.push(`${evento.message} (${(evento.filename || '').split('/').pop()}:${evento.lineno})`);
    });
    window.addEventListener('unhandledrejection', (evento) => erros.push(`Promise: ${evento.reason}`));

    function medir(seletor) {
        const el = document.querySelector(seletor);
        if (!el) return `${seletor}: NÃO EXISTE`;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return `${seletor}: display=${cs.display} visibility=${cs.visibility} position=${cs.position} ` +
            `x=${Math.round(r.x)} y=${Math.round(r.y)} w=${Math.round(r.width)} h=${Math.round(r.height)} ` +
            `scrollTop=${el.scrollTop} scrollH=${el.scrollHeight} maxH=${cs.maxHeight} overflow=${cs.overflow} ` +
            `transform=${cs.transform} opacity=${cs.opacity} filhos=${el.children.length}`;
    }

    function mostrar() {
        const consultas = [
            '(min-width: 861px), (min-width: 601px) and (not (pointer: coarse))',
            '(max-width: 860px) and (pointer: coarse), (max-width: 600px)',
            '(pointer: coarse)',
            '(prefers-reduced-motion: reduce)',
        ];
        const linhas = [
            `Navegador: ${navigator.userAgent}`,
            `Janela: ${innerWidth}×${innerHeight}  escala=${devicePixelRatio}  rolagem=${Math.round(scrollY)}`,
            ...consultas.map((c) => `${matchMedia(c).matches ? 'SIM' : 'não'}  ${c}`),
            medir('main'),
            medir('aside'),
            medir('#qx-pesquisa'),
            medir('#filtros'),
            medir('#qx-itens'),
            medir('.lista a'),
            `classes do body: "${document.body.className}"  aside: "${document.querySelector('aside')?.className}"`,
            `Erros: ${erros.length ? erros.join(' | ') : 'nenhum'}`,
        ];
        const caixa = document.createElement('pre');
        caixa.textContent = linhas.join('\n');
        caixa.style.cssText =
            'position:relative;z-index:99999;margin:0;padding:10px;background:#111;color:#4DFFBC;' +
            'font:12px/1.4 monospace;white-space:pre-wrap;word-break:break-all;';
        document.body.prepend(caixa);
    }

    window.addEventListener('load', () => setTimeout(mostrar, 800));
})();
