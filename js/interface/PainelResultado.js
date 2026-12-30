/**
 * A parte da página que mostra um Resultado: resposta, desenho, gráfico,
 * botões "Só a conta" / "Explicação detalhada" e o passo a passo.
 * Usada pela página das calculadoras e pela página de foto ou arquivo.
 */
class PainelResultado {
    /** Modos do passo a passo. O primeiro é o padrão. */
    static MODOS = {
        conta: 'Só a conta',
        detalhado: 'Explicação detalhada',
    };

    /**
     * @param el { resposta, figura, grafico, modos, passos }: elementos da página.
     * @param modo modo salvo da última visita (se for inválido, usa o padrão).
     * @param aoTrocarModo chamado quando o aluno troca o modo (para salvar a escolha).
     */
    constructor(el, modo, aoTrocarModo = () => {}) {
        this.el = el;
        this.modo = modo in PainelResultado.MODOS ? modo : Object.keys(PainelResultado.MODOS)[0];
        this.resultado = null;
        this.grafico = new Grafico(el.grafico);

        el.modos.addEventListener('click', (evento) => {
            const botao = evento.target.closest('button');
            if (!botao) return;
            this.modo = botao.dataset.modo;
            this.renderizarModos();
            this.renderizarPassos();
            aoTrocarModo(this.modo);
        });
        this.renderizarModos();
    }

    get soConta() {
        return this.modo === 'conta';
    }

    mostrar(resultado) {
        this.resultado = resultado;
        this.el.resposta.className = '';
        this.el.resposta.querySelector('.rotulo').textContent = 'Resposta';
        this.el.resposta.querySelector('.valor').innerHTML = resultado.resposta;
        this.el.figura.innerHTML = resultado.figura;
        this.grafico.mostrar(resultado.grafico);
        this.renderizarPassos();
    }

    /** Calculadora aberta sem nenhum dado digitado ainda. */
    mostrarVazio() {
        this.resultado = null;
        this.el.resposta.className = 'vazio';
        this.el.resposta.querySelector('.rotulo').textContent = 'Resposta';
        this.el.resposta.querySelector('.valor').innerHTML = 'Digite os dados da questão nos campos acima.';
        this.el.figura.innerHTML = '';
        this.grafico.esconder();
        this.renderizarPassos();
    }

    /** A mensagem é HTML: quem chama escapa o que veio do aluno (Formatador.escapar). */
    mostrarErro(mensagem) {
        this.resultado = null;
        this.el.resposta.className = 'erro';
        this.el.resposta.querySelector('.rotulo').textContent = 'Falta pouco';
        this.el.resposta.querySelector('.valor').innerHTML = mensagem;
        this.el.figura.innerHTML = '';
        this.grafico.esconder();
        this.renderizarPassos();
    }

    renderizarModos() {
        this.el.modos.innerHTML = Object.entries(PainelResultado.MODOS)
            .map(([modo, texto]) => `<button type="button" data-modo="${modo}" aria-pressed="${this.modo === modo}">${texto}</button>`)
            .join('');
    }

    /** Mostra os passos do resultado atual no modo escolhido. */
    renderizarPassos() {
        this.el.passos.classList.toggle('compacto', this.soConta);
        const itens = !this.resultado ? [] : this.soConta ? this.resultado.contas : this.resultado.explicacoes;
        this.el.passos.innerHTML = itens.map((item) => `<li>${item}</li>`).join('');
    }

    /** Erro esperado (ErroEntrada) mostra a própria mensagem; erro inesperado vai para o console. */
    static mensagemDe(erro, generica) {
        if (erro instanceof ErroEntrada) return erro.message;
        console.error(erro);
        return generica;
    }
}
