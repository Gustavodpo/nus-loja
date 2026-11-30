"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import type * as THREE_NS from "three";
import { Logo } from "@/components/icons";
import s from "./provador.module.css";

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
  { id: "vanguard-preto", nome: "Vanguard Preto", glb: "/modelos/vanguard-2.glb" },
  { id: "vanguard-branco", nome: "Vanguard Branco", glb: "/modelos/vanguard-1.glb" },
] as const;

type Ajuste = { tamanho: number; altura: number; profundidade: number };
const AJUSTE_PADRAO: Ajuste = { tamanho: 1, altura: 0, profundidade: 0 };
const BASE_Y = 2.5; // centro da lente na altura dos olhos (cm, rosto canônico)
const BASE_Z = 0.5; // plaquetas encostando no nariz
const CHAVE = "nus-provador-ajuste";

type Fase = "inicio" | "carregando" | "ativo" | "erro";

export function Provador() {
  const [fase, setFase] = useState<Fase>("inicio");
  const [erro, setErro] = useState("");
  const [modelo, setModelo] = useState<string>(MODELOS[0].id);
  const [semRosto, setSemRosto] = useState(true);
  const [painel, setPainel] = useState(false);
  const [ajuste, setAjuste] = useState<Ajuste>(AJUSTE_PADRAO);

  const palco = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const motor = useRef<Motor | null>(null);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) setAjuste({ ...AJUSTE_PADRAO, ...JSON.parse(salvo) });
    } catch {}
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
    if (m) motor.current?.trocarModelo(m.glb);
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
      });
      motor.current = m;
      m.ajustar(ajuste);
      await m.trocarModelo(MODELOS.find((x) => x.id === modelo)!.glb);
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
        <span className={s.selo}>Provador virtual · teste</span>
      </header>

      {fase !== "ativo" && (
        <section className={s.intro}>
          <h1 className={s.titulo}>Experimente o Vanguard no seu rosto</h1>
          <p className={s.texto}>
            Abrimos a câmera da frente, encontramos o seu rosto e colocamos o óculos 3D por cima. Nada é
            gravado nem enviado: tudo acontece aqui no seu celular.
          </p>
          {fase === "erro" && <p className={s.erro}>{erro}</p>}
          <button className={s.botao} onClick={iniciar} disabled={fase === "carregando"}>
            {fase === "carregando" ? "Preparando…" : fase === "erro" ? "Tentar de novo" : "Abrir câmera"}
          </button>
          <p className={s.dica}>Funciona melhor com boa luz, de frente pra câmera, a um braço de distância.</p>
        </section>
      )}

      {fase === "ativo" && semRosto && <p className={s.aviso}>Centralize o rosto na tela</p>}

      {fase === "ativo" && (
        <footer className={s.base}>
          {painel && (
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
              <button className={s.link} onClick={() => setAjuste(AJUSTE_PADRAO)}>Voltar ao padrão</button>
            </div>
          )}
          <div className={s.chips}>
            {MODELOS.map((m) => (
              <button key={m.id} className={s.chip} data-on={m.id === modelo || undefined} onClick={() => setModelo(m.id)}>
                {m.nome}
              </button>
            ))}
            <button className={s.chip} data-on={painel || undefined} onClick={() => setPainel((p) => !p)}>
              Ajustar
            </button>
          </div>
        </footer>
      )}
    </main>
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
    this.renderer.toneMapping = T.ACESFilmicToneMapping;

    this.cena = new T.Scene();
    this.camera = new T.PerspectiveCamera(63, video.videoWidth / video.videoHeight, 1, 1000);

    // luz: ambiente de estúdio + uma luz de cima para brilho nas hastes
    void import("three/examples/jsm/environments/RoomEnvironment.js").then(({ RoomEnvironment }) => {
      const pmrem = new T.PMREMGenerator(this.renderer);
      this.cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    });
    const luz = new T.DirectionalLight(0xffffff, 1.2);
    luz.position.set(0, 40, 60);
    this.cena.add(luz, new T.AmbientLight(0xffffff, 0.4));

    this.cabeca = new T.Group();
    this.cabeca.matrixAutoUpdate = false;
    this.cabeca.visible = false;
    this.cena.add(this.cabeca);

    // "cabeça invisível": só escreve profundidade, para esconder a haste que
    // passa atrás da cabeça quando o rosto vira.
    const oclusor = new T.Mesh(
      new T.SphereGeometry(1, 32, 24),
      new T.MeshBasicMaterial({ colorWrite: false }),
    );
    oclusor.scale.set(7, 9.5, 9);
    oclusor.position.set(0, 1.5, -4);
    oclusor.renderOrder = -1;
    this.cabeca.add(oclusor);

    this.suporte = new T.Group();
    this.cabeca.add(this.suporte);

    this.pos = new T.Vector3();
    this.rot = new T.Quaternion();
    this.esc = new T.Vector3(1, 1, 1);

    this.redimensionar = this.redimensionar.bind(this);
    window.addEventListener("resize", this.redimensionar);
    this.redimensionar();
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
    if (!this.suporte) return;
    this.suporte.position.set(0, BASE_Y + a.altura, BASE_Z + a.profundidade);
    this.suporte.scale.setScalar(100 * a.tamanho);
  }

  async trocarModelo(url: string) {
    if (!this.suporte) return;
    this.pedido = url;
    if (!this.cache.has(url)) {
      this.cache.set(url, (async () => {
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const gltf = await new GLTFLoader().loadAsync(url);
        gltf.scene.traverse((n) => {
          const mesh = n as THREE_NS.Mesh;
          if (mesh.isMesh) mesh.renderOrder = 1;
        });
        return gltf.scene;
      })());
    }
    const obj = await this.cache.get(url)!;
    if (this.pedido !== url || !this.vivo) return;
    if (this.atual) this.suporte.remove(this.atual);
    this.suporte.add(obj);
    this.atual = obj;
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
          this.cabeca.matrixWorldNeedsUpdate = true;
          this.cabeca.visible = true;
          this.marcarRosto(false);
        } else {
          this.cabeca.visible = false;
          this.temPose = false;
          this.marcarRosto(true);
        }
      }
      this.renderer.render(this.cena, this.camera);
    };
    quadro();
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
    this.renderer?.dispose();
  }
}
