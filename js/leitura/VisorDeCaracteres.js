/**
 * Mostra a conta "escaneada": a imagem com uma caixinha em cada caractere e o
 * símbolo que o site reconheceu em cima. Uma faixa passa pela conta e os
 * caracteres aparecem um a um. Tocando num caractere, o aluno escolhe outro
 * símbolo (ou apaga), e a conta é refeita.
 */
class VisorDeCaracteres {
    /** Tempo entre um caractere e o próximo na animação (ms). */
    static PASSO = 70;

    /** Como cada símbolo aparece na tela. */
    static BONITO = { '-': '−' };

    /**
     * @param area elemento onde o visor é desenhado.
     * @param aoMudar função chamada com o texto novo quando o aluno troca um caractere.
     */
    constructor(area, aoMudar) {
        this.area = area;
        this.aoMudar = aoMudar;
        this.transcricao = null;
        this.selecionado = -1;
        this.ativo = true;
    }

    mostrar(transcricao) {
        this.transcricao = transcricao;
        this.selecionado = -1;
        this.ativo = true;
        const { caracteres } = transcricao;
        const { figura, caixas } = VisorDeCaracteres.recortarJusto(transcricao);

        this.area.innerHTML = `
            <div class="transcricao">
                <p class="dica-camera">Cada caractere lido aparece em cima da conta. <b>Toque num caractere</b> para trocar.</p>
                <div class="transcricao-rolagem">
                    <div class="transcricao-imagem" style="--duracao: ${caracteres.length * VisorDeCaracteres.PASSO}ms; min-width: ${caracteres.length * 26}px"></div>
                </div>
                <div class="transcricao-opcoes" hidden></div>
            </div>`;
        const caixaImagem = this.area.querySelector('.transcricao-imagem');
        this.elOpcoes = this.area.querySelector('.transcricao-opcoes');
        this.dica = this.area.querySelector('.dica-camera');

        const imagem = document.createElement('img');
        imagem.alt = 'Conta lida pelo scanner';
        imagem.src = figura.toDataURL('image/png');
        caixaImagem.appendChild(imagem);
        caixaImagem.insertAdjacentHTML('beforeend', '<span class="faixa-scanner" aria-hidden="true"></span>');

        this.botoes = caixas.map((caixa, i) => {
            const c = caracteres[i];
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'caractere' + (c.expoente ? ' expoente' : '');
            Object.assign(botao.style, {
                left: `${caixa.x * 100}%`,
                top: `${caixa.y * 100}%`,
                width: `${caixa.w * 100}%`,
                height: `${caixa.h * 100}%`,
                animationDelay: `${i * VisorDeCaracteres.PASSO}ms`,
            });
            botao.innerHTML = '<span class="rotulo"></span>';
            botao.addEventListener('click', () => this.selecionar(i));
            caixaImagem.appendChild(botao);
            return botao;
        });
        this.atualizarRotulos();
        this.area.hidden = false;
    }

    /**
     * Corta a imagem rente aos caracteres (sem a margem branca da leitura),
     * para a conta aparecer grande, e recalcula as caixinhas nesse recorte.
     */
    static recortarJusto({ figura, caracteres }) {
        const x0 = Math.max(0, Math.min(...caracteres.map((c) => c.caixa.x)) - 0.02);
        const y0 = Math.max(0, Math.min(...caracteres.map((c) => c.caixa.y)) - 0.08);
        const x1 = Math.min(1, Math.max(...caracteres.map((c) => c.caixa.x + c.caixa.w)) + 0.02);
        const y1 = Math.min(1, Math.max(...caracteres.map((c) => c.caixa.y + c.caixa.h)) + 0.08);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((x1 - x0) * figura.width));
        canvas.height = Math.max(1, Math.round((y1 - y0) * figura.height));
        canvas.getContext('2d').drawImage(
            figura, x0 * figura.width, y0 * figura.height, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height
        );
        const caixas = caracteres.map(({ caixa }) => ({
            x: (caixa.x - x0) / (x1 - x0),
            y: (caixa.y - y0) / (y1 - y0),
            w: caixa.w / (x1 - x0),
            h: caixa.h / (y1 - y0),
        }));
        return { figura: canvas, caixas };
    }

    /** O aluno editou o texto à mão: as trocas por aqui deixam de valer. */
    desligar() {
        if (!this.transcricao || !this.ativo) return;
        this.ativo = false;
        this.selecionado = -1;
        this.elOpcoes.hidden = true;
        this.area.querySelector('.transcricao').classList.add('desligada');
        this.dica.textContent = 'Você editou o texto lido, então a troca por caractere foi desligada.';
    }

    simbolo(c) {
        return c.escolhido ?? c.opcoes[0].c;
    }

    atualizarRotulos() {
        this.transcricao.caracteres.forEach((c, i) => {
            const s = this.simbolo(c);
            const botao = this.botoes[i];
            botao.querySelector('.rotulo').textContent = s ? VisorDeCaracteres.BONITO[s] || s : '∅';
            botao.classList.toggle('apagado', !s);
            botao.classList.toggle('duvida', !!s && c.opcoes[0].nota < 0.6);
            botao.classList.toggle('selecionado', i === this.selecionado);
            botao.setAttribute('aria-label', s ? `Caractere ${i + 1}: ${VisorDeCaracteres.BONITO[s] || s}. Toque para trocar.` : `Caractere ${i + 1} apagado`);
        });
    }

    selecionar(i) {
        if (!this.ativo) return;
        this.selecionado = this.selecionado === i ? -1 : i;
        this.atualizarRotulos();
        if (this.selecionado < 0) {
            this.elOpcoes.hidden = true;
            return;
        }
        const c = this.transcricao.caracteres[i];
        const atual = this.simbolo(c);
        // As opções mais parecidas, mais os símbolos mais comuns, sem repetir.
        const lista = [...new Set([...c.opcoes.slice(0, 5).map((o) => o.c), ...'0123456789x+-=()'])];
        this.elOpcoes.innerHTML = `<p>Esse caractere é:</p><div class="lista-opcoes"></div>`;
        const caixa = this.elOpcoes.querySelector('.lista-opcoes');
        for (const s of lista) {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'botao opcao' + (s === atual ? ' atual' : '');
            botao.textContent = VisorDeCaracteres.BONITO[s] || s;
            botao.addEventListener('click', () => this.trocar(i, s));
            caixa.appendChild(botao);
        }
        const apagar = document.createElement('button');
        apagar.type = 'button';
        apagar.className = 'botao opcao apagar';
        apagar.textContent = 'Apagar';
        apagar.addEventListener('click', () => this.trocar(i, ''));
        caixa.appendChild(apagar);
        this.elOpcoes.hidden = false;
    }

    trocar(i, simbolo) {
        this.transcricao.caracteres[i].escolhido = simbolo;
        this.selecionado = -1;
        this.elOpcoes.hidden = true;
        this.atualizarRotulos();
        this.aoMudar(LeitorDeCaracteres.texto(this.transcricao.caracteres));
    }
}
