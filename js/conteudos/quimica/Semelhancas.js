/**
 * Química: semelhanças atômicas entre duas espécies: isótopos, isóbaros, isótonos e isoeletrônicos.
 */
class Semelhancas extends Conteudo {
    constructor() {
        super({
            id: 'semelhancas',
            area: 'quimica',
            nivel: 1,
            nome: 'Isótopos, isóbaros, isótonos e isoeletrônicos',
            descricao: 'Compara duas espécies químicas (átomos ou íons): conta prótons, nêutrons e elétrons e diz se são isótopos, isóbaros, isótonos ou isoeletrônicos.',
            dica: 'Elemento pelo símbolo, nome ou número atômico; A é o número de massa; carga em branco para átomo neutro (ex.: 2+, 1−).',
            campos: [
                Campo.texto('e1', '1ª espécie: elemento', 'K'),
                Campo.numero('A1', 'Número de massa A (1ª)', '40', { positivo: true }),
                Campo.texto('q1', 'Carga (1ª)', ''),
                Campo.texto('e2', '2ª espécie: elemento', 'Ca'),
                Campo.numero('A2', 'Número de massa A (2ª)', '40', { positivo: true }),
                Campo.texto('q2', 'Carga (2ª)', ''),
            ],
        });
    }

    formulas() {
        return ['A = Z + n (prótons + nêutrons)', 'Elétrons: e = Z − carga', 'Isótopos: mesmo Z; isóbaros: mesmo A; isótonos: mesmo n; isoeletrônicos: mesmo nº de elétrons'];
    }

    static especie(texto, A, carga) {
        const el = TabelaPeriodica.buscar(texto);
        const a = Leitor.inteiro(A, 'Número de massa');
        const q = Elemento.lerCarga(carga);
        const n = a - el.Z;
        if (n < 0) throw new ErroEntrada(`O número de massa do ${el.simbolo} precisa ser pelo menos ${el.Z}.`);
        const e = el.Z - q;
        if (e < 0) throw new ErroEntrada('A carga deixaria elétrons negativos.');
        const sup = q ? `<sup>${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}</sup>` : '';
        return { simbolo: el.simbolo, Z: el.Z, A: a, n, e, nome: `<sup>${a}</sup>${el.simbolo}${sup}` };
    }

    calcular(valores) {
        const x = Semelhancas.especie(valores.e1, valores.A1, valores.q1);
        const y = Semelhancas.especie(valores.e2, valores.A2, valores.q2);
        const linha = (s) => `<span>${s.nome}: Z = ${s.Z} prótons; n = ${s.A} − ${s.Z} = ${s.n} nêutrons; ${s.e} elétrons</span>`;
        const resultado = new Resultado().passo(`Contando as partículas:<div class="tabela">${linha(x)}${linha(y)}</div>`);
        const iguais = [];
        if (x.Z === y.Z) iguais.push(x.A === y.A ? 'mesmo elemento e mesma massa' : 'isótopos (mesmo Z)');
        if (x.A === y.A && x.Z !== y.Z) iguais.push('isóbaros (mesmo A)');
        if (x.n === y.n && x.Z !== y.Z) iguais.push('isótonos (mesmo nº de nêutrons)');
        if (x.e === y.e) iguais.push('isoeletrônicos (mesmo nº de elétrons)');
        resultado.passo(`Z: ${x.Z} e ${y.Z}; A: ${x.A} e ${y.A}; n: ${x.n} e ${y.n}; elétrons: ${x.e} e ${y.e}`);
        return resultado.definirResposta(iguais.length ? iguais.map((t) => `<mark>${t}</mark>`).join(' e ') : 'Nenhuma semelhança (Z, A, n e elétrons diferentes)');
    }
}
