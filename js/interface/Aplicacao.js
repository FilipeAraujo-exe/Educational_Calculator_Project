/**
 * Controla a página: lista de conteúdos, fórmulas, formulário, resposta,
 * gráfico e passo a passo (detalhado ou só a conta).
 */
class Aplicacao {
    static CONTEUDO_INICIAL = 'bhaskara';
    static FILTROS = [
        [0, 'Todos'],
        [1, 'Fund. I'],
        [2, 'Fund. II'],
        [3, 'Médio'],
    ];
    constructor(catalogo, armazenamento) {
        this.catalogo = catalogo;
        this.armazenamento = armazenamento;

        const salvo = armazenamento.carregar();
        this.estado = {
            conteudoId: catalogo.buscar(salvo.conteudoId) ? salvo.conteudoId : Aplicacao.CONTEUDO_INICIAL,
            valores: salvo.valores || {},
            nivel: 0,
            busca: '',
        };

        const $ = (id) => document.getElementById(id);
        this.el = {
            busca: $('qx-pesquisa'),
            filtros: $('filtros'),
            lista: $('qx-itens'),
            painel: $('painel'),
            nivel: $('nivel'),
            titulo: $('titulo'),
            descricao: $('descricao'),
            formulas: $('formulas'),
            formulario: $('formulario'),
            copiar: $('copiar'),
            menu: $('menu-conteudos'),
            abrirMenu: $('abrir-menu'),
            fecharMenu: $('fechar-menu'),
            fundoMenu: $('fundo-menu'),
        };
        this.celular = matchMedia('(max-width: 860px) and (pointer: coarse), (max-width: 600px)');

        this.exibicao = new PainelResultado(
            { resposta: $('resposta'), figura: $('figura'), grafico: $('grafico'), modos: $('modos'), passos: $('passos') },
            salvo.modoPasso,
            () => this.salvar()
        );
    }

    /* ---------- Inicialização ---------- */

    iniciar() {
        this.ligarEventos();
        this.abrirPeloEndereco();
    }

    ligarEventos() {
        window.addEventListener('hashchange', () => this.abrirPeloEndereco());

        this.el.busca.addEventListener('input', (evento) => {
            this.estado.busca = evento.target.value;
            this.renderizarLista();
        });

        this.el.filtros.addEventListener('click', (evento) => {
            const botao = evento.target.closest('button');
            if (!botao) return;
            this.estado.nivel = Number(botao.dataset.nivel);
            this.renderizarLista();
        });

        this.el.lista.addEventListener('click', (evento) => {
            // No celular, fecha o menu e mostra a calculadora do começo.
            if (evento.target.closest('a') && this.celular.matches) {
                this.fecharMenu();
                setTimeout(() => this.el.painel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
            }
        });

        // Menu de conteúdos do celular
        this.el.abrirMenu.addEventListener('click', () => this.abrirMenu());
        this.el.fecharMenu.addEventListener('click', () => this.fecharMenu());
        this.el.fundoMenu.addEventListener('click', () => this.fecharMenu());
        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && this.menuAberto()) this.fecharMenu();
        });
        // Se a tela ficar larga (celular deitado, tablet), a lista volta para o lado.
        this.celular.addEventListener('change', () => this.fecharMenu());

        this.el.formulario.addEventListener('input', (evento) => this.aoDigitar(evento.target));
        this.el.formulario.addEventListener('submit', (evento) => evento.preventDefault());
        this.el.copiar.addEventListener('click', () => this.copiarResolucao());
    }

    /* ---------- Menu de conteúdos (celular) ---------- */

    menuAberto() {
        return this.el.menu.classList.contains('aberto');
    }

    abrirMenu() {
        this.el.menu.classList.add('aberto');
        this.el.fundoMenu.hidden = false;
        this.el.abrirMenu.setAttribute('aria-expanded', 'true');
        document.body.classList.add('menu-aberto');
        // Mostra o conteúdo atual na lista, sem abrir o teclado do celular.
        const atual = this.el.lista.querySelector('[aria-current="page"]');
        if (atual) atual.scrollIntoView({ block: 'center' });
        this.el.fecharMenu.focus({ preventScroll: true });
    }

    fecharMenu() {
        const estavaAberto = this.menuAberto();
        this.el.menu.classList.remove('aberto');
        this.el.fundoMenu.hidden = true;
        this.el.abrirMenu.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-aberto');
        if (estavaAberto && this.celular.matches) this.el.abrirMenu.focus({ preventScroll: true });
    }

    /* ---------- Estado ---------- */

    get conteudoAtual() {
        return this.catalogo.buscar(this.estado.conteudoId);
    }

    /** Valores atuais dos campos do conteúdo (digitados ou padrão). */
    valoresDe(conteudo) {
        this.estado.valores[conteudo.id] ??= {};
        const salvos = this.estado.valores[conteudo.id];
        const valores = {};
        for (const campo of conteudo.campos) {
            valores[campo.id] = salvos[campo.id] ?? campo.padrao;
        }
        return valores;
    }

    salvar() {
        this.armazenamento.salvar({
            conteudoId: this.estado.conteudoId,
            valores: this.estado.valores,
            modoPasso: this.exibicao.modo,
        });
    }

    abrirPeloEndereco() {
        const id = location.hash.slice(1);
        if (this.catalogo.buscar(id)) {
            this.estado.conteudoId = id;
        }
        this.renderizarLista();
        this.renderizarFormulario();
        this.salvar();
    }

    aoDigitar(entrada) {
        const conteudo = this.conteudoAtual;
        const idCampo = entrada.id.replace('campo-', '');
        this.estado.valores[conteudo.id][idCampo] = entrada.value;

        if (entrada.tagName === 'SELECT') {
            // O conteúdo pode ajustar outros campos (ex.: unidades ao trocar a grandeza).
            const antes = this.valoresDe(conteudo);
            const depois = conteudo.ajustarValores({ ...antes }, idCampo);
            const mudou = conteudo.campos.some((campo) => depois[campo.id] !== antes[campo.id]);

            if (mudou) {
                Object.assign(this.estado.valores[conteudo.id], depois);
                this.renderizarFormulario();
                this.salvar();
                return;
            }

            // Trocar uma opção pode mudar os rótulos (ex.: figura em Área e perímetro).
            this.atualizarRotulos();
        }
        this.calcular();
        this.salvar();
    }

    /* ---------- Renderização ---------- */

    renderizarLista() {
        this.el.filtros.innerHTML = Aplicacao.FILTROS
            .map(([nivel, texto]) => `<button type="button" data-nivel="${nivel}" aria-pressed="${this.estado.nivel === nivel}">${texto}</button>`)
            .join('');

        const encontrados = this.catalogo.filtrar(this.estado.nivel, this.estado.busca);
        let html = '';

        for (const nivel of [1, 2, 3]) {
            const doNivel = encontrados.filter((conteudo) => conteudo.nivel === nivel);
            if (!doNivel.length) continue;

            const links = doNivel
                .map((conteudo) => {
                    const atual = conteudo.id === this.estado.conteudoId ? ' aria-current="page"' : '';
                    return `<a href="#${conteudo.id}"${atual}>${conteudo.nome}</a>`;
                })
                .join('');
            html += `<h3>${Conteudo.NIVEIS[nivel]}</h3><div class="lista">${links}</div>`;
        }

        this.el.lista.innerHTML = html || '<p>Nenhum conteúdo encontrado.</p>';
    }

    renderizarFormulario() {
        const conteudo = this.conteudoAtual;
        const valores = this.valoresDe(conteudo);
        const rotulos = conteudo.rotulos(valores);
        const opcoes = conteudo.opcoes(valores);

        this.el.nivel.textContent = conteudo.nomeDoNivel;
        this.el.titulo.textContent = conteudo.nome;
        this.el.descricao.textContent = conteudo.descricao;

        const campos = conteudo.campos
            .map((campo) => {
                const rotulo = rotulos[campo.id] ?? campo.rotulo;
                const oculto = rotulos[campo.id] === null;
                return campo.paraHTML(valores[campo.id], rotulo, oculto, opcoes[campo.id] ?? campo.opcoes);
            })
            .join('');
        const dica = conteudo.dica ? `<p class="dica">${conteudo.dica}</p>` : '';

        this.el.formulario.innerHTML = campos + dica;
        this.calcular();
    }

    atualizarRotulos() {
        const conteudo = this.conteudoAtual;
        const rotulos = conteudo.rotulos(this.valoresDe(conteudo));

        for (const campo of conteudo.campos) {
            if (!(campo.id in rotulos)) continue;
            const envolve = document.getElementById('envolve-' + campo.id);
            envolve.hidden = rotulos[campo.id] === null;
            if (rotulos[campo.id]) {
                envolve.querySelector('span').textContent = rotulos[campo.id];
            }
        }
    }

    /** Fórmulas do conteúdo (podem mudar conforme o tipo escolhido). */
    renderizarFormulas() {
        const conteudo = this.conteudoAtual;
        const formulas = conteudo.formulas(this.valoresDe(conteudo));

        this.el.formulas.hidden = !formulas.length;
        this.el.formulas.innerHTML = formulas.length
            ? `<h3>Fórmulas</h3><ul>${formulas.map((formula) => `<li>${formula}</li>`).join('')}</ul>`
            : '';
    }

    /* ---------- Cálculo ---------- */

    calcular() {
        const conteudo = this.conteudoAtual;
        this.renderizarFormulas();
        try {
            this.exibicao.mostrar(conteudo.calcular(this.valoresDe(conteudo)));
        } catch (erro) {
            this.exibicao.mostrarErro(PainelResultado.mensagemDe(erro, 'Não foi possível calcular. Confira os valores.'));
        }
    }

    /* ---------- Copiar ---------- */

    async copiarResolucao() {
        const soConta = this.exibicao.soConta;
        const itens = [...this.exibicao.el.passos.children].map((item, i) => (soConta ? item.innerText : `${i + 1}. ${item.innerText}`));
        const formulas = [...this.el.formulas.querySelectorAll('li')].map((item) => `• ${item.innerText}`);
        const texto = [
            this.conteudoAtual.nome,
            formulas.length ? `\nFórmulas:\n${formulas.join('\n')}` : '',
            `\n${this.exibicao.el.resposta.innerText}`,
            `\n${soConta ? 'Conta' : 'Passo a passo'}:\n${itens.join('\n')}`,
        ].join('\n');

        const botao = this.el.copiar;
        try {
            await navigator.clipboard.writeText(texto);
            botao.textContent = 'Copiado!';
        } catch {
            botao.textContent = 'Não foi possível copiar';
        }
        setTimeout(() => (botao.textContent = 'Copiar resolução'), 1800);
    }
}
