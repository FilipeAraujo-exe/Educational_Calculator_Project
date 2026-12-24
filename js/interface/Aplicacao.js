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
        // Voltar e avançar do navegador entre as páginas próprias das calculadoras.
        window.addEventListener('popstate', () => {
            if (this.idDoCaminho()) this.abrirPeloEndereco();
        });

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
            const link = evento.target.closest('a[data-id]');
            if (!link) return;
            // Troca de calculadora sem recarregar a página (Ctrl+clique continua abrindo em outra aba).
            if (!evento.ctrlKey && !evento.metaKey && !evento.shiftKey && evento.button === 0) {
                evento.preventDefault();
                this.irPara(link.dataset.id, link.getAttribute('href'));
            }
            // No celular, fecha o menu e mostra a calculadora do começo.
            if (this.celular.matches) {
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
        // #bhaskara (endereço antigo), calculadora/bhaskara (página própria) ou o conteúdo da página.
        const candidatos = [location.hash.slice(1), this.idDoCaminho(), document.body.dataset.conteudo];
        const id = candidatos.find((candidato) => candidato && this.catalogo.buscar(candidato));
        if (id) {
            this.estado.conteudoId = id;
        }
        this.renderizarLista();
        this.renderizarFormulario();
        this.salvar();
    }

    /** "bhaskara" em .../calculadora/bhaskara ou .../calculadora/bhaskara.html. */
    idDoCaminho() {
        const partes = location.pathname.split('/');
        if (partes[partes.length - 2] !== Conteudo.PASTA) return '';
        return decodeURIComponent(partes.pop().replace(/\.html$/, ''));
    }

    /** Endereço da página própria do conteúdo, a partir da página atual. */
    enderecoDe(conteudo) {
        // Dentro da pasta das calculadoras, as outras ficam ao lado; na página inicial, dentro da pasta.
        const pasta = this.idDoCaminho() ? '' : `${Conteudo.PASTA}/`;
        // Aberto direto do computador (file://) precisa do .html; no site, o endereço fica limpo.
        const extensao = location.protocol === 'file:' ? '.html' : '';
        return `${pasta}${conteudo.id}${extensao}`;
    }

    irPara(id, endereco) {
        if (!this.catalogo.buscar(id)) return;
        if (!this.idDoCaminho()) {
            // Na página inicial, troca só o #: os links e arquivos da página continuam valendo.
            location.hash = id;
            return;
        }
        history.pushState(null, '', endereco);
        this.estado.conteudoId = id;
        this.renderizarLista();
        this.renderizarFormulario();
        this.salvar();
    }

    /** Título e descrição da aba (e do Google) conforme a calculadora aberta. */
    atualizarCabecalho(conteudo) {
        if (!this.idDoCaminho() && !location.hash) return;
        document.title = conteudo.tituloDaPagina;
        document.querySelector('meta[name="description"]')?.setAttribute('content', conteudo.descricaoDaPagina);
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
                    return `<a href="${this.enderecoDe(conteudo)}" data-id="${conteudo.id}"${atual}>${conteudo.nome}</a>`;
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
        this.atualizarCabecalho(conteudo);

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
