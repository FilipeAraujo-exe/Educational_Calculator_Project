/**
 * Química: propriedades periódicas. Compara dois elementos pela posição na tabela:
 * raio atômico, energia de ionização, eletronegatividade e caráter metálico.
 */
class Periodicas extends Conteudo {
    constructor() {
        super({
            id: 'periodicas',
            area: 'quimica',
            nivel: 1,
            nome: 'Propriedades periódicas (comparar dois elementos)',
            descricao: 'Compara dois elementos pela posição na tabela periódica: qual tem maior raio atômico, maior energia de ionização, maior eletronegatividade e maior caráter metálico, com a explicação das setas da tabela.',
            dica: 'Use o símbolo, o nome ou o número atômico. Ex.: Na e Cl, ou K e Li.',
            campos: [
                Campo.texto('a', '1º elemento', 'Na'),
                Campo.texto('b', '2º elemento', 'Cl'),
            ],
        });
    }

    formulas() {
        return [
            'Raio atômico: aumenta de cima para baixo (mais camadas) e da direita para a esquerda (menos prótons puxando)',
            'Energia de ionização e afinidade eletrônica: crescem no sentido contrário ao do raio (para cima e para a direita)',
            'Eletronegatividade: cresce para cima e para a direita; o flúor é o mais eletronegativo (gases nobres ficam de fora)',
            'Caráter metálico: cresce como o raio (para baixo e para a esquerda)',
        ];
    }

    calcular(valores) {
        const A = TabelaPeriodica.buscar(valores.a);
        const B = TabelaPeriodica.buscar(valores.b);
        if (A.Z === B.Z) throw new ErroEntrada('Escolha dois elementos diferentes.');
        const f = Formatador.numero;
        const resultado = new Resultado();
        const desc = (e) => `${e.nome} (${e.simbolo}): Z = ${e.Z}, ${e.periodo}º período (${e.periodo} camada${e.periodo > 1 ? 's' : ''}), grupo ${e.grupo}`;
        resultado.passo(desc(A)).passo(desc(B));

        // Maior raio: mais camadas; mesmo período, mais à esquerda (grupo menor).
        let maior;
        let motivo;
        if (A.periodo !== B.periodo) {
            maior = A.periodo > B.periodo ? A : B;
            motivo = `tem mais camadas (${maior.periodo}º período)`;
        } else {
            maior = A.grupo < B.grupo ? A : B;
            motivo = `está mais à esquerda no mesmo período (menos prótons atraindo os elétrons)`;
        }
        const menor = maior === A ? B : A;
        const ambiguo = A.periodo !== B.periodo && A.grupo !== B.grupo && ((A.periodo > B.periodo) !== (A.grupo < B.grupo));
        resultado.passo(`Raio atômico: o ${maior.simbolo} é maior porque ${motivo}`);
        resultado.passo(`Energia de ionização (tirar um elétron): maior no ${menor.simbolo}, que segura melhor os elétrons`);
        if (A.eletronegatividade && B.eletronegatividade) {
            const en = A.eletronegatividade > B.eletronegatividade ? A : B;
            resultado.passo(`Eletronegatividade (Pauling): ${A.simbolo} = ${f(A.eletronegatividade)}; ${B.simbolo} = ${f(B.eletronegatividade)} → maior no ${en.simbolo}`);
        } else resultado.passo('Eletronegatividade: um dos elementos é gás nobre, que fica fora da comparação.');
        resultado.passo(`Caráter metálico (facilidade de perder elétrons): maior no ${maior.simbolo}`);
        if (ambiguo) resultado.passo('Atenção: os dois estão em período e grupo “cruzados” (um mais abaixo, o outro mais à esquerda). Nesse caso a regra das setas não é garantida; a conta acima usou o número de camadas, que costuma pesar mais.', null);
        return resultado.definirResposta(`maior raio: <mark>${maior.simbolo}</mark> &nbsp; maior energia de ionização: <mark>${menor.simbolo}</mark>`);
    }
}
