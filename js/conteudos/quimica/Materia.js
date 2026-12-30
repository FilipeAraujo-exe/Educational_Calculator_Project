/**
 * Química: propriedades da matéria. Densidade (afunda ou flutua) e estado físico
 * de uma substância numa temperatura, pelos pontos de fusão e de ebulição.
 */
class Materia extends Conteudo {
    constructor() {
        super({
            id: 'materia',
            area: 'quimica',
            nivel: 1,
            nome: 'Matéria: densidade e estado físico',
            descricao: 'Propriedades da matéria: densidade (d = m ÷ V), se o material afunda ou flutua na água, e o estado físico (sólido, líquido ou gasoso) numa temperatura pelos pontos de fusão e de ebulição.',
            dica: 'Para o estado físico, informe o ponto de fusão (PF), o de ebulição (PE) e a temperatura, todos em °C. Ex.: água PF = 0 e PE = 100.',
            campos: [
                Campo.selecao('tipo', 'O que calcular', [['densidade', 'densidade (d = m ÷ V)'], ['estado', 'estado físico numa temperatura']], 'densidade'),
                Campo.numero('m', 'Massa (g)', '270'),
                Campo.numero('V', 'Volume (cm³ ou mL)', '100'),
                Campo.numero('PF', 'Ponto de fusão PF (°C)', '-114'),
                Campo.numero('PE', 'Ponto de ebulição PE (°C)', '78'),
                Campo.numero('T', 'Temperatura (°C)', '25'),
            ],
        });
    }

    rotulos(valores) {
        const d = valores.tipo !== 'estado';
        return {
            tipo: 'O que calcular',
            m: d ? 'Massa (g)' : null,
            V: d ? 'Volume (cm³ ou mL)' : null,
            PF: d ? null : 'Ponto de fusão PF (°C)',
            PE: d ? null : 'Ponto de ebulição PE (°C)',
            T: d ? null : 'Temperatura (°C)',
        };
    }

    formulas(valores) {
        return valores.tipo === 'estado'
            ? ['T < PF: sólido', 'PF < T < PE: líquido', 'T > PE: gasoso', 'Substância pura: PF e PE constantes; mistura: mudam durante a mudança de estado']
            : ['d = m ÷ V', 'Água: d = 1 g/cm³; menos denso que a água flutua', '1 g/cm³ = 1 g/mL = 1 kg/L = 1000 kg/m³'];
    }

    static MATERIAIS = [['cortiça', 0.24], ['madeira (pinho)', 0.5], ['gelo', 0.92], ['óleo de cozinha', 0.92], ['álcool', 0.79], ['água', 1], ['plástico PVC', 1.4], ['alumínio', 2.7], ['ferro', 7.87], ['cobre', 8.96], ['chumbo', 11.3], ['mercúrio', 13.6], ['ouro', 19.3]];

    calcular(valores) {
        const f = Formatador.numero;
        const resultado = new Resultado();
        if (valores.tipo === 'estado') {
            const PF = Leitor.numero(valores.PF, 'Ponto de fusão');
            const PE = Leitor.numero(valores.PE, 'Ponto de ebulição');
            const T = Leitor.numero(valores.T, 'Temperatura');
            if (PF >= PE) throw new ErroEntrada('O ponto de fusão precisa ser menor que o de ebulição.');
            let estado;
            if (T < PF) estado = 'sólido';
            else if (T === PF) estado = 'fundindo (sólido + líquido)';
            else if (T < PE) estado = 'líquido';
            else if (T === PE) estado = 'em ebulição (líquido + vapor)';
            else estado = 'gasoso';
            resultado
                .passo(`Compare a temperatura com PF = ${f(PF)} °C e PE = ${f(PE)} °C`)
                .passo(`${f(T)} °C ${T < PF ? '< PF' : T === PF ? '= PF' : T < PE ? 'está entre PF e PE' : T === PE ? '= PE' : '> PE'} → ${estado}`)
                .passo('Exemplos: etanol PF = −114 °C e PE = 78 °C; água 0 °C e 100 °C; ferro 1538 °C e 2862 °C.', null);
            return resultado.definirResposta(`<mark>${estado}</mark> a ${f(T)} °C`);
        }
        const m = Leitor.numero(valores.m, 'Massa');
        const V = Leitor.numero(valores.V, 'Volume');
        if (m <= 0 || V <= 0) throw new ErroEntrada('Massa e volume precisam ser maiores que zero.');
        const d = m / V;
        resultado.passo(`d = m ÷ V = ${f(m)} ÷ ${f(V)} ${Formatador.igualOuAprox(d)} g/cm³`);
        resultado.passo(d < 1 ? 'd < 1 g/cm³: flutua na água' : d > 1 ? 'd > 1 g/cm³: afunda na água' : 'd = 1 g/cm³: fica em equilíbrio no meio da água');
        const [nome, dm] = Materia.MATERIAIS.reduce((melhor, item) => (Math.abs(item[1] - d) < Math.abs(melhor[1] - d) ? item : melhor));
        if (Math.abs(dm - d) / dm < 0.05) resultado.passo(`Densidade parecida com a de: ${nome} (${f(dm)} g/cm³)`, null);
        resultado.passo(`Em kg/m³: ${f(d * 1000)}`, null);
        return resultado.definirResposta(`d ${Formatador.ehExato(d) ? '=' : '≅'} <mark>${f(d)}</mark> g/cm³`);
    }
}
