/**
 * Calculadora de fórmulas, usada em Física e Química.
 *
 * O aluno escolhe a fórmula (tipo), o que quer descobrir (incógnita) e digita os outros valores.
 * O passo a passo mostra os dados, a fórmula, a fórmula isolada e a conta com a unidade.
 *
 * Cada tipo é um objeto assim:
 * {
 *     id: 'velocidade',
 *     nome: 'Velocidade média',
 *     formula: 'v = Δs ÷ Δt',
 *     variaveis: [
 *         { id: 'v', simbolo: 'v', nome: 'Velocidade média', unidade: 'm/s', padrao: '' },
 *         { id: 'ds', simbolo: 'Δs', nome: 'Distância', unidade: 'm', padrao: '100', positivo: true },
 *         ...
 *     ],
 *     isolar: {                       // como calcular cada variável a partir das outras
 *         v: ['{ds} ÷ {dt}', (x) => x.ds / x.dt],
 *         ...
 *     },
 *     notas: ['g ≅ 10 m/s² na Terra'],     // opcional: linhas a mais no quadro de fórmulas
 *     validar(x, incognita) {},            // opcional: lança ErroEntrada se os dados não servirem
 *     extras({ x, incognita, resultado, f }) {},  // opcional: passos a mais (interpretação)
 * }
 * Em isolar, {id} vira o símbolo na fórmula isolada e o valor na conta.
 * A primeira variável que aparece em isolar é a incógnita padrão.
 * A subclasse só passa os tipos para o construtor; não precisa implementar calcular().
 */
class CalculadoraDeFormulas extends Conteudo {
    constructor({ id, area, nivel, nome, descricao, dica = '', tipos }) {
        const campos = [
            Campo.selecao('tipo', 'Fórmula', tipos.map((tipo) => [tipo.id, tipo.nome]), tipos[0].id),
            Campo.selecao('incognita', 'O que você quer calcular?', [], CalculadoraDeFormulas.incognitaPadrao(tipos[0])),
        ];
        for (const tipo of tipos) {
            CalculadoraDeFormulas.completarExemplo(tipo);
            for (const variavel of tipo.variaveis) {
                campos.push(Campo.numero(
                    CalculadoraDeFormulas.campoDe(tipo, variavel),
                    CalculadoraDeFormulas.rotuloDe(variavel),
                    variavel.padrao ?? '',
                    { positivo: Boolean(variavel.positivo), constante: CalculadoraDeFormulas.constante(variavel) }
                ));
            }
        }
        super({ id, area, nivel, nome, descricao, dica, campos });
        this.tipos = tipos;
    }

    /**
     * Se o valor de exemplo da incógnita padrão estiver vazio, calcula-o com os outros exemplos.
     * Assim, quando o aluno troca o que quer calcular, o campo já vem com um valor que combina.
     */
    static completarExemplo(tipo) {
        const id = Object.keys(tipo.isolar)[0];
        const alvo = tipo.variaveis.find((variavel) => variavel.id === id);
        if (!alvo || alvo.padrao) return;
        try {
            const x = {};
            for (const variavel of tipo.variaveis) {
                if (variavel !== alvo) x[variavel.id] = CalculadoraDeFormulas.ler(variavel.padrao, variavel.nome);
            }
            const valor = tipo.isolar[id][1](x);
            if (Number.isFinite(valor)) alvo.padrao = CalculadoraDeFormulas.paraDigitar(valor);
        } catch {
            // Sem exemplo completo: o campo fica vazio.
        }
    }

    /** Número como o aluno digitaria: "0,25", "−3" ou "6,6726 × 10^-11". */
    static paraDigitar(n) {
        const modulo = Math.abs(n);
        if (modulo !== 0 && (modulo >= 1e6 || modulo < 1e-3)) {
            const [mantissa, expoente] = n.toExponential(4).split('e');
            return `${Number(mantissa).toString().replace('.', ',')} × 10^${Number(expoente)}`;
        }
        return String(Number(n.toPrecision(6))).replace('.', ',').replace('-', '−');
    }

    /**
     * Constantes da natureza, que já vêm preenchidas (as outras variáveis começam vazias).
     * A gravidade só conta como constante quando o exemplo é o valor da Terra (10 m/s²).
     */
    static constante(variavel) {
        if (/^gravidade$/i.test(variavel.nome)) return String(variavel.padrao) === '10';
        return /^(constante gravitacional|constante dos gases|constante de boltzmann|velocidade da luz( no vácuo)?|permissividade do vácuo|carga elementar|constante eletrostática|constante de planck( reduzida)?|massa do elétron|constante de hubble)$/i.test(variavel.nome);
    }

    /* ---------- Nomes dos campos ---------- */

    static campoDe(tipo, variavel) {
        return `${tipo.id}_${variavel.id}`;
    }

    static rotuloDe(variavel) {
        return `${variavel.nome} ${variavel.simbolo}` + (variavel.unidade ? ` (${variavel.unidade})` : '');
    }

    /** A incógnita é guardada como "tipo:variável", para mudar sempre que o tipo muda. */
    static incognitaPadrao(tipo) {
        return `${tipo.id}:${Object.keys(tipo.isolar)[0]}`;
    }

    tipoAtual(valores) {
        return this.tipos.find((tipo) => tipo.id === valores.tipo) || this.tipos[0];
    }

    incognitaAtual(valores, tipo = this.tipoAtual(valores)) {
        const [idTipo, idVariavel] = String(valores.incognita || '').split(':');
        const id = idTipo === tipo.id && idVariavel in tipo.isolar ? idVariavel : Object.keys(tipo.isolar)[0];
        return tipo.variaveis.find((variavel) => variavel.id === id);
    }

    /* ---------- Formulário ---------- */

    opcoes(valores) {
        const tipo = this.tipoAtual(valores);
        return {
            incognita: tipo.variaveis
                .filter((variavel) => variavel.id in tipo.isolar)
                .map((variavel) => [`${tipo.id}:${variavel.id}`, `${variavel.nome} (${variavel.simbolo})`]),
        };
    }

    rotulos(valores) {
        const tipo = this.tipoAtual(valores);
        const incognita = this.incognitaAtual(valores, tipo);
        const rotulos = {
            tipo: this.tipos.length > 1 ? 'Fórmula' : null,
            incognita: 'O que você quer calcular?',
        };
        for (const outro of this.tipos) {
            for (const variavel of outro.variaveis) {
                const visivel = outro === tipo && variavel !== incognita;
                rotulos[CalculadoraDeFormulas.campoDe(outro, variavel)] = visivel ? CalculadoraDeFormulas.rotuloDe(variavel) : null;
            }
        }
        return rotulos;
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            valores.incognita = CalculadoraDeFormulas.incognitaPadrao(this.tipoAtual(valores));
        }
        return valores;
    }

    /* ---------- Fórmulas ---------- */

    /** Troca cada {id} da expressão: pelo símbolo (fórmula isolada) ou pelo valor (conta). */
    static montar(expressao, tipo, trocar) {
        return expressao.replace(/\{(\w+)\}/g, (_, id) => {
            const variavel = tipo.variaveis.find((item) => item.id === id);
            if (!variavel) throw new Error(`Variável desconhecida na fórmula: ${id}`);
            return trocar(variavel);
        });
    }

    /** "v = Δs ÷ Δt" de cada incógnita. */
    static isolada(tipo, variavel) {
        return `${variavel.simbolo} = ${CalculadoraDeFormulas.montar(tipo.isolar[variavel.id][0], tipo, (item) => item.simbolo)}`;
    }

    formulas(valores) {
        const tipo = this.tipoAtual(valores);
        const isoladas = Object.keys(tipo.isolar)
            .map((id) => CalculadoraDeFormulas.isolada(tipo, tipo.variaveis.find((variavel) => variavel.id === id)))
            .filter((texto) => texto !== tipo.formula);
        return [tipo.formula, ...isoladas, ...(tipo.notas || [])];
    }

    /* ---------- Leitura dos números ---------- */

    /**
     * Aceita também potências de 10: "1,6 × 10^-19", "2x10^-6", "9·10⁹", "10^5" e "2e-6".
     */
    static ler(texto, rotulo) {
        let s = String(texto ?? '').trim()
            .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (expoente) => '^' + [...expoente].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) >= 0 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) : c === '⁻' ? '-' : '+').join(''));
        const potencia = s.match(/^(.*?)\s*[×xX*·]?\s*10\s*\^\s*\(?\s*([-−+]?\d+)\s*\)?$/);
        if (potencia) {
            const mantissa = potencia[1].trim() || '1';
            return Leitor.numero(mantissa, rotulo) * 10 ** Number(potencia[2].replace('−', '-'));
        }
        return Leitor.numero(s, rotulo);
    }

    /* ---------- Cálculo ---------- */

    /** Número para mostrar: notação científica a partir de 1 milhão ou abaixo de 0,001 (comum em Física). */
    static numero(n) {
        const modulo = Math.abs(n);
        return modulo !== 0 && (modulo >= 1e6 || modulo < 1e-3) ? Formatador.cientifica(n) : Formatador.numero(n);
    }

    /** Número para a conta: notação científica quando precisa e negativo entre parênteses. */
    static valor(n) {
        const texto = CalculadoraDeFormulas.numero(n);
        return n < 0 || texto.includes('×') ? `(${texto})` : texto;
    }

    static unidade(variavel) {
        return variavel.unidade ? ` ${variavel.unidade}` : '';
    }

    calcular(valores) {
        const f = CalculadoraDeFormulas.numero;
        const tipo = this.tipoAtual(valores);
        const incognita = this.incognitaAtual(valores, tipo);
        const x = {};
        const dados = [];

        for (const variavel of tipo.variaveis) {
            if (variavel === incognita) continue;
            const rotulo = `${variavel.nome} (${variavel.simbolo})`;
            const numero = CalculadoraDeFormulas.ler(valores[CalculadoraDeFormulas.campoDe(tipo, variavel)], rotulo);
            if (variavel.positivo && numero <= 0) {
                throw new ErroEntrada(`“${rotulo}” precisa ser maior que zero.`);
            }
            x[variavel.id] = numero;
            dados.push(`${variavel.simbolo} = ${f(numero)}${CalculadoraDeFormulas.unidade(variavel)}`);
        }
        if (tipo.validar) tipo.validar(x, incognita.id);

        const [expressao, conta] = tipo.isolar[incognita.id];
        const valor = conta(x);
        if (!Number.isFinite(valor)) {
            throw new ErroEntrada('Com esses valores a conta não tem resultado (divisão por zero ou raiz de número negativo). Confira os dados.');
        }
        if (incognita.positivo && valor <= 0) {
            throw new ErroEntrada(`Com esses valores, ${incognita.nome.toLowerCase()} (${incognita.simbolo}) daria ${f(valor)}, mas precisa ser maior que zero. Confira os dados.`);
        }

        const unidade = CalculadoraDeFormulas.unidade(incognita);
        const emNotacao = f(valor).includes('×');
        const sinal = emNotacao ? (Math.abs(Number(f(valor).replace(/<[^>]+>/g, '').split(' × ')[0].replace(',', '.').replace('−', '-')) * 10 ** Math.floor(Math.log10(Math.abs(valor))) - valor) > 1e-9 * Math.abs(valor) ? '≅' : '=') : Formatador.ehExato(valor) ? '=' : '≅';
        const resultado = new Resultado();
        resultado.passo(`Dados: ${dados.join('; ')}`);
        resultado.passo(`Fórmula: ${tipo.formula}`);
        const isolada = CalculadoraDeFormulas.isolada(tipo, incognita);
        if (isolada !== tipo.formula) {
            resultado.passo(`Isolando ${incognita.simbolo}: ${isolada}`);
        }
        const substituida = CalculadoraDeFormulas.montar(expressao, tipo, (variavel) => CalculadoraDeFormulas.valor(x[variavel.id]));
        resultado.passo(`Substituindo os valores: ${incognita.simbolo} = ${substituida} ${sinal} <b>${f(valor)}</b>${unidade}`);

        if (tipo.extras) {
            tipo.extras({ x: { ...x, [incognita.id]: valor }, incognita: incognita.id, resultado, f });
        }
        return resultado.definirResposta(`${incognita.simbolo} ${sinal} <mark>${f(valor)}</mark>${unidade}`);
    }

    /* ---------- Ajudas para as fórmulas ---------- */

    /** Fábrica de variável, para escrever os tipos com menos código. */
    static variavel(id, simbolo, nome, unidade = '', padrao = '', extras = {}) {
        return { id, simbolo, nome, unidade, padrao, ...extras };
    }

    /** Mesma coisa, para grandezas que precisam ser maiores que zero (massa, tempo...). */
    static positiva(id, simbolo, nome, unidade = '', padrao = '') {
        return CalculadoraDeFormulas.variavel(id, simbolo, nome, unidade, padrao, { positivo: true });
    }

    static rad(graus) {
        return (graus * Math.PI) / 180;
    }

    static graus(radianos) {
        return (radianos * 180) / Math.PI;
    }
}
