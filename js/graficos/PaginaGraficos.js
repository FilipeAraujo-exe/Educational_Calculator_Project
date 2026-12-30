/**
 * Página da calculadora de gráficos (graficos.html): troca entre as abas
 * "Funções" e "Dados" e guarda o que o aluno digitou no navegador.
 *
 * O endereço graficos.html#dados abre direto na aba Dados.
 */
class PaginaGraficos {
    static CHAVE = 'quantixlab-graficos';

    constructor() {
        this.armazenamento = new Armazenamento(PaginaGraficos.CHAVE);
        this.tudo = this.armazenamento.carregar();
    }

    /** Uma "gaveta" do armazenamento para cada aba. */
    gaveta(nome) {
        return {
            ler: () => this.tudo[nome] || {},
            gravar: (dados) => {
                this.tudo[nome] = dados;
                this.armazenamento.salvar(this.tudo);
            },
        };
    }

    iniciar() {
        const raiz = document.querySelector('#calculadora-graficos');
        this.funcoes = new AbaFuncoes(raiz, this.gaveta('funcoes'));
        this.dados = new AbaDados(raiz, this.gaveta('dados'));
        this.abas = [...raiz.querySelectorAll('[role="tab"]')];

        this.abas.forEach((aba, i) => {
            aba.addEventListener('click', () => this.abrir(aba.dataset.aba));
            // Setas trocam de aba, como pede o padrão de acessibilidade.
            aba.addEventListener('keydown', (evento) => {
                if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
                const proxima = this.abas[(i + (evento.key === 'ArrowRight' ? 1 : this.abas.length - 1)) % this.abas.length];
                this.abrir(proxima.dataset.aba);
                proxima.focus();
            });
        });

        this.funcoes.iniciar();
        this.dados.iniciar();
        const inicial = location.hash === '#dados' ? 'dados' : this.tudo.aba === 'dados' && !location.hash ? 'dados' : 'funcoes';
        this.abrir(inicial);
        window.addEventListener('hashchange', () => {
            if (location.hash === '#dados' || location.hash === '#funcoes') this.abrir(location.hash.slice(1));
        });
    }

    abrir(nome) {
        for (const aba of this.abas) {
            const escolhida = aba.dataset.aba === nome;
            aba.setAttribute('aria-selected', String(escolhida));
            aba.tabIndex = escolhida ? 0 : -1;
            document.getElementById(aba.getAttribute('aria-controls')).hidden = !escolhida;
        }
        this.tudo.aba = nome;
        this.armazenamento.salvar(this.tudo);
        if (nome === 'funcoes') this.funcoes.plano.pedirDesenho(true);
    }
}
