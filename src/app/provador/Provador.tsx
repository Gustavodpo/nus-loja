"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import type * as THREE_NS from "three";
import { Logo } from "@/components/icons";
import s from "./provador.module.css";
import { TRIANGULOS, VERTICES } from "./rostoCanonico";
import { MEDIDAS } from "@/data/medidas";

/**
 * Provador virtual: câmera frontal + MediaPipe Face Landmarker (pontos e pose
 * da cabeça, tudo no aparelho) + three.js desenhando o óculos 3D por cima.
 *
 * O Face Landmarker devolve a matriz da cabeça no espaço do "rosto canônico"
 * (centímetros, y para cima, z para a câmera), pensada para uma câmera de 63°
 * de campo vertical. O GLB está em metros, centrado em x, com a frente em
 * z ≈ +5,6 cm. Escala 100 deixa o óculos em tamanho real nesse espaço.
 */

const MODELOS = [
  { id: "solis-oval-caramelo", colecao: "Solis", nome: "Oval Caramelo", arq: "solis-2" },
  { id: "solis-oval-preto", colecao: "Solis", nome: "Oval Preto", arq: "solis-3" },
  { id: "solis-gatinho", colecao: "Solis", nome: "Gatinho", arq: "solis-1" },
  { id: "solis-borboleta", colecao: "Solis", nome: "Borboleta", arq: "solis-4" },
  { id: "aurora-hexagonal-preto", colecao: "Aurora", nome: "Hexagonal Preto", arq: "aurora-3" },
  { id: "aurora-hexagonal-nude", colecao: "Aurora", nome: "Hexagonal Nude", arq: "aurora-2" },
  { id: "aurora-hexagonal-azul", colecao: "Aurora", nome: "Hexagonal Azul", arq: "aurora-1" },
  { id: "aurora-quadrado", colecao: "Aurora", nome: "Quadrado", arq: "aurora-4" },
  { id: "aurora-retangular", colecao: "Aurora", nome: "Retangular", arq: "aurora-5" },
  { id: "vanguard-preto", colecao: "Vanguard", nome: "Preto", arq: "vanguard-2" },
  { id: "vanguard-branco", colecao: "Vanguard", nome: "Branco", arq: "vanguard-1" },
] as const;
const COLECOES = ["Solis", "Aurora", "Vanguard"] as const;

type Ajuste = { tamanho: number; altura: number; profundidade: number; haste: number };
const AJUSTE_PADRAO: Ajuste = { tamanho: 1, altura: 0, profundidade: 0, haste: 8 };
// Cada modelo é centrado pela lente: o centro da lente fica na altura dos olhos
// e a frente da lente a 5,7 cm do centro do rosto canônico (cm).
const BASE_Y = 2.5;
const BASE_Z = 5.7;
// Lente alta (máscara esportiva) não pode subir acima da sobrancelha: o alto
// da lente fica no máximo aqui, e o óculos desce o que passar.
const TOPO_LENTE = 4.5;
// Onde a haste apoia na orelha (rosto canônico, cm): a haste abre da
// dobradiça até esse ponto, como num óculos de verdade apoiado na cabeça.
const ORELHA_X = 7.7;
const ORELHA_Z = -3.5;
// Medida do rosto pela íris: o diâmetro da íris é quase igual em todo adulto
// (11,7 mm), então serve de régua para a distância entre as pupilas. O rosto
// canônico do MediaPipe tem 63 mm entre pupilas.
const IRIS_MM = 11.7;
const DP_CANONICA = 63;
/**
 * Cor do filtro da lente (linear) a partir da transmissão medida na foto.
 * Calibrado em 01/12 com o teste real do Gusta (Solis Gatinho no rosto): no
 * rosto a lente escurece mais que sobre o fundo branco (a luz que ilumina o
 * olho também passa pela lente) e o tom fica bem mais neutro que na foto.
 * Lá, a lente marrom deixou o rosto com ~1/3 do brilho, quase sem puxar a cor.
 */
function corDoFiltro([r, g, b]: [number, number, number]): [number, number, number] {
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const alvo = lum ** 1.25;
  const tom = (c: number) => alvo * (c / lum) ** 0.35;
  return [tom(r), tom(g), tom(b)];
}
// Transmissão de cada lente (linear, R G B), medida na foto oficial do produto
// sobre fundo branco (public/produtos/v4). Por arquivo GLB.
const LENTE_FOTO: Record<string, [number, number, number]> = {
  "solis-2": [0.184, 0.125, 0.056], // oval caramelo, lente marrom
  "solis-3": [0.107, 0.105, 0.105], // oval preto, fumê
  "solis-1": [0.191, 0.12, 0.054], // gatinho, marrom
  "solis-4": [0.212, 0.178, 0.15], // borboleta, fumê clara
  "aurora-3": [0.082, 0.082, 0.08], // hexagonal preto
  "aurora-2": [0.109, 0.068, 0.017], // hexagonal nude, marrom
  "aurora-1": [0.117, 0.117, 0.13], // hexagonal azul
  "aurora-4": [0.105, 0.1, 0.102], // quadrado
  "aurora-5": [0.047, 0.047, 0.05], // retangular
  "vanguard-2": [0.089, 0.102, 0.114], // vanguard preto
};
const CHAVE = "nus-provador-ajuste-v3";
const T_RAD = Math.PI / 180;
// Teste interno: ?giro=40 gira a cabeça detectada (graus) para conferir hastes.
const GIRO_TESTE = typeof location === "undefined" ? 0 : Number(new URLSearchParams(location.search).get("giro") || 0) * T_RAD;

// Lateral do rosto canônico na altura da haste (x, z em cm, já com o recuo do
// oclusor), para saber o quanto o rosto invisível pode ser largo sem engolir
// a haste.
const LATERAL: [number, number][] = (() => {
  const l: [number, number][] = [];
  for (let i = 0; i < VERTICES.length; i += 3) {
    const x = Math.abs(VERTICES[i]), y = VERTICES[i + 1], z = VERTICES[i + 2] - 0.6;
    if (x > 5 && y > 1.5 && y < 5) l.push([x, z]);
  }
  return l;
})();
const CALIBRAR = typeof location !== "undefined" && new URLSearchParams(location.search).has("ajustar");
type Fase = "inicio" | "carregando" | "ativo" | "erro";

export function Provador() {
  const [fase, setFase] = useState<Fase>("inicio");
  const [erro, setErro] = useState("");
  const [modelo, setModelo] = useState<string>(MODELOS[0].id);
  const [semRosto, setSemRosto] = useState(true);
  const [painel, setPainel] = useState(false);
  const [ajuste, setAjuste] = useState<Ajuste>(AJUSTE_PADRAO);
  const [dp, setDp] = useState(0);
  const colecaoAtual = MODELOS.find((m) => m.id === modelo)!.colecao;

  const palco = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const motor = useRef<Motor | null>(null);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      // Cliente: só a altura fica salva (tamanho é sempre o real).
      // Calibração interna: /provador?ajustar=1 libera todos os ajustes.
      if (salvo) {
        const a = JSON.parse(salvo) as Partial<Ajuste>;
        setAjuste(CALIBRAR ? { ...AJUSTE_PADRAO, ...a } : { ...AJUSTE_PADRAO, altura: a.altura ?? 0 });
      }
    } catch {}
    // /provador?modelo=aurora-quadrado abre direto no modelo da página do produto
    const pedido = new URLSearchParams(location.search).get("modelo");
    if (MODELOS.some((m) => m.id === pedido)) setModelo(pedido as (typeof MODELOS)[number]["id"]);
    return () => motor.current?.parar();
  }, []);

  useEffect(() => {
    motor.current?.ajustar(ajuste);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(ajuste));
    } catch {}
  }, [ajuste]);

  useEffect(() => {
    const m = MODELOS.find((x) => x.id === modelo);
    if (m) motor.current?.trocarModelo(m.arq);
  }, [modelo]);

  const iniciar = useCallback(async () => {
    if (!video.current || !tela.current || !palco.current) return;
    setFase("carregando");
    try {
      const m = await Motor.criar({
        video: video.current,
        tela: tela.current,
        palco: palco.current,
        aoMudarRosto: setSemRosto,
        aoMedirRosto: setDp,
      });
      motor.current = m;
      m.ajustar(ajuste);
      await m.trocarModelo(MODELOS.find((x) => x.id === modelo)!.arq);
      m.rodar();
      setFase("ativo");
    } catch (e) {
      motor.current?.parar();
      motor.current = null;
      setErro(mensagemDeErro(e));
      setFase("erro");
    }
  }, [ajuste, modelo]);

  return (
    <main className={s.raiz}>
      <div ref={palco} className={s.palco} data-ativo={fase === "ativo" || undefined}>
        <video ref={video} className={s.video} playsInline muted autoPlay />
        <canvas ref={tela} className={s.tela} />
      </div>

      <header className={s.topo}>
        <Logo style={{ height: 26, color: "var(--sun)" }} />
        <span className={s.selo}>Provador virtual</span>
      </header>

      {fase !== "ativo" && (
        <section className={s.intro}>
          <h1 className={s.titulo}>Experimente os óculos NUS no seu rosto</h1>
          <p className={s.texto}>
            Abrimos a câmera da frente, encontramos o seu rosto e colocamos o óculos 3D por cima. Nada é
            gravado nem enviado: tudo acontece aqui no seu celular.
          </p>
          {fase === "erro" && <p className={s.erro}>{erro}</p>}
          <button className={s.botao} onClick={iniciar} disabled={fase === "carregando"}>
            {fase === "carregando" ? "Preparando…" : fase === "erro" ? "Tentar de novo" : "Abrir câmera"}
          </button>
          <p className={s.dica}>Funciona melhor com boa luz, de frente pra câmera, a um braço de distância.</p>
          <p className={s.dica}>O óculos 3D é uma representação ilustrativa do produto, no tamanho real. O óculos de verdade pode ter pequenas diferenças de cor e acabamento.</p>
        </section>
      )}

      {fase === "ativo" && semRosto && <p className={s.aviso}>Centralize o rosto na tela</p>}

      {fase === "ativo" && (
        <footer className={s.base}>
          {CALIBRAR && painel && (
            <div className={s.painel}>
              <Controle rotulo="Tamanho" min={0.8} max={1.2} passo={0.01} valor={ajuste.tamanho}
                mostrar={(v) => `${Math.round(v * 100)}%`}
                mudar={(v) => setAjuste((a) => ({ ...a, tamanho: v }))} />
              <Controle rotulo="Altura" min={-2} max={2} passo={0.05} valor={ajuste.altura}
                mostrar={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} cm`}
                mudar={(v) => setAjuste((a) => ({ ...a, altura: v }))} />
              <Controle rotulo="Profundidade" min={-2} max={2} passo={0.05} valor={ajuste.profundidade}
                mostrar={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} cm`}
                mudar={(v) => setAjuste((a) => ({ ...a, profundidade: v }))} />
              <Controle rotulo="Haste" min={-4} max={16} passo={0.5} valor={ajuste.haste}
                mostrar={(v) => `${v.toFixed(0)}°`}
                mudar={(v) => setAjuste((a) => ({ ...a, haste: v }))} />
              <button className={s.link} onClick={() => setAjuste(AJUSTE_PADRAO)}>Voltar ao padrão</button>
            </div>
          )}
          <MedidaAtual arq={MODELOS.find((m) => m.id === modelo)!.arq} dp={dp} />
          <div className={s.linha}>
            <div className={s.abas}>
              {COLECOES.map((c) => (
                <button key={c} className={s.aba} data-on={c === colecaoAtual || undefined}
                  onClick={() => setModelo(MODELOS.find((m) => m.colecao === c)!.id)}>
                  {c}
                </button>
              ))}
            </div>
            {CALIBRAR ? (
              <button className={s.chip} data-on={painel || undefined} onClick={() => setPainel((p) => !p)}>
                Ajustar
              </button>
            ) : (
              <div className={s.altura} role="group" aria-label="Altura do óculos no nariz">
                <button aria-label="Subir o óculos" onClick={() => setAjuste((a) => ({ ...a, altura: Math.min(1.5, +(a.altura + 0.15).toFixed(2)) }))}>▲</button>
                <button aria-label="Descer o óculos" onClick={() => setAjuste((a) => ({ ...a, altura: Math.max(-1.5, +(a.altura - 0.15).toFixed(2)) }))}>▼</button>
              </div>
            )}
          </div>
          <div className={s.chips}>
            {MODELOS.filter((m) => m.colecao === colecaoAtual).map((m) => (
              <button key={m.id} className={s.chip} data-chip={m.id} data-on={m.id === modelo || undefined} onClick={() => setModelo(m.id)}>
                {m.nome}
              </button>
            ))}
          </div>
        </footer>
      )}
    </main>
  );
}

/** Mostra a medida real usada (a mesma gravada na haste do óculos). */
function MedidaAtual({ arq, dp }: { arq: string; dp: number }) {
  const m = MEDIDAS[arq];
  if (!m) return null;
  return (
    <p className={s.medida}>
      Tamanho real {m.tamanho} · frente {m.largura} mm · lente {m.alturaLente} mm
      {dp > 0 && <><br />Seu rosto: {dp} mm entre as pupilas (medido pela câmera)</>}
      <br /><span className={s.aviso3d}>Representação ilustrativa: o óculos real pode ter pequenas diferenças de cor e acabamento.</span>
    </p>
  );
}

function Controle(p: {
  rotulo: string; min: number; max: number; passo: number; valor: number;
  mostrar: (v: number) => string; mudar: (v: number) => void;
}) {
  return (
    <label className={s.controle}>
      <span>{p.rotulo}</span>
      <input type="range" min={p.min} max={p.max} step={p.passo} value={p.valor}
        onChange={(e) => p.mudar(Number(e.target.value))} />
      <output>{p.mostrar(p.valor)}</output>
    </label>
  );
}

function mensagemDeErro(e: unknown): string {
  const nome = (e as { name?: string })?.name;
  if (nome === "NotAllowedError")
    return "A câmera foi bloqueada. Libere o acesso à câmera para este site nos ajustes do navegador e tente de novo.";
  if (nome === "NotFoundError") return "Não encontramos uma câmera neste aparelho.";
  if (nome === "NotReadableError") return "A câmera está em uso por outro app. Feche-o e tente de novo.";
  if (!navigator.mediaDevices?.getUserMedia) return "Este navegador não libera a câmera. Abra no Safari ou no Chrome.";
  return "Não deu para iniciar o provador. Recarregue a página e tente de novo.";
}

/* ------------------------------------------------------------------ */

type Opcoes = {
  video: HTMLVideoElement;
  tela: HTMLCanvasElement;
  palco: HTMLDivElement;
  aoMudarRosto: (semRosto: boolean) => void;
  aoMedirRosto: (dpMm: number) => void;
};

class Motor {
  private T!: typeof THREE_NS;
  private detector!: FaceLandmarker;
  private stream!: MediaStream;
  private renderer!: THREE_NS.WebGLRenderer;
  private cena!: THREE_NS.Scene;
  private camera!: THREE_NS.PerspectiveCamera;
  private cabeca!: THREE_NS.Group; // segue a matriz do rosto
  private suporte!: THREE_NS.Group; // posição/escala do óculos dentro da cabeça
  private atual: THREE_NS.Object3D | null = null;
  private cache = new Map<string, Promise<THREE_NS.Object3D>>();
  private pedido = "";
  private loop = 0;
  private ultimoTempo = -1;
  private semRosto = true;
  private vivo = true;
  // suavização da pose
  private pos!: THREE_NS.Vector3;
  private rot!: THREE_NS.Quaternion;
  private esc!: THREE_NS.Vector3;
  private temPose = false;
  // luz estimada a partir da câmera
  private pmrem!: THREE_NS.PMREMGenerator;
  private luz!: THREE_NS.DirectionalLight;
  private ambiente!: THREE_NS.HemisphereLight;
  private frontal!: THREE_NS.DirectionalLight;
  private sombra!: THREE_NS.MeshBasicMaterial;
  private contato!: THREE_NS.Mesh;
  private ajusteAtual: Ajuste = AJUSTE_PADRAO;
  private fundo!: THREE_NS.Scene;
  private orto!: THREE_NS.OrthographicCamera;
  private texVideo!: THREE_NS.VideoTexture;
  private oclusorRosto!: THREE_NS.Mesh;
  private nuca!: THREE_NS.Mesh;
  // tamanho do rosto da pessoa em relação ao rosto canônico (1 = 63 mm entre pupilas)
  private escalaRosto = 1;
  private amostrasDp: number[] = [];
  private dpAvisado = 0;
  private amostra!: HTMLCanvasElement;
  private ctxAmostra!: CanvasRenderingContext2D;
  private texAmostra!: THREE_NS.CanvasTexture;
  private envAnterior: THREE_NS.WebGLRenderTarget | null = null;
  private brilho = 0.5;
  private ultimaMedida = 0;

  private constructor(private o: Opcoes) {}

  static async criar(o: Opcoes): Promise<Motor> {
    const m = new Motor(o);
    const [T, vision, stream] = await Promise.all([
      import("three"),
      import("@mediapipe/tasks-vision"),
      navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      }),
    ]);
    m.T = T;
    m.stream = stream;
    o.video.srcObject = stream;
    await o.video.play();
    if (!o.video.videoWidth) await new Promise((r) => o.video.addEventListener("loadedmetadata", r, { once: true }));

    const arquivos = await vision.FilesetResolver.forVisionTasks("/provador/wasm");
    const opcoes = (delegate: "GPU" | "CPU") => ({
      baseOptions: { modelAssetPath: "/provador/face_landmarker.task", delegate },
      runningMode: "VIDEO" as const,
      numFaces: 1,
      outputFacialTransformationMatrixes: true,
    });
    try {
      m.detector = await vision.FaceLandmarker.createFromOptions(arquivos, opcoes("GPU"));
    } catch {
      m.detector = await vision.FaceLandmarker.createFromOptions(arquivos, opcoes("CPU"));
    }

    m.montarCena();
    return m;
  }

  private montarCena() {
    const T = this.T;
    const { video, tela } = this.o;
    this.renderer = new T.WebGLRenderer({ canvas: tela, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.NeutralToneMapping;

    // O vídeo é desenhado dentro do WebGL (e não só por baixo do canvas) para a
    // lente poder MULTIPLICAR o rosto, como um filtro de verdade.
    this.renderer.autoClear = false;
    this.texVideo = new T.VideoTexture(video);
    this.texVideo.colorSpace = T.SRGBColorSpace;
    this.fundo = new T.Scene();
    this.fundo.add(new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({ map: this.texVideo, toneMapped: false, depthTest: false, depthWrite: false }),
    ));
    this.orto = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.cena = new T.Scene();
    this.camera = new T.PerspectiveCamera(63, video.videoWidth / video.videoHeight, 1, 1000);
    this.pmrem = new T.PMREMGenerator(this.renderer);

    this.cabeca = new T.Group();
    this.cabeca.matrixAutoUpdate = false;
    this.cabeca.visible = false;
    this.cena.add(this.cabeca);

    // Luz principal presa à cabeça, de cima e da frente. A força dela segue o
    // brilho medido na câmera.
    this.luz = new T.DirectionalLight(0xffffff, 1);
    this.luz.position.set(0, 30, 45);
    this.cabeca.add(this.luz, this.luz.target);
    this.ambiente = new T.HemisphereLight(0xffffff, 0x444444, 0.3);
    // luz de preenchimento vinda da tela do celular (que ilumina o rosto)
    this.frontal = new T.DirectionalLight(0xffffff, 0.8);
    this.frontal.position.set(0, 30, 0);
    this.frontal.target.position.set(0, 0, -50);
    this.cena.add(this.ambiente, this.frontal, this.frontal.target);

    // Rosto invisível (malha do rosto canônico): só escreve profundidade, para
    // esconder plaquetas e hastes que ficam atrás do rosto. Um pouco recuado
    // para não cortar a lente em rostos mais planos.
    // O nariz fica inteiro: com o rosto virado, ele precisa esconder a
    // plaqueta e o canto da lente do lado de lá.
    const vertices = VERTICES.slice();
    // O oclusor inteiro fica 6 mm recuado (para não furar a ponte do óculos),
    // menos a parte de baixo do nariz, que volta ao tamanho real e ainda ganha
    // 2 mm: com o rosto virado, ela tem que ficar NA FRENTE da lente do lado de lá.
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i], y = vertices[i + 1];
      const nariz = Math.max(0, 1 - Math.abs(x) / 2.2) * T.MathUtils.clamp((1.8 - y) / 1.8, 0, 1);
      vertices[i + 2] += nariz * 0.8;
    }
    const geoRosto = new T.BufferGeometry();
    geoRosto.setAttribute("position", new T.BufferAttribute(vertices, 3));
    geoRosto.setIndex(new T.BufferAttribute(TRIANGULOS, 1));
    geoRosto.computeVertexNormals();
    // Teste interno: ?ver=1 mostra os oclusores em rosa.
    const ver = new URLSearchParams(location.search).has("ver");
    const semOclusor = new URLSearchParams(location.search).has("sem");
    const matOclusor = () => semOclusor
      ? new T.MeshBasicMaterial({ visible: false })
      : ver
      ? new T.MeshNormalMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.5 })
      : new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
    const oclusorRosto = new T.Mesh(geoRosto, matOclusor());
    // Um pouco recuado e mais estreito que o rosto canônico: a haste encosta na
    // lateral da cabeça e não pode ser engolida por ela.
    oclusorRosto.position.z = -0.6;
    oclusorRosto.scale.x = 0.92;
    oclusorRosto.renderOrder = -2;
    this.cabeca.add(oclusorRosto);
    this.oclusorRosto = oclusorRosto;

    // Parte de trás da cabeça (o rosto canônico só tem a frente).
    const nuca = new T.Mesh(new T.SphereGeometry(1, 32, 24), matOclusor());
    nuca.scale.set(6.9, 9.5, 8);
    nuca.position.set(0, 1, -4.5);
    nuca.renderOrder = -2;
    this.cabeca.add(nuca);
    this.nuca = nuca;

    // Sem orelha invisível: a haste aparece inteira, até a ponta atrás da
    // orelha (pedido do Gusta). A do lado de lá some quando o rosto vira.

    // Sombra de contato leve onde as plaquetas encostam no nariz.
    const grad = document.createElement("canvas");
    grad.width = grad.height = 64;
    const g = grad.getContext("2d")!;
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(0,0,0,1)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    this.sombra = new T.MeshBasicMaterial({
      map: new T.CanvasTexture(grad), transparent: true, opacity: 0.3, depthWrite: false, depthTest: false,
    });
    const contato = new T.Mesh(new T.PlaneGeometry(3.4, 2.4), this.sombra);
    contato.position.set(0, 2.0, 5.6);
    contato.renderOrder = -1;
    this.contato = contato;
    this.cabeca.add(contato);

    this.suporte = new T.Group();
    this.cabeca.add(this.suporte);

    // Reflexos e cor da luz tirados do próprio vídeo, atualizados ~1x/s.
    this.amostra = document.createElement("canvas");
    this.amostra.width = 64;
    this.amostra.height = 32;
    this.ctxAmostra = this.amostra.getContext("2d", { willReadFrequently: true })!;
    this.texAmostra = new T.CanvasTexture(this.amostra);
    this.texAmostra.mapping = T.EquirectangularReflectionMapping;
    this.texAmostra.colorSpace = T.SRGBColorSpace;
    this.medirLuz(true);

    this.pos = new T.Vector3();
    this.rot = new T.Quaternion();
    this.esc = new T.Vector3(1, 1, 1);

    this.redimensionar = this.redimensionar.bind(this);
    window.addEventListener("resize", this.redimensionar);
    this.redimensionar();
  }

  /**
   * Mede o brilho e a cor média da câmera e ajusta a luz do óculos para bater
   * com o ambiente: quarto escuro deixa o óculos escuro, luz amarelada o tinge.
   */
  private medirLuz(imediato = false) {
    const T = this.T, c = this.ctxAmostra, v = this.o.video;
    c.filter = "blur(3px)";
    c.drawImage(v, 0, 0, this.amostra.width, this.amostra.height);
    c.filter = "none";
    const px = c.getImageData(0, 0, this.amostra.width, this.amostra.height).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
    const n = (px.length / 4) * 255;
    r /= n; g /= n; b /= n;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b; // 0..1, em sRGB
    this.brilho = imediato ? lum : this.brilho + (lum - this.brilho) * 0.5;
    const L = this.brilho;

    const cor = new T.Color(r, g, b).convertSRGBToLinear();
    const m = Math.max(cor.r, cor.g, cor.b, 1e-3);
    cor.multiplyScalar(1 / m).lerp(new T.Color(1, 1, 1), 0.8); // só um toque da cor do ambiente

    this.renderer.toneMappingExposure = T.MathUtils.clamp(0.55 + L * 0.9, 0.55, 1.2);
    this.luz.color.copy(cor);
    this.luz.intensity = 1 + L * 1.5;
    this.ambiente.color.copy(cor);
    this.frontal.color.copy(cor);
    this.frontal.intensity = 0.5 + L * 1.2;
    this.ambiente.intensity = 0.3 + L * 0.4;
    this.sombra.opacity = 0.12 + L * 0.2;
    this.cena.environmentIntensity = 0.8 + L * 0.7;

    this.texAmostra.needsUpdate = true;
    const novo = this.pmrem.fromEquirectangular(this.texAmostra);
    this.envAnterior?.dispose();
    this.envAnterior = novo;
    this.cena.environment = novo.texture;
  }

  /**
   * Deixa os materiais do GLB mais próximos de um óculos fotografado.
   *
   * Lente: duas camadas. A primeira MULTIPLICA o rosto pela transmissão medida
   * na foto oficial do modelo (cor por canal). Como no rosto a luz atravessa a
   * lente duas vezes (entra até o olho e volta para a câmera), usamos a
   * transmissão calibrada em corDoFiltro. A segunda camada soma só o reflexo do ambiente.
   */
  private prepararMateriais(raiz: THREE_NS.Object3D, arq: string) {
    const T = this.T;
    const lentes: THREE_NS.Mesh[] = [];
    raiz.traverse((n) => {
      const mesh = n as THREE_NS.Mesh;
      if (!mesh.isMesh) return;
      mesh.renderOrder = 1;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE_NS.MeshStandardMaterial[];
      const ehLente = /^lente/i.test(mesh.name) || mats.some((m) => /^lente|cristal fum/i.test(m.name));
      if (ehLente) {
        lentes.push(mesh);
        return;
      }
      for (const m of mats) {
        if (/cristal incolor/i.test(m.name)) {
          // acetato cristal: transparente, mas com volume visível como na foto
          m.transparent = true;
          m.opacity = Math.max(m.opacity, 0.45);
          m.roughness = Math.min(m.roughness, 0.15);
          m.envMapIntensity = 1.4;
        } else if (!/metal/i.test(m.name)) {
          // acetato polido, como no teste real: brilho com reflexos marcados
          m.roughness = T.MathUtils.clamp(m.roughness, 0.18, 0.3);
          m.envMapIntensity = 1.0;
          // acetato translúcido: a luz atravessa a armação e ela não escurece
          // nas partes viradas para baixo (no teste real o aro de baixo fica claro)
          // (a transmissão do GLB não enxerga o vídeo e deixava a armação escura)
          const fisico = m as THREE_NS.MeshPhysicalMaterial;
          if (fisico.transmission > 0 || /transl/i.test(m.name)) {
            fisico.transmission = 0;
            m.emissive.copy(m.color).multiplyScalar(0.6);
          }
        }
        m.needsUpdate = true;
      }
    });
    const tr = LENTE_FOTO[arq] ?? [0.09, 0.09, 0.09];
    for (const mesh of lentes) {
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE_NS.MeshStandardMaterial[];
      const espelhada = mats.some((m) => /espelhada/i.test(m.name));
      // camada 1: filtro (multiplica o que está atrás)
      const filtro = new T.Mesh(mesh.geometry, new T.MeshBasicMaterial({
        color: espelhada ? new T.Color(0.01, 0.01, 0.01) : new T.Color(...corDoFiltro(tr)),
        transparent: true, depthWrite: false, toneMapped: false,
        // destino × cor da lente (filtro), sem mexer no alfa
        blending: T.CustomBlending, blendEquation: T.AddEquation,
        blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor,
        blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      }));
      filtro.renderOrder = 2;
      mesh.add(filtro);
      // camada 2: reflexo (soma); a espelhada reflete forte, com a cor dela
      for (const m of mats) {
        if (!espelhada) {
          m.color.setRGB(0, 0, 0);
          m.metalness = 0;
          m.roughness = Math.min(m.roughness, 0.08);
          m.envMapIntensity = 0.9;
        } else {
          m.envMapIntensity = 2.2;
        }
        m.transparent = true;
        m.opacity = 1;
        m.blending = T.AdditiveBlending;
        m.depthWrite = false;
        m.needsUpdate = true;
      }
      mesh.renderOrder = 3;
    }
  }

  /** Vídeo e canvas cobrem a tela inteira com o mesmo recorte (object-fit: cover). */
  private redimensionar() {
    const { video, palco } = this.o;
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw || !vh) return;
    const W = window.innerWidth, H = window.innerHeight;
    const k = Math.max(W / vw, H / vh);
    const w = Math.round(vw * k), h = Math.round(vh * k);
    palco.style.width = `${w}px`;
    palco.style.height = `${h}px`;
    palco.style.left = `${Math.round((W - w) / 2)}px`;
    palco.style.top = `${Math.round((H - h) / 2)}px`;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = vw / vh;
    this.camera.updateProjectionMatrix();
  }

  ajustar(a: Ajuste) {
    this.ajusteAtual = a;
    this.aplicar();
  }

  /**
   * Põe o óculos atual no rosto: tamanho real dividido pelo tamanho do rosto
   * medido, lente alta desce para não passar da sobrancelha, hastes abrem até
   * a orelha e a cabeça invisível fica mais estreita que as hastes.
   */
  private aplicar() {
    if (!this.suporte || !this.contato) return;
    const T = this.T, a = this.ajusteAtual;
    const k = a.tamanho / this.escalaRosto;
    const h = ((this.atual?.userData.alturaLente as number | undefined) ?? 4) * k;
    const yLente = Math.min(BASE_Y, TOPO_LENTE - h / 2) + a.altura;
    const zFrente = BASE_Z + a.profundidade;
    this.suporte.position.set(0, yLente, zFrente);
    this.suporte.scale.setScalar(100 * k);
    this.contato.position.y = Math.min(2.0, yLente - 0.5);

    const hastes = (this.atual?.userData.hastes as THREE_NS.Object3D[] | undefined) ?? [];
    let largura = 0.92;
    let xMin = Infinity;
    for (const p of hastes) {
      const d = p.userData.dobradica as { x: number; z: number };
      const xh = Math.abs(d.x) * k, zh = zFrente + d.z * k;
      xMin = Math.min(xMin, xh);
      const abre = T.MathUtils.clamp(Math.atan2(ORELHA_X - xh, zh - ORELHA_Z), 0, 15 * T_RAD);
      p.rotation.order = "YXZ";
      p.rotation.set(-T_RAD * a.haste, -Math.sign(d.x) * abre, 0);
      // a lateral do rosto invisível fica 2 mm por dentro do caminho da haste
      // (senão a haste some), mas o mais larga possível (senão a haste aparece
      // por cima da bochecha quando o rosto está de frente)
      const tg = Math.tan(abre);
      for (const [x, z] of LATERAL) {
        if (z > zh) continue;
        const caminho = xh + (zh - z) * tg;
        largura = Math.min(largura, (caminho - 0.2) / x);
      }
    }
    if (Number.isFinite(xMin)) {
      this.oclusorRosto.scale.x = T.MathUtils.clamp(largura, 0.75, 0.92);
      this.nuca.scale.x = T.MathUtils.clamp(xMin - 0.5, 5.5, 6.9);
    }
  }

  /**
   * Mede a distância entre as pupilas usando a íris como régua e acerta o
   * tamanho do óculos ao rosto de quem está provando. Só mede com o rosto de
   * frente e usa a mediana de vários quadros.
   */
  private medirRosto(lm: { x: number; y: number }[], q: THREE_NS.Quaternion) {
    if (lm.length < 478) return;
    const frente = new this.T.Vector3(0, 0, 1).applyQuaternion(q);
    if (Math.abs(frente.x) > 0.2 || Math.abs(frente.y) > 0.3) return;
    const W = this.o.video.videoWidth, H = this.o.video.videoHeight;
    const d = (a: number, b: number) => Math.hypot((lm[a].x - lm[b].x) * W, (lm[a].y - lm[b].y) * H);
    const iris = (d(469, 471) + d(470, 472) + d(474, 476) + d(475, 477)) / 4;
    if (iris < 6) return; // rosto longe demais para medir
    const dp = (IRIS_MM * d(468, 473)) / iris;
    if (dp < 50 || dp > 78) return;
    const am = this.amostrasDp;
    am.push(dp);
    if (am.length > 150) am.shift();
    if (am.length < 20) return;
    const med = [...am].sort((x, y) => x - y)[am.length >> 1];
    const esc = this.T.MathUtils.clamp(med / DP_CANONICA, 0.88, 1.12);
    if (Math.abs(esc - this.escalaRosto) > 0.004) {
      this.escalaRosto = esc;
      this.aplicar();
    }
    const mm = Math.round(med);
    if (mm !== this.dpAvisado) {
      this.dpAvisado = mm;
      this.o.aoMedirRosto(mm);
    }
  }

  /**
   * Põe cada haste (e o que vai preso nela: logo, alma metálica, ponteira)
   * dentro de um pivô na dobradiça, para inclinar a haste até a orelha e para
   * acertar o comprimento da haste pela medida real.
   */
  private montarHastes(raiz: THREE_NS.Object3D, comprimentoAlvo?: number) {
    const T = this.T;
    raiz.updateMatrixWorld(true);
    for (const lado of [-1, 1]) {
      const partes: THREE_NS.Object3D[] = [];
      const caixaHaste = new T.Box3();
      raiz.traverse((n) => {
        if (n === raiz || !n.name || n.parent?.userData.pivo) return;
        const caixa = new T.Box3().setFromObject(n);
        if (caixa.isEmpty()) return;
        const centro = caixa.getCenter(new T.Vector3());
        if (Math.sign(centro.x) !== lado) return;
        const haste = /^haste/i.test(n.name);
        // peças presas na haste: logo, alma, lâminas, ponteira (atrás da dobradiça)
        const presa = /^(nus|alma|lâmina|terminal)/i.test(n.name) && centro.z < -0.02;
        if (haste) caixaHaste.union(caixa);
        if (haste || presa) partes.push(n);
      });
      if (!partes.length || caixaHaste.isEmpty()) continue;
      // dobradiça: canto de fora, de cima e da frente da haste
      const pivo = new T.Group();
      pivo.userData.pivo = true;
      pivo.position.set(lado > 0 ? caixaHaste.max.x : caixaHaste.min.x, caixaHaste.max.y - 0.001, caixaHaste.max.z);
      if (comprimentoAlvo) {
        const atual = (caixaHaste.max.z - caixaHaste.min.z) * 1000;
        pivo.scale.z = T.MathUtils.clamp(comprimentoAlvo / atual, 0.85, 1.15);
      }
      for (const n of partes) {
        n.parent?.remove(n);
        n.position.sub(pivo.position);
        pivo.add(n);
      }
      raiz.add(pivo);
      // atualiza as posições no mundo: sem isso a haste já movida para o pivô
      // parecia estar do outro lado e era roubada pelo pivô da outra haste
      raiz.updateMatrixWorld(true);
      (raiz.userData.hastes ??= []).push(pivo);
    }
  }

  /**
   * Carrega o GLB e deixa no tamanho real: escala pela largura da frente do
   * catálogo do fornecedor, haste no comprimento real e posição pela lente.
   */
  async trocarModelo(arq: string) {
    if (!this.suporte) return;
    const url = `/modelos/${arq}.glb`;
    this.pedido = url;
    if (!this.cache.has(url)) {
      this.cache.set(url, (async () => {
        const T = this.T;
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const gltf = await new GLTFLoader().loadAsync(url);
        const cena = gltf.scene;
        const medida = MEDIDAS[arq];
        this.prepararMateriais(cena, arq);
        // escala pela largura real da frente (antes de mexer nas hastes)
        const frente = new T.Box3();
        cena.traverse((n) => {
          if (/^(haste|nus|alma|lâmina|terminal|articula)/i.test(n.name)) return;
          const mesh = n as THREE_NS.Mesh;
          if (mesh.isMesh) frente.expandByObject(mesh);
        });
        const largura = (frente.max.x - frente.min.x) * 1000;
        const escala = medida ? medida.largura / largura : 1;
        this.montarHastes(cena, medida ? medida.haste / escala : undefined);
        // centraliza pela lente: centro na altura dos olhos, frente no plano fixo
        const lente = new T.Box3();
        cena.traverse((n) => {
          const mesh = n as THREE_NS.Mesh;
          if (mesh.isMesh && mesh.renderOrder === 3) lente.expandByObject(mesh);
        });
        const c = lente.isEmpty() ? new T.Vector3() : lente.getCenter(new T.Vector3());
        const zFrente = lente.isEmpty() ? 0.052 : lente.max.z;
        const modelo = new T.Group();
        cena.position.set(-c.x, -c.y, -zFrente);
        modelo.add(cena);
        modelo.scale.setScalar(escala);
        modelo.userData.hastes = cena.userData.hastes;
        // dobradiças em cm (tamanho real), relativas ao centro/frente da lente
        for (const p of (cena.userData.hastes ?? []) as THREE_NS.Object3D[]) {
          p.userData.dobradica = {
            x: (p.position.x + cena.position.x) * escala * 100,
            z: (p.position.z + cena.position.z) * escala * 100,
          };
        }
        modelo.userData.alturaLente = medida
          ? medida.alturaLente / 10
          : lente.isEmpty() ? 4 : (lente.max.y - lente.min.y) * escala * 100;
        return modelo;
      })());
    }
    const obj = await this.cache.get(url)!;
    if (this.pedido !== url || !this.vivo) return;
    if (this.atual) this.suporte.remove(this.atual);
    this.suporte.add(obj);
    this.atual = obj;
    this.aplicar();
  }

  rodar() {
    const T = this.T;
    const alvo = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), e = new T.Vector3();
    const quadro = () => {
      if (!this.vivo) return;
      this.loop = requestAnimationFrame(quadro);
      const v = this.o.video;
      if (v.readyState >= 2 && v.currentTime !== this.ultimoTempo) {
        this.ultimoTempo = v.currentTime;
        const r = this.detector.detectForVideo(v, performance.now());
        const mat = r.facialTransformationMatrixes?.[0];
        if (mat) {
          alvo.fromArray(mat.data);
          alvo.decompose(p, q, e);
          const pontos = r.faceLandmarks?.[0];
          if (pontos) this.medirRosto(pontos, q);
          if (CALIBRAR && pontos) (window as unknown as { __pontos: unknown }).__pontos = pontos;
          if (!this.temPose) {
            this.pos.copy(p); this.rot.copy(q); this.esc.copy(e);
            this.temPose = true;
          } else {
            // suaviza tremidas pequenas, mas segue rápido em movimentos grandes
            const d = this.pos.distanceTo(p);
            const k = Math.min(1, 0.35 + d * 0.25);
            this.pos.lerp(p, k);
            this.rot.slerp(q, Math.min(1, k + 0.15));
            this.esc.lerp(e, 0.3);
          }
          this.cabeca.matrix.compose(this.pos, this.rot, this.esc);
          if (GIRO_TESTE) this.cabeca.matrix.multiply(new T.Matrix4().makeRotationY(GIRO_TESTE));
          this.cabeca.matrixWorldNeedsUpdate = true;
          this.cabeca.visible = true;
          this.marcarRosto(false);
        } else {
          this.cabeca.visible = false;
          this.temPose = false;
          this.marcarRosto(true);
        }
      }
      const agora = performance.now();
      if (agora - this.ultimaMedida > 800) {
        this.ultimaMedida = agora;
        this.medirLuz();
      }
      this.esconderHasteDoFundo();
      this.renderer.clear();
      this.renderer.render(this.fundo, this.orto);
      this.renderer.render(this.cena, this.camera);
    };
    quadro();
  }

  /**
   * Com o rosto virado, a haste do lado de lá fica atrás da cabeça. Em vez de
   * depender só da cabeça invisível (que nunca bate 100% com a cabeça real),
   * escondemos essa haste inteira quando o rosto vira mais que um pouco.
   */
  private esconderHasteDoFundo() {
    const par = this.atual?.userData.hastes as THREE_NS.Object3D[] | undefined;
    if (!par || par.length < 2 || !this.cabeca.visible) return;
    const T = this.T;
    this.cabeca.updateMatrixWorld(true);
    const [esq, dir] = par;
    // diferença de distância até a câmera entre as duas dobradiças (cm);
    // 2,5 cm ≈ rosto virado uns 10°
    const dif = esq.getWorldPosition(new T.Vector3()).length() - dir.getWorldPosition(new T.Vector3()).length();
    esq.visible = dif < 2.5;
    dir.visible = dif > -2.5;
  }

  private marcarRosto(sem: boolean) {
    if (sem === this.semRosto) return;
    this.semRosto = sem;
    this.o.aoMudarRosto(sem);
  }

  parar() {
    this.vivo = false;
    cancelAnimationFrame(this.loop);
    window.removeEventListener("resize", this.redimensionar);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.detector?.close();
    this.envAnterior?.dispose();
    this.pmrem?.dispose();
    this.renderer?.dispose();
  }
}
