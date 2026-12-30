/**
 * Classe base de todos os conteúdos (Bhaskara, Frações, Porcentagem...).
 *
 * Para criar um conteúdo novo:
 *   1. Crie uma classe que herda de Conteudo.
 *   2. No construtor, chame super({ id, nivel, nome, descricao, campos }).
 *   3. Implemente calcular(valores), devolvendo um Resultado.
 *   4. Registre a classe em js/CatalogoPadrao.js e adicione o <script> no matematica.html, no foto.html e no index.html.
 *   5. Rode "node ferramentas/gerar-paginas.js" para criar a página própria dele (calculadora/<id>.html).
 */
class Conteudo {
    /** Níveis da Matemática (as outras matérias têm os seus em Area.TODAS). */
    static NIVEIS = Area.buscar('matematica').niveis;

    constructor({ id, nivel, nome, descricao, campos, dica = '', area = Area.PADRAO }) {
        if (new.target === Conteudo) {
            throw new Error('Conteudo é uma classe abstrata: crie uma subclasse.');
        }
        this.id = id;
        this.area = area;   // 'matematica', 'fisica' ou 'quimica' (ver Area.js)
        this.nivel = nivel;
        this.nome = nome;
        this.descricao = descricao;
        this.campos = campos;
        this.dica = dica;
    }

    /** A matéria do conteúdo (objeto Area). */
    get materia() {
        return Area.buscar(this.area);
    }

    get nomeDoNivel() {
        return this.materia.nomeDoNivel(this.nivel);
    }

    /** Etapa escolar: "Ensino Médio" em Física e Química; na Matemática, o próprio nível. */
    get etapa() {
        return this.materia.etapa || this.nomeDoNivel;
    }

    /** Pasta das páginas próprias de cada conteúdo (geradas por ferramentas/gerar-paginas.js). */
    static PASTA = 'calculadora';

    /** Título da página própria do conteúdo: é o texto azul que aparece no Google. */
    get tituloDaPagina() {
        return `Calculadora de ${this.nome} com passo a passo | QuantixLab`;
    }

    /** Descrição da página própria: é o texto que aparece embaixo do título no Google. */
    get descricaoDaPagina() {
        return `${this.descricao} Grátis, sem cadastro, com a conta montada passo a passo (${this.materia.etapa ? `${this.nomeDoNivel}, ${this.etapa}` : this.nomeDoNivel}).`;
    }

    /**
     * Rótulos que mudam conforme uma opção escolhida.
     * Devolva { idDoCampo: 'Novo rótulo' } ou { idDoCampo: null } para esconder o campo.
     */
    rotulos(valores) {
        return {};
    }

    /**
     * Fórmulas mostradas acima do formulário.
     * Por padrão vêm da BibliotecaFormulas; uma subclasse pode sobrescrever.
     */
    formulas(valores) {
        return BibliotecaFormulas.para(this.id, valores);
    }

    /**
     * Opções de listas que mudam conforme outra escolha.
     * Devolva { idDoCampo: [[valor, texto], ...] }.
     */
    opcoes(valores) {
        return {};
    }

    /**
     * Chamado quando uma lista de opções muda. Pode corrigir outros valores
     * (ex.: trocar as unidades quando a grandeza muda). Devolva os valores.
     */
    ajustarValores(valores, campoAlterado) {
        return valores;
    }

    /** Faz a conta. Toda subclasse precisa implementar. */
    calcular(valores) {
        throw new Error(`O conteúdo "${this.nome}" não implementou calcular().`);
    }

    /** Usado pela busca: texto sem acentos com nome e descrição. */
    get textoDeBusca() {
        return Conteudo.normalizar(`${this.nome} ${this.descricao}`);
    }

    static normalizar(texto) {
        return texto
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[º°ª]/g, '')            // "2º grau" → "2 grau"
            .replace(/\bprimeiro\b/g, '1')
            .replace(/\bsegundo\b/g, '2')
            .replace(/\bterceiro\b/g, '3');
    }

    /** Palavras pequenas que a busca ignora ("equação de 2 grau" acha "equação do 2º grau"). */
    static PALAVRAS_IGNORADAS = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'a', 'o', 'em', 'com']);

    /** O conteúdo combina com a busca? Todas as palavras digitadas precisam aparecer, em qualquer ordem. */
    combinaCom(busca) {
        const texto = this.textoDeBusca;
        return Conteudo.normalizar(busca)
            .split(/\s+/)
            .filter((palavra) => palavra && !Conteudo.PALAVRAS_IGNORADAS.has(palavra))
            .every((palavra) => texto.includes(palavra));
    }
}
