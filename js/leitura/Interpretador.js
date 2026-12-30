/**
 * Porta de entrada da leitura de questões: tenta cada interpretador, do mais
 * específico para o mais geral, e devolve o primeiro que entender o texto.
 *
 *   1. InterpretadorQuimica   massa molar, mols, Nox e balanceamento (pelas palavras)
 *   2. InterpretadorCiencias  Física e Química com números e unidades ("72 km/h", "2 mol")
 *   3. InterpretadorQuestao   Matemática: contas, equações e enunciados conhecidos
 *
 * interpretar(texto, catalogo) devolve { id, valores, tipo, lido } ou null.
 */
class Interpretador {
    static interpretar(texto, catalogo) {
        return InterpretadorQuimica.interpretar(texto)
            || InterpretadorCiencias.interpretar(texto, catalogo)
            || InterpretadorQuestao.interpretar(texto);
    }
}
