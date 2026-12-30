/**
 * Exporta os gráficos da calculadora de gráficos:
 *   - imagem PNG (normal ou em alta resolução, boa para imprimir e para slides);
 *   - SVG (desenho em vetor: aumenta sem perder qualidade e abre no Word, PowerPoint, Inkscape);
 *   - copiar a imagem (para colar no Word, Google Docs, WhatsApp Web...);
 *   - imprimir ou salvar em PDF (pela janela de impressão do navegador);
 *   - a tabela em CSV (abre no Excel e no Google Planilhas).
 *
 * Tudo acontece no próprio navegador: nada é enviado para a internet.
 */
class Exportador {
    /** Propriedades de estilo copiadas para dentro do SVG (o arquivo não leva o CSS do site). */
    static ESTILOS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap',
        'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor',
        'dominant-baseline'];

    /* ---------- Arquivos ---------- */

    static baixar(endereco, nome) {
        const link = document.createElement('a');
        link.href = endereco;
        link.download = nome;
        document.body.append(link);
        link.click();
        link.remove();
    }

    static baixarTexto(texto, nome, tipo) {
        const endereco = URL.createObjectURL(new Blob([texto], { type: tipo }));
        Exportador.baixar(endereco, nome);
        setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    }

    /** Nome de arquivo a partir do título: "Esporte preferido" → "esporte-preferido". */
    static nomeDeArquivo(titulo, reserva) {
        const nome = String(titulo || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60);
        return nome || reserva;
    }

    /* ---------- Copiar e imprimir ---------- */

    /** Copia a imagem (um canvas, ou a promessa de um) para a área de transferência. Devolve true se deu certo. */
    static async copiar(tela) {
        if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false;
        try {
            // A imagem entra como promessa: assim o navegador ainda vê que foi o clique do aluno que pediu a cópia.
            const imagem = Promise.resolve(tela).then((pronta) => new Promise((ok) => pronta.toBlob(ok, 'image/png')));
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': imagem })]);
            return true;
        } catch {
            return false;
        }
    }

    /** Abre a janela de impressão só com o gráfico (lá dá para escolher "Salvar como PDF"). */
    static imprimir(endereco, titulo) {
        const quadro = document.createElement('iframe');
        quadro.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        quadro.setAttribute('aria-hidden', 'true');
        document.body.append(quadro);
        const doc = quadro.contentDocument;
        doc.open();
        doc.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${Formatador.escapar(titulo)}</title>
            <style>@page{margin:12mm}html,body{margin:0}img{display:block;max-width:100%;max-height:96vh;margin:0 auto}</style>
            </head><body><img alt=""></body></html>`);
        doc.close();
        const imagem = doc.querySelector('img');
        imagem.onload = () => {
            quadro.contentWindow.focus();
            quadro.contentWindow.print();
            setTimeout(() => quadro.remove(), 1000);
        };
        imagem.src = endereco;
    }

    /* ---------- SVG ---------- */

    /**
     * Cópia do SVG com as cores e as letras escritas dentro dele, e um título em cima (se houver).
     * Devolve { texto, largura, altura }.
     */
    static svgCompleto(svg, titulo = '') {
        const caixa = svg.viewBox.baseVal;
        const largura = caixa && caixa.width ? caixa.width : svg.clientWidth;
        const altura = caixa && caixa.height ? caixa.height : svg.clientHeight;
        const copia = svg.cloneNode(true);
        const originais = [svg, ...svg.querySelectorAll('*')];
        const copias = [copia, ...copia.querySelectorAll('*')];
        originais.forEach((elemento, i) => {
            const estilo = getComputedStyle(elemento);
            const destino = copias[i];
            for (const nome of Exportador.ESTILOS) {
                const valor = estilo.getPropertyValue(nome);
                if (valor && valor !== 'normal' && valor !== 'auto') destino.style.setProperty(nome, valor);
            }
            destino.removeAttribute('class');
            // Cores escritas como var(--azul) só existem no CSS do site: no arquivo vale a cor copiada acima.
            for (const atributo of [...destino.attributes]) {
                if (atributo.value.includes('var(')) destino.removeAttribute(atributo.name);
            }
        });
        const topo = titulo ? 36 : 0;
        copia.setAttribute('x', '0');
        copia.setAttribute('y', String(topo));
        copia.setAttribute('width', String(largura));
        copia.setAttribute('height', String(altura));
        copia.removeAttribute('style');
        const textoTitulo = titulo
            ? `<text x="${largura / 2}" y="24" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#333333">${Formatador.escapar(titulo)}</text>`
            : '';
        const total = altura + topo;
        const texto = `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${total}" width="${largura}" height="${total}">` +
            `<rect width="100%" height="100%" fill="#ffffff"/>${textoTitulo}${new XMLSerializer().serializeToString(copia)}</svg>`;
        return { texto, largura, altura: total };
    }

    /** Desenha o SVG num canvas (para PNG, copiar e imprimir). "escala" aumenta a resolução. */
    static svgParaTela({ texto, largura, altura }, escala = 2) {
        return new Promise((ok, erro) => {
            const imagem = new Image();
            imagem.onload = () => {
                const tela = document.createElement('canvas');
                tela.width = Math.round(largura * escala);
                tela.height = Math.round(altura * escala);
                const pincel = tela.getContext('2d');
                pincel.fillStyle = '#fff';
                pincel.fillRect(0, 0, tela.width, tela.height);
                pincel.drawImage(imagem, 0, 0, tela.width, tela.height);
                ok(tela);
            };
            imagem.onerror = () => erro(new Error('Não foi possível montar a imagem.'));
            imagem.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(texto)}`;
        });
    }

    /* ---------- CSV ---------- */

    /** CSV do jeito brasileiro: ponto e vírgula entre colunas (o Excel em português abre direto). */
    static csv(linhas) {
        const celula = (valor) => {
            const texto = String(valor ?? '');
            return /[;"\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
        };
        // O "BOM" no começo faz o Excel reconhecer os acentos.
        return '\uFEFF' + linhas.map((linha) => linha.map(celula).join(';')).join('\r\n');
    }

    /* ---------- Menu ---------- */

    /**
     * Monta o menu "Exportar" dentro de "area". opcoes: lista de { id, nome, detalhe }.
     * "aoEscolher(id)" faz a exportação e pode devolver uma mensagem para mostrar.
     */
    static menu(area, opcoes, aoEscolher) {
        area.classList.add('exportar');
        area.innerHTML = `
            <button type="button" class="botao botao-exportar" aria-haspopup="true" aria-expanded="false">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 19h14"/></svg>
                Exportar
            </button>
            <div class="menu-exportar" role="menu" hidden>
                ${opcoes.map((opcao) => `<button type="button" role="menuitem" data-exportar="${opcao.id}">
                    <strong>${opcao.nome}</strong><small>${opcao.detalhe}</small></button>`).join('')}
            </div>
            <p class="aviso-exportar" role="status" aria-live="polite"></p>`;
        const botao = area.querySelector('.botao-exportar');
        const menu = area.querySelector('.menu-exportar');
        const aviso = area.querySelector('.aviso-exportar');
        const abrir = (aberto) => {
            menu.hidden = !aberto;
            botao.setAttribute('aria-expanded', String(aberto));
            if (aberto) menu.querySelector('button').focus();
        };
        botao.addEventListener('click', () => abrir(menu.hidden));
        document.addEventListener('click', (evento) => {
            if (!area.contains(evento.target)) abrir(false);
        });
        area.addEventListener('keydown', (evento) => {
            const itens = [...menu.querySelectorAll('button')];
            const atual = itens.indexOf(document.activeElement);
            if (evento.key === 'Escape') {
                abrir(false);
                botao.focus();
            } else if (!menu.hidden && (evento.key === 'ArrowDown' || evento.key === 'ArrowUp')) {
                evento.preventDefault();
                const passo = evento.key === 'ArrowDown' ? 1 : -1;
                itens[(atual + passo + itens.length) % itens.length].focus();
            }
        });
        menu.addEventListener('click', async (evento) => {
            const item = evento.target.closest('[data-exportar]');
            if (!item) return;
            abrir(false);
            aviso.textContent = '';
            try {
                const mensagem = await aoEscolher(item.dataset.exportar);
                aviso.textContent = mensagem || '';
            } catch (erro) {
                aviso.textContent = erro instanceof ErroEntrada ? erro.message : 'Não deu para exportar. Tente de novo.';
            }
            clearTimeout(area.esperaAviso);
            area.esperaAviso = setTimeout(() => {
                aviso.textContent = '';
            }, 5000);
        });
    }
}
