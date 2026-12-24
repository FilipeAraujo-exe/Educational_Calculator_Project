/**
 * Câmera ao vivo do celular ou do notebook.
 * Ao ligar, o navegador pede permissão para usar a câmera.
 * A imagem fica só no aparelho: nada é enviado.
 */
class Camera {
    /** Retângulo da moldura do scanner, em frações da imagem (igual ao CSS .moldura). */
    static MOLDURA = { x: 0.06, y: 0.32, w: 0.88, h: 0.36 };

    /**
     * @param video elemento <video> onde a imagem aparece.
     */
    constructor(video) {
        this.video = video;
        this.fluxo = null;
        this.frente = false; // começa pela câmera de trás (a melhor para fotografar a folha)
    }

    /** O navegador consegue usar a câmera? */
    static disponivel() {
        return Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }

    /** Liga a câmera. Aqui o navegador mostra o pedido de permissão. */
    async ligar() {
        if (!Camera.disponivel()) {
            throw new ErroEntrada('Este navegador não deixa o site usar a câmera. Use “Escolher arquivo” e tire a foto pelo aplicativo da câmera.');
        }
        this.desligar();
        try {
            this.fluxo = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    facingMode: this.frente ? 'user' : { ideal: 'environment' },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                },
            });
        } catch (erro) {
            throw new ErroEntrada(Camera.mensagemDeErro(erro));
        }
        this.video.srcObject = this.fluxo;
        try {
            await this.video.play();
        } catch (erro) {
            // Ao trocar de câmera, o vídeo anterior é interrompido: isso é normal.
            if (erro.name !== 'AbortError') throw new ErroEntrada(Camera.mensagemDeErro(erro));
        }
    }

    /** A câmera já está mostrando imagem? */
    get pronta() {
        return Boolean(this.fluxo) && this.video.videoWidth > 0;
    }

    /** Troca entre a câmera da frente e a de trás (no notebook, só existe uma). */
    async trocar() {
        this.frente = !this.frente;
        await this.ligar();
    }

    /** Copia a imagem atual da câmera para um canvas, pronto para a leitura. */
    fotografar() {
        if (!this.pronta) {
            throw new ErroEntrada('A câmera ainda está ligando. Espere a imagem aparecer e toque em Fotografar de novo.');
        }
        const canvas = document.createElement('canvas');
        canvas.width = this.video.videoWidth;
        canvas.height = this.video.videoHeight;
        canvas.getContext('2d').drawImage(this.video, 0, 0);
        return canvas;
    }

    desligar() {
        if (this.fluxo) {
            this.fluxo.getTracks().forEach((faixa) => faixa.stop());
            this.fluxo = null;
        }
        this.video.pause();
        this.video.srcObject = null;
    }

    /** Explica, em português, por que a câmera não abriu. */
    static mensagemDeErro(erro) {
        switch (erro && erro.name) {
            case 'NotAllowedError':
            case 'SecurityError':
                return 'O acesso à câmera foi negado. Para liberar, toque no cadeado ao lado do endereço do site, permita a câmera e tente de novo.';
            case 'NotFoundError':
            case 'OverconstrainedError':
                return 'Nenhuma câmera foi encontrada neste aparelho. Use “Escolher arquivo”.';
            case 'NotReadableError':
                return 'A câmera está sendo usada por outro programa. Feche o outro programa e tente de novo.';
            default:
                return 'Não foi possível abrir a câmera. Use “Escolher arquivo”.';
        }
    }
}
