/**
 * Química: balanceamento de equações pelo método algébrico e estequiometria.
 *
 * Cada substância ganha uma letra (a Fe + b O2 → c Fe2O3); para cada elemento, os átomos
 * dos reagentes são iguais aos dos produtos. O sistema é resolvido com frações e os
 * coeficientes viram os menores números inteiros. Com a massa de uma substância,
 * calcula as massas de todas as outras (proporção em mols).
 */
class Balanceamento extends Conteudo {
    constructor() {
        super({
            id: 'balanceamento',
            area: 'quimica',
            nivel: 1,
            nome: 'Balanceamento de equações e estequiometria',
            descricao: 'Balanceia equações químicas pelo método algébrico, inclusive equações iônicas e de oxirredução (com cargas e elétrons), confere átomos e cargas e calcula as massas de cada substância (estequiometria).',
            dica: 'Use + entre as substâncias e -> (ou =) entre reagentes e produtos. Ex.: C3H8 + O2 -> CO2 + H2O. Íons com ^: MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O; elétron: e-. Substância e massa são opcionais.',
            campos: [
                Campo.texto('equacao', 'Equação química', 'Fe + O2 -> Fe2O3', { largo: true }),
                Campo.texto('dada', 'Substância de massa conhecida (opcional)', 'Fe'),
                Campo.numero('massa', 'Massa dessa substância (g), opcional', '112', { positivo: true }),
            ],
        });
    }

    formulas() {
        return [
            'Lavoisier: nada se perde, nada se cria; os átomos de cada elemento são os mesmos dos dois lados',
            'Os coeficientes dão a proporção em mols',
            'Equação iônica: a soma das cargas também é igual dos dois lados',
            'n = m ÷ M; massa = n · M',
        ];
    }

    /** "2 H2O(l)" → "H2O": tira o coeficiente digitado e o estado físico. */
    static limpar(termo) {
        return termo.trim().replace(/^\d+\s*/, '').replace(/\((s|l|g|v|aq)\)$/i, '').trim();
    }

    /** Troca as cargas (^2+, ^-, ²⁺, e-) por {n} para não confundir o sinal de + da carga com o que separa substâncias. */
    static marcarCargas(texto) {
        const sobrescrito = (t) => [...t].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('');
        return String(texto || '')
            .replace(/\^\s*\{?\s*(\d*)\s*([+\-−])\s*(\d*)\s*\}?/g, (_, a, sinal, b) => `{${sinal === '+' ? '' : '-'}${a || b || 1}}`)
            .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])/g, (_, a, sinal) => `{${sinal === '⁺' ? '' : '-'}${a ? sobrescrito(a) : 1}}`)
            .replace(/(^|[\s+>=→])(\d*\s*)e\s*[-−](?=\s|$)/g, '$1$2e{-1}');
    }

    /** "Fe{3}" → ['Fe', 3]; "e{-1}" → ['e', -1]. */
    static separarCarga(termo) {
        const achado = termo.match(/^(.*?)\{(-?\d+)\}(\((?:s|l|g|aq)\))?$/i);
        return achado ? [achado[1].trim(), Number(achado[2])] : [termo, 0];
    }

    static htmlIon(formula, carga) {
        if (formula === 'e') return 'e⁻';
        if (!carga) return FormulaQuimica.html(formula);
        return `${FormulaQuimica.html(formula)}<sup>${Math.abs(carga) > 1 ? Math.abs(carga) : ''}${carga > 0 ? '+' : '−'}</sup>`;
    }

/** Síntese, análise, simples troca, dupla troca ou combustão. */
    static classificar(substancias, contagens, nReagentes) {
        const r = substancias.slice(0, nReagentes);
        const p = substancias.slice(nReagentes);
        const simples = (i) => contagens[i].size === 1;
        const simplesR = r.filter((_, i) => simples(i)).length;
        const simplesP = p.filter((_, i) => simples(nReagentes + i)).length;
        const tem = (lista, f) => lista.some((x) => x.replace(/\s/g, '') === f);
        if (tem(r, 'O2') && (tem(p, 'CO2') || tem(p, 'CO')) && r.some((x, i) => contagens[i].has('C'))) {
            return 'combustão (o combustível reage com O₂ e libera energia)';
        }
        if (r.length >= 2 && p.length === 1) return 'síntese ou adição (várias substâncias formam uma só)';
        if (r.length === 1 && p.length >= 2) return 'análise ou decomposição (uma substância se divide em outras)';
        if (r.length === 2 && p.length === 2 && simplesR === 1 && simplesP === 1) return 'simples troca ou deslocamento (uma substância simples troca de lugar com um elemento de uma composta; é oxirredução)';
        if (r.length === 2 && p.length === 2 && simplesR === 0 && simplesP === 0) return 'dupla troca (duas substâncias compostas trocam seus íons)';
        return 'não se encaixa nos quatro tipos clássicos (síntese, análise, simples e dupla troca)';
    }

    lerEquacao(texto) {
        const lados = Balanceamento.marcarCargas(texto).split(/->|→|⟶|=>|=/);
        if (lados.length !== 2) {
            throw new ErroEntrada('Separe reagentes e produtos com -> (ex.: H2 + O2 -> H2O).');
        }
        const [reagentes, produtos] = lados.map((lado) => lado.replace(/\((?:s|l|g|v|aq)\)/gi, '').split('+').map(Balanceamento.limpar).filter(Boolean));
        if (!reagentes.length || !produtos.length) {
            throw new ErroEntrada('Escreva pelo menos um reagente e um produto.');
        }
        return { reagentes, produtos };
    }

    /* ---------- Frações [numerador, denominador] para resolver o sistema sem erro de arredondamento ---------- */

    static fracao(n, d = 1) {
        if (d < 0) [n, d] = [-n, -d];
        const m = Matematica.mdc(Math.abs(n), d) || 1;
        return [n / m, d / m];
    }

    static menos(a, b) {
        return Balanceamento.fracao(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
    }

    static vezes(a, b) {
        return Balanceamento.fracao(a[0] * b[0], a[1] * b[1]);
    }

    static dividir(a, b) {
        return Balanceamento.fracao(a[0] * b[1], a[1] * b[0]);
    }

    /** Coeficientes inteiros positivos que equilibram a matriz (elementos × substâncias), ou null. */
    static resolver(matriz) {
        const colunas = matriz[0].length;
        const A = matriz.map((linha) => linha.map((v) => Balanceamento.fracao(v)));
        const pivos = [];
        let linha = 0;
        for (let col = 0; col < colunas && linha < A.length; col++) {
            const achada = A.findIndex((l, i) => i >= linha && l[col][0] !== 0);
            if (achada < 0) continue;
            [A[linha], A[achada]] = [A[achada], A[linha]];
            const pivo = A[linha][col];
            A[linha] = A[linha].map((v) => Balanceamento.dividir(v, pivo));
            for (let i = 0; i < A.length; i++) {
                if (i === linha || A[i][col][0] === 0) continue;
                const fator = A[i][col];
                A[i] = A[i].map((v, j) => Balanceamento.menos(v, Balanceamento.vezes(fator, A[linha][j])));
            }
            pivos.push(col);
            linha++;
        }
        const livres = [...Array(colunas).keys()].filter((col) => !pivos.includes(col));
        if (livres.length !== 1) return null;

        const livre = livres[0];
        const x = Array(colunas).fill(null);
        x[livre] = [1, 1];
        pivos.forEach((col, i) => {
            x[col] = Balanceamento.fracao(-A[i][livre][0], A[i][livre][1]);
        });
        const mmc = x.reduce((total, [, d]) => Matematica.mmc(total, d), 1);
        let inteiros = x.map(([n, d]) => (n * mmc) / d);
        const mdc = inteiros.reduce((total, n) => Matematica.mdc(total, Math.abs(n)), 0);
        inteiros = inteiros.map((n) => n / mdc);
        if (inteiros.every((n) => n < 0)) inteiros = inteiros.map((n) => -n);
        return inteiros.every((n) => n > 0) ? inteiros : null;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const { reagentes, produtos } = this.lerEquacao(valores.equacao);
        const termos = [...reagentes, ...produtos].map(Balanceamento.separarCarga);
        const substancias = termos.map(([formula]) => formula);
        const cargas = termos.map(([, carga]) => carga);
        if (substancias.length > 10) throw new ErroEntrada('Use no máximo 10 substâncias.');
        const contagens = substancias.map((formula) => (formula === 'e' ? new Map() : FormulaQuimica.contar(formula)));
        const nomes = termos.map(([formula, carga]) => Balanceamento.htmlIon(formula, carga));
        const ionica = cargas.some((c) => c !== 0);
        const letras = substancias.map((_, i) => 'abcdefghij'[i]);
        const elementos = [...new Set(contagens.flatMap((contagem) => [...contagem.keys()]))];
        const ehReagente = (i) => i < reagentes.length;

        for (const elemento of elementos) {
            const antes = contagens.some((c, i) => ehReagente(i) && c.has(elemento));
            const depois = contagens.some((c, i) => !ehReagente(i) && c.has(elemento));
            if (antes !== depois) {
                throw new ErroEntrada(`O elemento ${elemento} aparece só de um lado da equação: confira as fórmulas.`);
            }
        }

        const resultado = new Resultado();
        const lado = (inicio, fim, coef) => substancias.slice(inicio, fim)
            .map((_, k) => `${coef(inicio + k)}${nomes[inicio + k]}`)
            .join(' + ');
        const montar = (coef) => `${lado(0, reagentes.length, coef)} → ${lado(reagentes.length, substancias.length, coef)}`;

        resultado.passo(`Uma letra para o coeficiente de cada substância: ${montar((i) => `${letras[i]} `)}`);

        // Uma equação por elemento: átomos nos reagentes = átomos nos produtos.
        const termo = (i, elemento) => {
            const n = contagens[i].get(elemento);
            return `${n === 1 ? '' : n}${letras[i]}`;
        };
        const equacoes = elementos.map((elemento) => {
            const esquerda = substancias.map((_, i) => i).filter((i) => ehReagente(i) && contagens[i].has(elemento));
            const direita = substancias.map((_, i) => i).filter((i) => !ehReagente(i) && contagens[i].has(elemento));
            return `<span>${elemento}: ${esquerda.map((i) => termo(i, elemento)).join(' + ')} = ${direita.map((i) => termo(i, elemento)).join(' + ')}</span>`;
        });
        if (ionica) {
            const parcela = (i) => `${cargas[i] === 1 ? '' : cargas[i] === -1 ? '−' : `(${cargas[i] > 0 ? '+' : '−'}${Math.abs(cargas[i])})`}${letras[i]}`;
            const lado = (filtro) => substancias.map((_, i) => i).filter((i) => filtro(i) && cargas[i]).map(parcela).join(' + ') || '0';
            equacoes.push(`<span>carga: ${lado(ehReagente)} = ${lado((i) => !ehReagente(i))}</span>`);
        }
        resultado.passo(`${ionica ? 'Átomos de cada elemento e cargas' : 'Átomos de cada elemento'}: reagentes = produtos<div class="tabela">${equacoes.join('')}</div>`);

        const matriz = elementos.map((elemento) => substancias.map((_, i) => (contagens[i].get(elemento) || 0) * (ehReagente(i) ? 1 : -1)));
        if (ionica) matriz.push(cargas.map((c, i) => c * (ehReagente(i) ? 1 : -1)));
        const coeficientes = Balanceamento.resolver(matriz);
        if (!coeficientes) {
            throw new ErroEntrada('Não consegui balancear esta equação: confira as fórmulas (ela pode estar impossível ou ter mais de um jeito de balancear).');
        }
        resultado.passo(`Resolvendo o sistema com os menores números inteiros: ${coeficientes.map((c, i) => `${letras[i]} = ${c}`).join('; ')}`);

        const coef = (i) => (coeficientes[i] === 1 ? '' : `${coeficientes[i]} `);
        const balanceada = montar(coef);
        resultado.passo(`Equação balanceada: <b>${balanceada}</b>`);
        if (!ionica) resultado.passo(`Classificação: ${Balanceamento.classificar(substancias, contagens, reagentes.length)}`);

        const conferencia = elementos.map((elemento) => {
            const soma = (filtro) => substancias.reduce((total, _, i) => total + (filtro(i) ? coeficientes[i] * (contagens[i].get(elemento) || 0) : 0), 0);
            return `<span>${elemento}: ${soma(ehReagente)} = ${soma((i) => !ehReagente(i))} ✓</span>`;
        });
        if (ionica) {
            const soma = (filtro) => cargas.reduce((total, c, i) => total + (filtro(i) ? coeficientes[i] * c : 0), 0);
            const sinal = (q) => (q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0');
            conferencia.push(`<span>carga: ${sinal(soma(ehReagente))} = ${sinal(soma((i) => !ehReagente(i)))} ✓</span>`);
        }
        resultado.passo(`Conferindo ${ionica ? 'átomos e cargas' : 'os átomos'} (reagentes = produtos):<div class="tabela">${conferencia.join('')}</div>`);
        if (ionica) resultado.passo('Numa oxirredução, os elétrons perdidos por quem oxida são iguais aos ganhos por quem reduz: é isso que a conta das cargas garante.', null);

        this.estequiometria(valores, { substancias, contagens, nomes, coeficientes, ehReagente }, resultado);
        return resultado.definirResposta(`<mark>${balanceada}</mark>`);
    }

    /** Com a massa de uma substância, calcula mols e massas de todas pela proporção dos coeficientes. */
    estequiometria(valores, dados, resultado) {
        if (Leitor.vazio(valores.dada) || Leitor.vazio(valores.massa)) return;
        const f = Formatador.numero;
        const { substancias, contagens, nomes, coeficientes, ehReagente } = dados;
        const chave = (texto) => Balanceamento.limpar(Balanceamento.separarCarga(Balanceamento.marcarCargas(texto).trim())[0]).replace(/\s+/g, '').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
        const k = substancias.findIndex((formula) => chave(formula) === chave(valores.dada));
        if (k < 0) {
            throw new ErroEntrada(`A substância “${valores.dada}” não está na equação. Escreva igual à equação (ex.: ${substancias[0]}).`);
        }
        if (substancias[k] === 'e') throw new ErroEntrada('Escolha uma substância, não o elétron.');
        const m = Leitor.numero(valores.massa, 'Massa');
        if (m <= 0) throw new ErroEntrada('A massa precisa ser maior que zero.');

        const massas = contagens.map((contagem) => FormulaQuimica.massaMolar(contagem));
        const n = m / massas[k];
        resultado.passo(`Mols de ${nomes[k]}: n = m ÷ M = ${f(m)} ÷ ${f(massas[k])} ${Formatador.igualOuAprox(n)} mol`);
        const linhas = substancias.map((_, i) => {
            const ni = (n * coeficientes[i]) / coeficientes[k];
            return `<span>${nomes[i]}: ${f(ni)} mol × ${f(massas[i])} g/mol = ${f(ni * massas[i])} g</span>`;
        });
        resultado.passo(`Proporção dos coeficientes (${coeficientes.join(' : ')}), mols e massas:<div class="tabela">${linhas.join('')}</div>`);
        const total = (filtro) => substancias.reduce((soma, _, i) => soma + (filtro(i) ? ((n * coeficientes[i]) / coeficientes[k]) * massas[i] : 0), 0);
        resultado.passo(`Lei de Lavoisier: massa dos reagentes = ${f(total(ehReagente))} g; massa dos produtos = ${f(total((i) => !ehReagente(i)))} g ✓`);
    }
}
