/**
 * Química: número de oxidação (Nox) de cada elemento de uma substância ou íon.
 * Usa as regras da escola (F = −1; metais alcalinos +1; alcalinoterrosos +2; Al +3; H +1 ou −1 nos hidretos;
 * O −2, exceto peróxidos) e a soma dos Nox igual à carga.
 */
class Nox extends Conteudo {
    constructor() {
        super({
            id: 'nox',
            area: 'quimica',
            nivel: 2,
            nome: 'Número de oxidação (Nox)',
            descricao: 'Nox de cada elemento de uma substância ou íon pelas regras práticas, com a conta da soma igual à carga. Serve para oxirredução.',
            dica: 'Escreva a fórmula (H2SO4, KMnO4, Cr2O7) e, se for íon, a carga (2−). Funciona quando sobra só um elemento sem regra fixa.',
            campos: [
                Campo.texto('formula', 'Fórmula', 'K2Cr2O7', { largo: true }),
                Campo.texto('carga', 'Carga (0 se for neutro): 2−, 1+', '0'),
            ],
        });
    }

    formulas() {
        return ['Substância simples: Nox = 0', 'Soma dos Nox = carga da espécie (0 se neutra)', 'Fixos: F = −1; Li, Na, K, Rb, Cs, Ag = +1; Be, Mg, Ca, Sr, Ba, Zn = +2; Al = +3', 'H = +1 (−1 em hidretos metálicos); O = −2 (−1 em peróxidos, +2 no OF₂)', 'Oxidação: o Nox sobe; redução: o Nox desce'];
    }

    static FIXOS = { F: -1, Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Ag: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Zn: 2, Al: 3 };

    static fracao(valor) {
        const sinal = valor > 0 ? '+' : valor < 0 ? '−' : '';
        const modulo = Math.abs(valor);
        for (let d = 1; d <= 12; d++) {
            if (Math.abs(modulo * d - Math.round(modulo * d)) < 1e-9) {
                return d === 1 ? `${sinal}${Math.round(modulo)}` : `${sinal}${Math.round(modulo * d)}/${d}`;
            }
        }
        return sinal + Formatador.numero(modulo);
    }

    calcular(valores) {
        const contagem = FormulaQuimica.contar(valores.formula);
        const carga = Elemento.lerCarga(valores.carga === '0' ? '' : valores.carga);
        const nome = FormulaQuimica.html(valores.formula);
        const resultado = new Resultado();
        const nox = new Map();
        const motivo = new Map();
        const elementos = [...contagem.keys()];

        if (elementos.length === 1 && carga === 0) {
            nox.set(elementos[0], 0);
            motivo.set(elementos[0], 'substância simples');
        } else {
            const fixar = (el, valor, texto) => {
                if (contagem.has(el) && !nox.has(el)) {
                    nox.set(el, valor);
                    motivo.set(el, texto);
                }
            };
            const livres = () => elementos.filter((el) => !nox.has(el));
            for (const [el, valor] of Object.entries(Nox.FIXOS)) {
                if (livres().length > 1 || el === 'F') fixar(el, valor, 'valor fixo');
            }
            if (contagem.has('H') && livres().length > 1) {
                const soMetais = elementos.every((el) => el === 'H' || TabelaPeriodica.buscar(el).metal);
                fixar('H', soMetais ? -1 : 1, soMetais ? 'hidreto metálico' : 'regra do hidrogênio');
            }
            if (contagem.has('O') && livres().length > 1) fixar('O', -2, 'regra do oxigênio');
            if (livres().length > 1 && !contagem.has('O') && elementos.length === 2) {
                // Binário sem oxigênio: o mais eletronegativo fica com a carga típica do grupo (Cl −1, S −2, N −3).
                const [a, b] = livres().map((el) => TabelaPeriodica.buscar(el));
                const neg = (a.eletronegatividade ?? 0) > (b.eletronegatividade ?? 0) ? a : b;
                const tipica = Elemento.cargaTipica(neg);
                if (tipica < 0) fixar(neg.simbolo, tipica, `ânion do grupo ${neg.grupo}`);
            }
            const restam = livres();
            if (restam.length > 1) throw new ErroEntrada(`Com as regras práticas não dá para achar o Nox de ${restam.join(' e ')} ao mesmo tempo. Tente separar o íon (ex.: em NH4NO3, calcule NH4 com carga 1+ e NO3 com carga 1−).`);
            if (restam.length === 1) {
                const el = restam[0];
                const conhecida = elementos.filter((e) => e !== el).reduce((s, e) => s + contagem.get(e) * nox.get(e), 0);
                const termos = elementos.map((e) => (e === el ? `${contagem.get(e) > 1 ? contagem.get(e) + 'x' : 'x'}` : `${contagem.get(e)} · (${Nox.fracao(nox.get(e))})`));
                resultado.passo(`Soma dos Nox = carga: ${termos.join(' + ')} = ${carga}`);
                const x = (carga - conhecida) / contagem.get(el);
                resultado.passo(`${contagem.get(el) > 1 ? contagem.get(el) + 'x' : 'x'} = ${carga} − (${Nox.fracao(conhecida)}) → x = ${Nox.fracao(x)}`);
                nox.set(el, x);
                motivo.set(el, 'pela soma');
            }
        }

        const linhas = elementos.map((el) => `<span>${el}: ${Nox.fracao(nox.get(el))} (${motivo.get(el)})</span>`);
        resultado.passo(`Nox em ${nome}${carga ? ` (carga ${carga > 0 ? '+' : '−'}${Math.abs(carga)})` : ''}:<div class="tabela">${linhas.join('')}</div>`);
        const soma = elementos.reduce((s, e) => s + contagem.get(e) * nox.get(e), 0);
        resultado.passo(`Conferindo: ${elementos.map((e) => `${contagem.get(e)} · (${Nox.fracao(nox.get(e))})`).join(' + ')} = ${Nox.fracao(Math.round(soma * 1e9) / 1e9) || '0'}`);
        if (elementos.some((e) => !Number.isInteger(Math.round(nox.get(e) * 1e9) / 1e9))) {
            resultado.passo('Nox fracionário é uma média: os átomos desse elemento têm Nox diferentes entre si (ex.: Fe₃O₄).', null);
        }
        return resultado.definirResposta(elementos.map((e) => `${e}: <mark>${Nox.fracao(nox.get(e)) || '0'}</mark>`).join(' &nbsp; '));
    }
}
