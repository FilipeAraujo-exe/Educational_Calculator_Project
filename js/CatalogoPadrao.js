/**
 * Monta o catálogo com todos os conteúdos do site.
 * Usado pela página principal e pela página de foto/arquivo.
 * Para adicionar um conteúdo novo, crie a classe e registre-a aqui.
 * A ordem do registro é a ordem em que aparecem na lista.
 */
class CatalogoPadrao {
    static criar() {
        return new Catalogo().registrar(
            // Fundamental I
            new ValorPosicional(),
            new QuatroOperacoes(),
            new Tabuada(),
            new DivisoresMultiplos(),
            new Fracoes(),
            new ConversaoUnidades(),
            new GraficoBarras(),

            // Fundamental II
            new MmcMdc(),
            new Fatoracao(),
            new Potenciacao(),
            new Radiciacao(),
            new NotacaoCientifica(),
            new FracaoGeratriz(),
            new Porcentagem(),
            new RegraDeTres(),
            new Equacao1Grau(),
            new Trinomio(),
            new ExpressaoNumerica(),
            new AngulosPoligonos(),
            new AreaPerimetro(),
            new Solidos(),
            new Pitagoras(),
            new TalesSemelhanca(),
            new Estatistica(),
            new Imc(),

            // Ensino Médio
            new FuncaoAfim(),
            new FuncaoQuadratica(),
            new Bhaskara(),
            new Sistema2x2(),
            new FuncaoExponencial(),
            new Logaritmo(),
            new ProgressaoAritmetica(),
            new ProgressaoGeometrica(),
            new Trigonometria(),
            new Triangulos(),
            new Probabilidade(),
            new Dispersao(),
            new Combinatoria(),
            new Juros(),
            new TaxasAcumuladas(),
            new TributosFinanciamento(),
            new RetaDoisPontos(),
            new Determinante(),
            new ResistenciaTermica()
        );
    }
}
