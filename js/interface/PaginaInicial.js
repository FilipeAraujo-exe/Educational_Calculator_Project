/**
 * Página inicial (index.html): o ponto de partida do site.
 *
 * - Caixa da questão: o aluno digita a conta ou a questão; se o QuantixLab reconhecer
 *   (os mesmos interpretadores da página de foto), abre a calculadora certa já preenchida.
 *   Enquanto digita, aparecem as calculadoras cujo nome combina com o texto.
 * - Procurar (no canto da barra): acha uma calculadora pelo nome e abre a página dela.
 * - Teclado de símbolos (², √, ×, ÷...) que escreve na caixa, para quem está no celular.
 */
class PaginaInicial {
    static MAXIMO_SUGESTOES = 8;

    /** A calculadora de gráficos não é um conteúdo do catálogo, mas também aparece na busca. */
    static GRAFICOS = {
        id: 'graficos-livre',
        nome: 'Calculadora de gráficos',
        descricao: 'Desenhar gráfico de função, equação, inequação, reta, parábola, plano cartesiano, pontos, polígono, '
            + 'colunas, barras, linhas, pizza, setores, histograma e dispersão',
        area: 'graficos',
        pagina: 'graficos.html',
    };

    constructor(catalogo, armazenamento) {
        this.catalogo = catalogo;
        this.armazenamento = armazenamento;
        this.el = {};
    }

    iniciar() {
        // Links antigos (index.html#bhaskara) levam para a página da calculadora.
        const antigo = this.catalogo.buscar(decodeURIComponent(location.hash.slice(1)));
        if (antigo) {
            location.replace(PaginaInicial.enderecoDe(antigo.id));
            return;
        }
        this.el = {
            form: document.getElementById('form-questao'),
            questao: document.getElementById('questao'),
            aviso: document.getElementById('aviso-questao'),
            sugestoes: document.getElementById('sugestoes'),
        };
        this.el.form.addEventListener('submit', (evento) => {
            evento.preventDefault();
            this.resolver();
        });
        this.el.questao.addEventListener('input', () => {
            this.esconderAviso();
            // Enquanto digita uma conta (números, =, ², √...), não sugere assuntos: só quando é um nome.
            if (PaginaInicial.pareceConta(this.el.questao.value)) this.esconderSugestoes();
            else this.mostrarSugestoes();
        });
        for (const botao of document.querySelectorAll('[data-exemplo]')) {
            botao.addEventListener('click', () => {
                this.el.questao.value = botao.dataset.exemplo;
                this.resolver();
            });
        }
        this.ligarTeclado();
        this.ligarProcurar();
    }

    /* ---------- Endereços ---------- */

    /** Endereço da página de uma calculadora (aberto do computador, precisa do .html). */
    static enderecoDe(id) {
        if (id === PaginaInicial.GRAFICOS.id) return PaginaInicial.GRAFICOS.pagina;
        const extensao = location.protocol === 'file:' ? '.html' : '';
        return `${Conteudo.PASTA}/${id}${extensao}`;
    }

    static nomeDaMateria(conteudo) {
        if (conteudo.area === 'graficos') return 'Gráficos';
        return Area.buscar(conteudo.area).nome;
    }

    /* ---------- Caixa da questão ---------- */

    /** Reconhece a conta digitada e abre a calculadora; se não reconhecer, mostra os assuntos parecidos. */
    resolver() {
        const texto = this.el.questao.value.trim();
        if (!texto) {
            this.el.questao.focus();
            return;
        }
        let achado = null;
        try {
            achado = Interpretador.interpretar(texto, this.catalogo);
        } catch (erro) {
            achado = null;
        }
        if (achado && this.catalogo.buscar(achado.id)) {
            this.abrir(achado);
            return;
        }
        const sugestoes = this.mostrarSugestoes();
        this.mostrarAviso(sugestoes.length
            ? 'Não reconheci uma conta nesse texto. Escolha um destes assuntos:'
            : 'Não encontrei esse assunto. Escolha a matéria abaixo ou escreva a conta, como "20% de 150" ou "x² − 5x + 6 = 0".');
    }

    /** Guarda os valores lidos (como a página de foto) e abre a página da calculadora. */
    abrir(achado) {
        const dados = this.armazenamento.carregar();
        dados.valores = dados.valores || {};
        dados.valores[achado.id] = { ...(dados.valores[achado.id] || {}), ...achado.valores };
        this.armazenamento.salvar(dados);
        location.href = PaginaInicial.enderecoDe(achado.id);
    }

    /** Raiz de uma palavra, sem acento e sem plural: "frações" e "fração" viram "frac". */
    static raiz(palavra) {
        const curta = palavra.replace(/(oes|aes|ais|eis|ois|ao|ae|es|s)$/, '');
        return curta.length >= 3 ? curta : palavra;
    }

    static palavras(texto) {
        return Conteudo.normalizar(texto).split(/[^a-z0-9]+/).filter((palavra) => palavra.length >= 2 || /\d/.test(palavra));
    }

    /**
     * Calculadoras que combinam com o texto. Toda palavra digitada precisa aparecer no começo de
     * uma palavra do nome ou da descrição (fração → Frações, e não Difração). Se nenhuma combinar
     * assim, vale também no meio da palavra. As que combinam pelo nome vêm antes.
     */
    buscar(texto) {
        const pedidas = PaginaInicial.palavras(texto)
            .filter((palavra) => !Conteudo.PALAVRAS_IGNORADAS.has(palavra))
            .map(PaginaInicial.raiz);
        if (!pedidas.length) return [];
        const pontuar = (conteudo, noComeco) => {
            const nome = PaginaInicial.palavras(conteudo.nome);
            const tudo = nome.concat(PaginaInicial.palavras(conteudo.descricao));
            const acha = (lista, raiz) => lista.some((palavra) => (noComeco ? palavra.startsWith(raiz) : palavra.includes(raiz)));
            if (!pedidas.every((raiz) => acha(tudo, raiz))) return 0;
            return 1 + pedidas.filter((raiz) => acha(nome, raiz)).length * 2;
        };
        const conteudos = [PaginaInicial.GRAFICOS, ...this.catalogo.conteudos.values()];
        let achados = conteudos.map((conteudo) => ({ conteudo, pontos: pontuar(conteudo, true) })).filter((item) => item.pontos);
        if (!achados.length) {
            achados = conteudos.map((conteudo) => ({ conteudo, pontos: pontuar(conteudo, false) })).filter((item) => item.pontos);
        }
        return achados
            .sort((a, b) => b.pontos - a.pontos)
            .slice(0, PaginaInicial.MAXIMO_SUGESTOES)
            .map((item) => item.conteudo);
    }

    mostrarSugestoes() {
        const lista = this.buscar(this.el.questao.value);
        this.el.sugestoes.innerHTML = lista
            .map((conteudo) => `<li><a href="${PaginaInicial.enderecoDe(conteudo.id)}" data-area="${conteudo.area}">`
                + `<span>${conteudo.nome}</span><small>${PaginaInicial.nomeDaMateria(conteudo)}</small></a></li>`)
            .join('');
        this.el.sugestoes.hidden = !lista.length;
        return lista;
    }

    static pareceConta(texto) {
        return /[0-9=+−×÷²³√^%]/.test(texto);
    }

    esconderSugestoes() {
        this.el.sugestoes.hidden = true;
        this.el.sugestoes.innerHTML = '';
    }

    mostrarAviso(texto) {
        this.el.aviso.textContent = texto;
        this.el.aviso.hidden = false;
    }

    esconderAviso() {
        this.el.aviso.hidden = true;
    }

    /* ---------- Procurar (barra do topo) ---------- */

    ligarProcurar() {
        const form = document.getElementById('form-procurar');
        const campo = document.getElementById('procurar');
        const lista = document.getElementById('resultados-procurar');
        if (!form || !campo || !lista) return;
        let achados = [];
        const fechar = () => {
            lista.hidden = true;
            campo.setAttribute('aria-expanded', 'false');
        };
        const mostrar = () => {
            achados = this.buscar(campo.value);
            const texto = Conteudo.normalizar(campo.value).trim();
            lista.innerHTML = achados.length
                ? achados.map((conteudo) => `<li><a href="${PaginaInicial.enderecoDe(conteudo.id)}" data-area="${conteudo.area}">`
                    + `<span>${conteudo.nome}</span><small>${PaginaInicial.nomeDaMateria(conteudo)}</small></a></li>`).join('')
                : (texto.length >= 2 ? '<li class="sem-resultado">Nenhuma calculadora com esse nome.</li>' : '');
            lista.hidden = !lista.innerHTML;
            campo.setAttribute('aria-expanded', String(!lista.hidden));
        };
        // No celular a caixa é só a lupa: tocar nela abre a caixa e põe o cursor ali.
        form.addEventListener('click', (evento) => {
            if (evento.target.closest('a')) return;
            campo.focus();
        });
        campo.addEventListener('input', mostrar);
        campo.addEventListener('focus', () => { if (campo.value) mostrar(); });
        campo.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape') fechar();
            if (evento.key === 'ArrowDown' && !lista.hidden) {
                evento.preventDefault();
                lista.querySelector('a')?.focus();
            }
        });
        lista.addEventListener('keydown', (evento) => {
            const links = [...lista.querySelectorAll('a')];
            const atual = links.indexOf(document.activeElement);
            if (evento.key === 'ArrowDown' && atual < links.length - 1) { evento.preventDefault(); links[atual + 1].focus(); }
            if (evento.key === 'ArrowUp') { evento.preventDefault(); (atual > 0 ? links[atual - 1] : campo).focus(); }
            if (evento.key === 'Escape') { fechar(); campo.focus(); }
        });
        // Enter abre a primeira calculadora da lista.
        form.addEventListener('submit', (evento) => {
            evento.preventDefault();
            mostrar();
            if (achados.length) location.href = PaginaInicial.enderecoDe(achados[0].id);
        });
        // Clicar fora fecha a lista.
        document.addEventListener('click', (evento) => {
            if (!form.contains(evento.target)) fechar();
        });
    }

    /* ---------- Teclado de símbolos ---------- */

    ligarTeclado() {
        const botao = document.getElementById('botao-teclado');
        const teclado = document.getElementById('teclado');
        if (!botao || !teclado) return;
        botao.addEventListener('click', () => {
            teclado.hidden = !teclado.hidden;
            botao.setAttribute('aria-expanded', String(!teclado.hidden));
            this.el.questao.focus();
        });
        for (const tecla of teclado.querySelectorAll('[data-tecla]')) {
            // mousedown sem foco: a caixa não perde o cursor (nem fecha o teclado do celular).
            tecla.addEventListener('mousedown', (evento) => evento.preventDefault());
            tecla.addEventListener('click', () => this.escrever(tecla.dataset.tecla));
        }
    }

    /** Escreve o símbolo onde está o cursor (ou apaga o caractere antes dele). */
    escrever(simbolo) {
        const caixa = this.el.questao;
        const inicio = caixa.selectionStart ?? caixa.value.length;
        const fim = caixa.selectionEnd ?? caixa.value.length;
        if (simbolo === 'apagar') {
            const de = inicio === fim ? Math.max(0, inicio - 1) : inicio;
            caixa.setRangeText('', de, fim, 'end');
        } else {
            caixa.setRangeText(simbolo, inicio, fim, 'end');
        }
        caixa.focus();
        caixa.dispatchEvent(new Event('input'));
    }
}
