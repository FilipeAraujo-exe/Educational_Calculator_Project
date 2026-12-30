/**
 * Controla a página "Resolver por foto ou arquivo":
 * recebe a foto/arquivo, mostra o texto lido (que o aluno pode corrigir),
 * descobre a calculadora certa e mostra a resposta com o passo a passo.
 */
class PaginaFoto {
    constructor(catalogo, armazenamento) {
        this.catalogo = catalogo;
        this.armazenamento = armazenamento;
        this.leitor = new LeitorDeArquivo((texto, porcentagem) => this.mostrarProgresso(texto, porcentagem));
        this.achado = null;

        const $ = (id) => document.getElementById(id);
        this.el = {
            abrirCamera: $('abrir-camera'),
            painelCamera: $('camera'),
            visor: $('visor'),
            painelRecorte: $('recorte'),
            lerRecorte: $('ler-recorte'),
            lerTudo: $('ler-tudo'),
            cancelarRecorte: $('cancelar-recorte'),
            video: $('camera-video'),
            fotografar: $('fotografar'),
            trocarCamera: $('trocar-camera'),
            fecharCamera: $('fechar-camera'),
            camera: $('entrada-camera'),
            arquivo: $('entrada-arquivo'),
            previa: $('previa'),
            progresso: $('progresso'),
            barra: $('progresso-barra'),
            textoProgresso: $('progresso-texto'),
            texto: $('texto-lido'),
            resolver: $('resolver'),
            saida: $('saida'),
            entendido: $('entendido'),
            abrir: $('abrir-calculadora'),
        };
        this.exibicao = new PainelResultado(
            { resposta: $('resposta'), figura: $('figura'), grafico: $('grafico'), modos: $('modos'), passos: $('passos') },
            armazenamento.carregar().modoPasso
        );
        this.cameraAoVivo = new Camera(this.el.video);
        this.recorte = new Recorte($('recorte-area'));
        // Conta escaneada: cada caractere em cima da imagem, e o aluno pode trocar.
        this.visor = new VisorDeCaracteres(this.el.previa, (texto) => {
            this.el.texto.value = texto;
            this.resolver();
        });
    }

    iniciar() {
        this.el.abrirCamera.addEventListener('click', () => this.abrirCamera());
        this.el.fotografar.addEventListener('click', () => this.fotografar());
        this.el.trocarCamera.addEventListener('click', () => this.trocarCamera());
        this.el.fecharCamera.addEventListener('click', () => this.fecharCamera());
        this.el.lerRecorte.addEventListener('click', () => this.lerRecorte());
        this.el.lerTudo.addEventListener('click', () => this.lerRecorte(true));
        this.el.cancelarRecorte.addEventListener('click', () => this.fecharRecorte());
        // O visor da câmera fica com o formato da imagem, para a moldura bater com a foto.
        this.el.video.addEventListener('loadedmetadata', () => {
            const proporcao = this.el.video.videoWidth / this.el.video.videoHeight;
            this.el.visor.style.setProperty('--proporcao', proporcao);
            this.el.visor.style.aspectRatio = `${this.el.video.videoWidth} / ${this.el.video.videoHeight}`;
        });
        // Desliga a câmera se o aluno sair da página.
        window.addEventListener('pagehide', () => this.cameraAoVivo.desligar());
        this.el.camera.addEventListener('change', () => this.aoEscolherArquivo(this.el.camera));
        this.el.arquivo.addEventListener('change', () => this.aoEscolherArquivo(this.el.arquivo));
        this.el.resolver.addEventListener('click', () => this.resolver());
        // Editou o texto à mão: a troca por caractere deixa de valer (não apaga o que foi digitado).
        this.el.texto.addEventListener('input', () => this.visor.desligar());
        this.el.texto.addEventListener('keydown', (evento) => {
            if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) this.resolver();
        });
        this.el.abrir.addEventListener('click', () => this.abrirNaCalculadora());
    }

    /* ---------- Câmera ao vivo ---------- */

    /** Liga a câmera: o navegador pede permissão ao aluno. */
    async abrirCamera() {
        this.fecharCamera();
        this.fecharRecorte();
        if (!Camera.disponivel()) {
            // Navegador sem câmera ao vivo: usa o aplicativo da câmera do celular.
            this.el.camera.click();
            return;
        }
        this.mostrarProgresso('Pedindo permissão para usar a câmera…', 0);
        this.el.painelCamera.hidden = false;
        this.el.abrirCamera.disabled = true;
        try {
            await this.cameraAoVivo.ligar();
            this.el.progresso.hidden = true;
            this.el.painelCamera.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (erro) {
            this.fecharCamera();
            this.mostrarProgresso(PainelResultado.mensagemDe(erro, 'Não foi possível abrir a câmera. Use “Escolher arquivo”.'), 0, true);
        } finally {
            this.el.abrirCamera.disabled = false;
        }
    }

    async trocarCamera() {
        try {
            await this.cameraAoVivo.trocar();
        } catch (erro) {
            this.fecharCamera();
            this.mostrarProgresso(PainelResultado.mensagemDe(erro, 'Não foi possível trocar de câmera.'), 0, true);
        }
    }

    fecharCamera() {
        this.cameraAoVivo.desligar();
        this.el.painelCamera.hidden = true;
    }

    /** Tira a foto, desliga a câmera e lê a imagem. */
    async fotografar() {
        let canvas;
        try {
            canvas = this.cameraAoVivo.fotografar();
        } catch (erro) {
            this.mostrarProgresso(PainelResultado.mensagemDe(erro, 'Não foi possível tirar a foto.'), 0, true);
            return;
        }
        this.fecharCamera();
        // Abre o recorte já no retângulo da moldura; o aluno ainda pode ajustar.
        this.abrirRecorte(canvas, Camera.MOLDURA);
    }

    /* ---------- Recorte (scanner) ---------- */

    abrirRecorte(canvas, caixa) {
        this.el.previa.hidden = true;
        this.el.progresso.hidden = true;
        this.el.painelRecorte.hidden = false;
        this.recorte.abrir(canvas, caixa);
        this.el.painelRecorte.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    fecharRecorte() {
        this.el.painelRecorte.hidden = true;
    }

    /** Lê só a parte escolhida (ou a foto inteira). */
    async lerRecorte(inteira = false) {
        if (inteira) this.recorte.caixa = { x: 0, y: 0, w: 1, h: 1 };
        const parte = this.recorte.recortar();
        this.fecharRecorte();

        this.el.previa.innerHTML = '';
        const imagem = document.createElement('img');
        imagem.alt = 'Parte da foto que foi lida';
        imagem.src = parte.toDataURL('image/jpeg', 0.85);
        this.el.previa.appendChild(imagem);
        this.el.previa.hidden = false;

        await this.processar(() => this.leitor.lerImagem(parte), true);
    }

    /* ---------- Leitura ---------- */

    async aoEscolherArquivo(entrada) {
        const arquivo = entrada.files[0];
        entrada.value = ''; // permite escolher o mesmo arquivo de novo
        if (!arquivo) return;

        this.fecharCamera();
        this.fecharRecorte();
        // Foto: abre o recorte, para o aluno deixar só a conta. PDF e texto: lê direto.
        if (arquivo.type.startsWith('image/')) {
            try {
                this.abrirRecorte(await LeitorDeArquivo.abrirImagem(arquivo));
            } catch (erro) {
                this.mostrarProgresso(PainelResultado.mensagemDe(erro, 'Não consegui abrir essa foto. Tente tirar outra.'), 0, true);
            }
            return;
        }
        this.mostrarPrevia(arquivo);
        await this.processar(() => this.leitor.ler(arquivo));
    }

    /** Roda a leitura (de arquivo ou da câmera), mostra o texto e resolve. */
    async processar(lerTexto, comVisor = false) {
        this.el.saida.hidden = true;
        this.el.resolver.disabled = true;

        try {
            const texto = await lerTexto();
            this.el.texto.value = texto.trim();
            if (comVisor && this.leitor.ultimaTranscricao) this.visor.mostrar(this.leitor.ultimaTranscricao);
            this.mostrarProgresso('Pronto! Confira o texto lido abaixo.', 100);
            this.resolver();
        } catch (erro) {
            this.mostrarProgresso(PainelResultado.mensagemDe(erro, 'Não foi possível ler esse arquivo. Tente uma foto mais nítida.'), 0, true);
        } finally {
            this.el.resolver.disabled = false;
        }
    }

    mostrarPrevia(arquivo) {
        if (arquivo.type.startsWith('image/')) {
            const url = URL.createObjectURL(arquivo);
            this.el.previa.innerHTML = `<img src="${url}" alt="Foto da questão">`;
            this.el.previa.querySelector('img').onload = () => URL.revokeObjectURL(url);
        } else {
            this.el.previa.innerHTML = `<p class="arquivo-escolhido">Arquivo: <b>${Formatador.escapar(arquivo.name)}</b></p>`;
        }
        this.el.previa.hidden = false;
    }

    mostrarProgresso(texto, porcentagem, erro = false) {
        this.el.progresso.hidden = false;
        this.el.progresso.classList.toggle('erro', erro);
        this.el.textoProgresso.textContent = texto;
        this.el.barra.style.width = `${Math.max(0, Math.min(100, porcentagem))}%`;
    }

    /* ---------- Resolução ---------- */

    resolver() {
        const texto = this.el.texto.value;
        this.el.saida.hidden = false;
        this.achado = Interpretador.interpretar(texto, this.catalogo);

        if (!this.achado) {
            this.el.entendido.innerHTML = texto.trim()
                ? 'Não encontrei uma conta que eu saiba resolver nesse texto.'
                : 'Tire uma foto, escolha um arquivo ou digite a questão.';
            this.exibicao.mostrarErro(
                'Confira o texto lido e corrija o que estiver errado. Eu entendo, por exemplo: ' +
                '<b>x² − 5x + 6 = 0</b>, <b>2x + 3 = 11</b>, <b>3/4 + 5/6</b>, <b>20% de 150</b>, ' +
                '<b>MMC de 12 e 18</b>, <b>raiz quadrada de 144</b>, <b>log de 32 na base 2</b>, <b>x + y = 10 e x − y = 2</b>, contas como <b>{2 + [3 × (4 − 1)²]} ÷ 11</b> ' +
                'e enunciados de média, PA e PG, juros, Pitágoras, polígonos e probabilidade com dado. ' +
                'Em Física e Química, questões diretas com os números e as unidades, como <b>um carro a 72 km/h freia até parar em 5 s; qual a aceleração?</b> ' +
                'ou <b>qual a concentração em mol/L de 2 mol de soluto em 500 mL de solução?</b>, além de massa molar, mols, Nox e balanceamento.'
            );
            this.el.abrir.hidden = true;
            return;
        }

        const conteudo = this.catalogo.buscar(this.achado.id);
        this.el.entendido.innerHTML =
            `Entendi a questão como <b>${Formatador.escapar(this.achado.tipo)}</b>: <span class="lido">${Formatador.escapar(this.achado.lido)}</span>`;
        this.el.abrir.hidden = false;
        this.el.abrir.textContent = `Abrir em “${conteudo.nome}”`;

        // Completa com os valores padrão os campos que a questão não trouxe.
        const valores = {};
        for (const campo of conteudo.campos) {
            valores[campo.id] = this.achado.valores[campo.id] ?? campo.padrao;
        }
        this.achado.valores = valores;

        try {
            this.exibicao.mostrar(InterpretadorCiencias.completar(conteudo.calcular(valores), this.achado));
        } catch (erro) {
            this.exibicao.mostrarErro(Formatador.escapar(PainelResultado.mensagemDe(erro, 'Não foi possível calcular. Confira o texto lido.')));
        }
    }

    /* ---------- Abrir na calculadora ---------- */

    /** Guarda os valores lidos e abre a calculadora completa com eles. */
    abrirNaCalculadora() {
        if (!this.achado) return;
        const dados = this.armazenamento.carregar();
        dados.conteudoId = this.achado.id;
        dados.valores = dados.valores || {};
        dados.valores[this.achado.id] = { ...(dados.valores[this.achado.id] || {}), ...this.achado.valores };
        dados.modoPasso = this.exibicao.modo;
        this.armazenamento.salvar(dados);
        location.href = `${Conteudo.PASTA}/${this.achado.id}${location.protocol === 'file:' ? '.html' : ''}`;
    }
}
