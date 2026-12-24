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

    /** Procura, nas folhas de estilo da página, as regras que deixam o elemento com display: none. */
    function quemEsconde(seletor) {
        const el = document.querySelector(seletor);
        if (!el) return `${seletor}: não existe`;
        const achadas = [];
        const visitar = (regras, onde) => {
            for (const regra of regras) {
                if (regra.cssRules && !regra.selectorText) {
                    const cond = regra.conditionText || regra.media?.mediaText || '';
                    visitar(regra.cssRules, `${onde} @${cond}`);
                    continue;
                }
                if (!regra.selectorText || !regra.style) continue;
                let casa = false;
                try { casa = el.matches(regra.selectorText); } catch (e) { /* seletor que o navegador não entende */ }
                if (casa && (regra.style.display || regra.style.visibility)) {
                    achadas.push(`${regra.selectorText} {display:${regra.style.display || '-'}${regra.style.getPropertyPriority('display') ? ' !important' : ''}} em ${onde}`);
                }
            }
        };
        for (const folha of document.styleSheets) {
            const nome = folha.href ? folha.href.split('/').pop() : `<style>${folha.ownerNode?.id ? '#' + folha.ownerNode.id : ''}`;
            try { visitar(folha.cssRules, nome); } catch (e) { achadas.push(`${nome}: não deu para ler`); }
        }
        return `${seletor} hidden=${el.hidden} style="${el.getAttribute('style') || ''}" classe="${el.className}" regras: ${achadas.join(' ; ') || 'nenhuma da página (vem de fora: extensão ou navegador)'}`;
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
            ...['#qx-pesquisa', '#qx-itens'].map(quemEsconde),
            `Folhas de estilo: ${[...document.styleSheets].map((f) => f.href ? f.href.split('/').slice(-2).join('/') : `<style> ${f.ownerNode?.id || ''}`).join(', ')}`,
            ...[...document.querySelectorAll('style')].map((s, i) => {
                // Testa cada seletor do estilo injetado contra a busca e a lista.
                const texto = (s.textContent || '').replace(/\/\*[\s\S]*?\*\//g, '');
                const alvos = ['#qx-pesquisa', '#qx-itens', 'aside'].map((q) => [q, document.querySelector(q)]);
                const pegam = [];
                for (const bloco of texto.split('}')) {
                    const seletores = bloco.split('{')[0];
                    for (const sel of seletores.split(/,(?![^(]*\))/)) {
                        const limpo = sel.trim();
                        if (!limpo) continue;
                        for (const [nome, el] of alvos) {
                            let casa = false;
                            try { casa = el && el.matches(limpo); } catch (e) { /* seletor inválido */ }
                            if (casa) pegam.push(`${nome} ← ${limpo.slice(0, 150)}`);
                        }
                    }
                }
                return `<style> extra ${i + 1} (${texto.length} letras): ${pegam.length ? '\n   ' + pegam.slice(0, 15).join('\n   ') : 'nenhum seletor pega'}`;
            }),
            `Atributos do html:${[...document.documentElement.attributes].map((a) => a.name + '=' + a.value.slice(0, 40)).join(' ')}`,
            `Atributos do body: ${[...document.body.attributes].map((a) => a.name + '=' + a.value.slice(0, 40)).join(' ') || 'nenhum'}`,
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
