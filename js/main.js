/**
 * Ponto de entrada da página principal: monta o catálogo e inicia a aplicação.
 * A lista de conteúdos fica em CatalogoPadrao.js.
 */
document.addEventListener('DOMContentLoaded', () => {
    const aplicacao = new Aplicacao(CatalogoPadrao.criar(), new Armazenamento());
    aplicacao.iniciar();
});
