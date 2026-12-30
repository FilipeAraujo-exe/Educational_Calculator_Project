/**
 * Um campo de entrada do formulário (número, texto ou lista de opções).
 */
class Campo {
    constructor({ id, rotulo, padrao = '', tipo = 'numero', opcoes = [], largo = false, positivo = false, constante = false }) {
        this.id = id;
        this.rotulo = rotulo;
        // Os campos de número e de texto começam vazios: o aluno digita os dados da questão.
        // O valor de exemplo fica guardado em "exemplo" (usado nos testes e na leitura por foto).
        // Só as constantes da natureza (g = 10, c, h, R...) já vêm preenchidas.
        this.exemplo = padrao;
        this.padrao = tipo === 'selecao' || constante ? padrao : '';
        this.constante = constante;
        this.tipo = tipo;
        this.opcoes = opcoes;
        this.largo = largo;
        this.positivo = positivo;
    }

    /* ---------- Fábricas para escrever os conteúdos com menos código ---------- */

    static numero(id, rotulo, padrao = '', extras = {}) {
        return new Campo({ id, rotulo, padrao, tipo: 'numero', ...extras });
    }

    static texto(id, rotulo, padrao = '', extras = {}) {
        return new Campo({ id, rotulo, padrao, tipo: 'texto', ...extras });
    }

    static selecao(id, rotulo, opcoes, padrao) {
        return new Campo({ id, rotulo, padrao, tipo: 'selecao', opcoes });
    }

    /** Gera o HTML do campo com o valor atual. */
    paraHTML(valor, rotulo = this.rotulo, oculto = false, listaDeOpcoes = this.opcoes) {
        // Listas de opções e campos de texto longo ocupam a linha inteira, para não cortar o texto.
        const classes = 'campo' + (this.largo || this.tipo === 'selecao' ? ' largo' : '');
        const atributoOculto = oculto ? ' hidden' : '';
        let entrada;

        if (this.tipo === 'selecao') {
            const opcoes = listaDeOpcoes
                .map(([chave, texto]) => {
                    const marcado = chave === valor ? ' selected' : '';
                    return `<option value="${chave}"${marcado}>${texto}</option>`;
                })
                .join('');
            entrada = `<select id="campo-${this.id}">${opcoes}</select>`;
        } else {
            // Teclado numérico no celular só para campos que nunca são negativos.
            const teclado = this.tipo === 'numero' && this.positivo ? ' inputmode="decimal"' : '';
            entrada = `<input id="campo-${this.id}" type="text" value="${Formatador.escapar(valor)}"${teclado} spellcheck="false">`;
        }

        return `
            <label class="${classes}" id="envolve-${this.id}"${atributoOculto}>
                <span>${Formatador.escapar(rotulo)}</span>
                ${entrada}
            </label>`;
    }
}
