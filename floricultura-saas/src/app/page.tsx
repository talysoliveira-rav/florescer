import type { Metadata } from "next"
import Link from "next/link"
import { LandingTracking, MetaPixel, TrackedLink } from "@/components/meta-pixel"
import { CheckoutButton } from "@/components/checkout-button"
import { DiagnosticoButton } from "@/components/diagnostico-button"
import {
  ArrowRight,
  CalendarCheck,
  CalendarHeart,
  Check,
  ClipboardList,
  Columns3,
  Flower2,
  HandHeart,
  Hourglass,
  MessageCircle,
  Rocket,
  ShoppingBasket,
  Sparkles,
  Store,
  TrendingDown,
  Truck,
  Users,
} from "lucide-react"

import { LogoMark } from "@/components/logo"
import { Lily, Lotus, Orchid } from "@/components/flowers"
import AosProvider from "@/components/jp/animation/aos-provider"
import { BlurText, BorderBeam, Magnetic, Marquee, Petals, ScrollProgress, SpotlightCard, TiltCard } from "@/components/magic/effects"
import { HeroItem, HeroStagger, HeroVisual } from "./landing-hero"
import { Parallax, ScaleOnScroll, ScrollHeader, ScrollRevealText } from "@/components/magic/scroll"
import { FeatureScroller } from "./feature-scroller"
import { DemoVideo } from "./landing-video"
import { PLANS, waLink } from "@/lib/plans"
import {
  BoardMock,
  HeroMock,
  PerishMock,
  BouquetBuilderMock,
  SelectionMock,
  ShoppingMock,
} from "./landing-mocks"
import TextAnimated from "./textAnimate"

export const metadata: Metadata = {
  title: { absolute: "Florescer — o sistema da sua floricultura" },
  description:
    "Pedidos, entregas, estoque com validade, lista de compras e vitrine online com pedido pelo WhatsApp. Menos flores no lixo, mais vendas.",
  openGraph: {
    title: "Florescer — menos flores no lixo, mais pedidos no WhatsApp",
    description:
      "O sistema feito para floriculturas: pedidos, entregas, estoque com validade, lista de compras e vitrine online.",
    type: "website",
  },
}

const WA_DEMO = waLink(
  "Olá! Quero conhecer o Florescer para a minha floricultura."
)

const brl = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value)

function WhatsIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.2.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.1Z" />
    </svg>
  )
}

const CTA_PRIMARY =
  "btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 hover:shadow-lg active:scale-[0.98] motion-reduce:transition-none"

function SectionTitle({
  eyebrow,
  title,
  text,
  reveal = false,
}: {
  eyebrow: string
  title: string
  text?: string
  /** título "acende" palavra por palavra conforme a rolagem */
  reveal?: boolean
}) {
  return (
    <div
      className="mx-auto max-w-2xl text-center"
      data-aos="soft-up"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600 sm:text-xs">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-4xl">
        {reveal ? <ScrollRevealText text={title} /> : title}
      </h2>
      {text && (
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
          {text}
        </p>
      )}
    </div>
  )
}

const MARQUEE = [
  { icon: ClipboardList, label: "Pedidos e cartões" },
  { icon: Columns3, label: "Quadro de produção" },
  { icon: Truck, label: "Entregas por turno" },
  { icon: Hourglass, label: "Estoque com validade" },
  { icon: ShoppingBasket, label: "Lista de compras automática" },
  { icon: Store, label: "Vitrine online" },
  { icon: MessageCircle, label: "Pedido direto no WhatsApp" },
  { icon: CalendarHeart, label: "Datas especiais" },
  { icon: Users, label: "Clientes e endereços" },
  { icon: Sparkles, label: "Ofertas do dia" },
]

const PAINS = [
  {
    icon: TrendingDown,
    title: "Flores que vão para o lixo",
    text: "Muitas floriculturas perdem de 10% a 20% do que compram porque a flor murcha antes de virar venda.",
  },
  {
    icon: MessageCircle,
    title: "Pedidos espalhados no WhatsApp",
    text: "Endereço numa conversa, cartão em outra, pagamento em outra. Um esquecimento vira cliente insatisfeito.",
  },
  {
    icon: ShoppingBasket,
    title: "Comprar no escuro",
    text: "Sem saber o que já está vendido para amanhã, sobra flor num dia e falta no outro.",
  },
  {
    icon: CalendarHeart,
    title: "Datas que pegam de surpresa",
    text: "Dia das Mães, Namorados, aniversários de clientes: venda que passa porque ninguém lembrou a tempo.",
  },
]

const FEATURES = [
  {
    eyebrow: "Estoque e perdas",
    title: "Saiba o que vai vencer antes que vire prejuízo",
    text: "Cada compra vira um lote com validade. O Florescer mostra quanto dinheiro está em risco hoje, em quais arranjos usar primeiro e qual é a sua taxa de perda comparada ao setor.",
    bullets: [
      "Aviso de perecibilidade por lote",
      "Perda parcial e descarte em 1 toque",
      "Baixa automática pela ficha técnica de cada arranjo",
    ],
    icon: Hourglass,
    mock: <PerishMock />,
  },
  {
    eyebrow: "Compras",
    title: "A lista de compras se monta sozinha",
    text: "Pedidos agendados, ritmo de vendas, estoque e validade de cada flor viram uma lista por fornecedor, arredondada no maço, pronta para mandar no WhatsApp.",
    bullets: [
      "Ajuste automático para datas comerciais",
      "Flores de vida curta: compra só o que aguenta",
      "Registro das entradas de uma vez só",
    ],
    icon: ShoppingBasket,
    mock: <ShoppingMock />,
  },
  {
    eyebrow: "Pedidos e entregas",
    title: "Do pedido à entrega, sem papel e sem esquecer nada",
    text: "Cartão, destinatário, endereço salvo do cliente, pagamento e entregador no mesmo lugar. O quadro de produção mostra o que montar agora e o que está atrasado.",
    bullets: [
      "Quadro de produção arrasta e solta",
      "Agenda por turno e folha de rota impressa",
      "Aviso de entrega pronto para o WhatsApp",
    ],
    icon: Columns3,
    mock: <BoardMock />,
  },
]

const STEPS = [
  {
    icon: MessageCircle,
    title: "Conversa rápida",
    text: "Entendemos como sua floricultura funciona hoje: canais, entregas, compras e principais dores.",
  },
  {
    icon: Flower2,
    title: "Seu catálogo pronto",
    text: "Cadastramos seu catálogo com fotos, fichas técnicas e insumos, e montamos sua vitrine online.",
  },
  {
    icon: Rocket,
    title: "Mão na massa",
    text: "Treinamos sua equipe e acompanhamos as primeiras semanas até a rotina rodar sozinha.",
  },
]

const EXTRA_FEATURES = [
  {
    icon: Users,
    title: "Clientes e endereços",
    text: "Histórico de compras e endereços salvos para pedir de novo em segundos.",
  },
  {
    icon: CalendarHeart,
    title: "Datas especiais",
    text: "Lista de quem lembrar esta semana, com mensagem pronta no WhatsApp.",
  },
  {
    icon: Truck,
    title: "Entregadores",
    text: "Distribua as entregas do dia e acompanhe o que já saiu.",
  },
  {
    icon: ClipboardList,
    title: "Relatórios",
    text: "Faturamento, canais de venda, produtos mais vendidos e perdas.",
  },
]


const MONTADOR_STEPS = [
  ["Escolhe as flores", "Rosas, girassóis, folhagens: o cliente toca e vê o buquê tomar forma na tela."],
  ["Escolhe papel, laço e acabamento", "As cores e os acompanhamentos que a sua loja oferece, do jeito que você cadastrou."],
  ["Vê o valor e pede no WhatsApp", "O preço aparece na hora e o pedido chega pronto na sua conversa, sem vai e volta."],
] as const

const VITRINE_FEATURES = [
  ["Seleções personalizadas", "“O que vocês têm até R$ 150?” Mande um link só com 3 opções."],
  ["Ofertas do dia", "Flores perto da validade viram promoção na vitrine."],
  ["Prévia com foto", "O link aparece no WhatsApp com foto, nome e preço."],
  ["Desempenho", "Veja visitas, produtos mais vistos e cliques no WhatsApp."],
]

const FAQ = [
  [
    "Preciso instalar alguma coisa?",
    "Não. O Florescer funciona no navegador do computador e do celular. É só entrar com seu e-mail e senha.",
  ],
  [
    "Meus clientes precisam baixar aplicativo?",
    "Não. Eles recebem um link da sua vitrine ou de uma seleção, escolhem pelas fotos e o pedido chega no seu WhatsApp.",
  ],
  [
    "Funciona para mais de uma loja?",
    "Sim. No plano Premium você gerencia várias lojas na mesma conta, com estoques e pedidos separados.",
  ],
  [
    "Minha equipe pode usar?",
    "Sim. Cada pessoa tem o próprio acesso e você decide quem é administrador ou equipe.",
  ],
  ["Tem fidelidade?", "Não. A mensalidade é mês a mês e você pode cancelar quando quiser."],
  [
    "Meus dados ficam seguros?",
    "Sim. Cada floricultura só enxerga os próprios dados, e o acesso é protegido por senha individual para cada pessoa da equipe.",
  ],
]

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <AosProvider />
      <MetaPixel />
      <LandingTracking />
      <ScrollProgress />

      {/* Cabeçalho: permanece estável para não competir com o conteúdo. */}
      <ScrollHeader className="glass-strong sticky top-0 z-40 border-b border-white/70">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-stone-900"
          >
            <LogoMark className="h-8 w-8" />
            Florescer
          </Link>

          <nav className="ml-5 hidden items-center gap-5 text-sm text-stone-600 md:flex">
            <a href="#funcionalidades" className="transition-colors hover:text-brand-700">
              Funcionalidades
            </a>
            <a href="#vitrine" className="transition-colors hover:text-brand-700">
              Vitrine
            </a>
            <a href="#planos" className="transition-colors hover:text-brand-700">
              Planos
            </a>
            <a href="#duvidas" className="transition-colors hover:text-brand-700">
              Dúvidas
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <a
              href="#planos"
              className="rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:text-brand-700 md:hidden"
            >
              Planos
            </a>
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-stone-950 sm:inline-flex"
            >
              Entrar
            </Link>
            <DiagnosticoButton source="topo" className={`${CTA_PRIMARY} px-3.5 py-2.5 text-xs sm:text-sm`}>
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span className="sm:hidden">Demonstração grátis</span>
              <span className="hidden sm:inline">Agendar demonstração grátis</span>
            </DiagnosticoButton>
          </div>
        </div>
      </ScrollHeader>

      <main>
        {/* Hero: entrada em cascata, painel com profundidade, pétalas caindo bem de leve. */}
        <section className="relative isolate overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(ellipse_at_top,rgba(244,114,182,0.14),transparent_68%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-28 lg:pt-20">
            <HeroStagger>
              <HeroItem>
                <p className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-medium ring-1 ring-brand-100 sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  <span className="font-semibold text-brand-700">Feito para floriculturas brasileiras</span>
                </p>
              </HeroItem>

              <h1 className="mt-5 max-w-2xl text-[2.55rem] font-semibold leading-[1.06] tracking-[-0.045em] text-stone-900 sm:text-5xl lg:text-[3.7rem] xl:text-[4rem]">
                <BlurText text="Menos flores no lixo." delay={0.2} step={0.09} /> <TextAnimated />
              </h1>

              <HeroItem>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
                  Pedidos, entregas e estoque com validade num só lugar, e uma
                  vitrine online que manda o pedido direto para o seu WhatsApp.
                </p>
              </HeroItem>

              <HeroItem className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
                <Magnetic className="w-full sm:w-auto">
                  <DiagnosticoButton source="hero" className={`${CTA_PRIMARY} w-full px-6 py-3.5 text-sm sm:w-auto sm:text-base`}>
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    Agendar demonstração gratuita
                  </DiagnosticoButton>
                </Magnetic>
                <a
                  href="#planos"
                  className="group inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200/90 bg-white/80 px-6 py-3.5 text-sm font-medium text-stone-700 transition-colors hover:border-brand-200 hover:bg-white hover:text-brand-700 sm:w-auto sm:text-base"
                >
                  Ver planos e preços
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </HeroItem>

              <HeroItem>
                <p className="mt-4 text-sm text-stone-500">
                  <strong className="font-semibold text-stone-900">30 minutos, sem compromisso:</strong> veja o sistema funcionando com os seus produtos e descubra quanto sua loja perde em flores.
                </p>
              </HeroItem>


            </HeroStagger>

            <div className="min-w-0">
              <HeroVisual>
                <HeroMock />
              </HeroVisual>
            </div>
          </div>

          {/* Faixa discreta com o que o sistema faz */}
          <div className="py-6">
            <Marquee duration={60}>
              {MARQUEE.map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-2 whitespace-nowrap px-5 text-sm text-stone-500">
                  <Icon className="h-4 w-4 text-brand-400" strokeWidth={1.75} aria-hidden="true" />
                  {label}
                  <span className="ml-5 h-1 w-1 rounded-full bg-brand-200" aria-hidden="true" />
                </span>
              ))}
            </Marquee>
          </div>
        </section>

        {/* Demonstração em vídeo (Remotion) */}
        <section className="relative px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
          <SectionTitle
            eyebrow="Veja em 15 segundos"
            title="Do pedido no WhatsApp ao relatório de vendas"
            text="Um pedido de verdade passando pelo Florescer: vitrine, produção, estoque e resultado."
          />
          <div className="mt-10 sm:mt-14">
            <DemoVideo />
          </div>
        </section>

        {/* Dores */}
        <section className="relative border-y border-white/70 bg-white/50 py-16 backdrop-blur sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionTitle
              eyebrow="O dia a dia de quem vive de flores"
              title="Flor é bonita. A operação, nem tanto."
              reveal
            />
            <div className="mt-9 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {PAINS.map(({ icon: Icon, title, text }, index) => (
                <div key={title} data-aos="soft-up" data-aos-delay={index * 70} className="min-w-0">
                  <SpotlightCard className="surface h-full rounded-2xl border p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_22px_50px_-30px_rgba(190,24,93,0.45)]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-transform duration-300 group-hover/spot:-rotate-6 group-hover/spot:scale-110">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-semibold text-stone-900">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{text}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Funcionalidades */}
        <section id="funcionalidades" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionTitle
              eyebrow="Funcionalidades"
              title="Tudo o que a floricultura precisa, num lugar só"
              reveal
              text="Pensado para o balcão, para o ateliê e para quem compra na CEASA de madrugada."
            />

            <div className="mt-10 sm:mt-14">
              <FeatureScroller
                items={FEATURES.map((f) => ({
                  eyebrow: f.eyebrow,
                  title: f.title,
                  text: f.text,
                  bullets: f.bullets,
                  icon: <f.icon className="h-4 w-4" aria-hidden="true" />,
                  mock: f.mock,
                }))}
              />
            </div>

            {/* Recursos complementares */}
            <div className="mt-16 grid gap-3 sm:mt-24 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {EXTRA_FEATURES.map(({ icon: Icon, title, text }, index) => (
                <div key={title} data-aos="soft-up" data-aos-delay={index * 60} className="min-w-0">
                  <SpotlightCard className="h-full rounded-2xl border border-white/80 bg-white/60 p-5 backdrop-blur transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_18px_45px_-34px_rgba(190,24,93,0.4)]">
                    <Icon className="h-5 w-5 text-brand-600 transition-transform duration-300 group-hover/spot:scale-110" aria-hidden="true" />
                    <h4 className="mt-3 font-semibold text-stone-900">{title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">{text}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Vitrine */}
        <section
          id="vitrine"
          className="relative isolate scroll-mt-24 overflow-hidden py-16 sm:py-20 lg:py-24"
        >
          <div className="absolute inset-0 -z-10 bg-[image:var(--rose-gradient)] opacity-[0.07]" />
          <Parallax speed={0.25} className="pointer-events-none absolute -left-20 top-8 -z-10 sm:-left-16">
            <Orchid className="h-56 w-56 text-brand-500/10 sm:h-72 sm:w-72" strokeWidth={1} />
          </Parallax>

          <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
            <div data-aos="soft-up">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
                <Store className="h-4 w-4" aria-hidden="true" />
                Vitrine online
              </p>
              <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-4xl">
                Seu catálogo bonito, e o pedido continua no WhatsApp
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                Sua floricultura ganha uma página com capa, fotos, categorias e
                horário de funcionamento. O cliente escolhe e toca em “Pedir”:
                a conversa abre no seu WhatsApp com o produto já na mensagem.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {VITRINE_FEATURES.map(([title, description], index) => (
                  <div
                    key={title}
                    data-aos="soft-up"
                    data-aos-delay={index * 55}
                    className="surface min-w-0 rounded-2xl border p-4"
                  >
                    <p className="text-sm font-semibold text-stone-900">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div data-aos="soft-zoom" data-aos-delay="120" className="min-w-0">
              <TiltCard max={4}><SelectionMock /></TiltCard>
            </div>
          </div>
        </section>

        {/* Montador de buquê (Profissional) */}
        <section id="montador" className="relative isolate scroll-mt-24 overflow-hidden py-16 sm:py-20 lg:py-24">
          <Parallax speed={0.2} className="pointer-events-none absolute -right-16 top-10 -z-10">
            <Lily className="h-56 w-56 text-brand-500/10 sm:h-72 sm:w-72" strokeWidth={1} />
          </Parallax>
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
            <div data-aos="soft-zoom" className="order-2 min-w-0 sm:pb-16 lg:order-1">
              <TiltCard max={4}><BouquetBuilderMock /></TiltCard>
            </div>

            <div data-aos="soft-up" className="order-1 lg:order-2">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Novo no plano Profissional
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-4xl">
                Seu cliente monta o buquê. Você só produz.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                Chega de vinte mensagens para fechar um buquê sob medida. Na sua
                vitrine, o cliente monta o buquê sozinho e você recebe o pedido
                completo no WhatsApp.
              </p>

              <ol className="mt-6 space-y-3">
                {MONTADOR_STEPS.map(([title, text], index) => (
                  <li key={title} data-aos="soft-up" data-aos-delay={index * 70} className="surface flex min-w-0 gap-3 rounded-2xl border p-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[image:var(--rose-gradient)] text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-stone-900">{title}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-stone-600">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <DiagnosticoButton source="montador" className={CTA_PRIMARY}>
                  Quero ver o montador na minha loja
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </DiagnosticoButton>
                <p className="text-xs leading-relaxed text-stone-500">
                  Mostramos na demonstração gratuita ·{" "}
                  <br className="hidden sm:block" />Recurso do plano Profissional
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionTitle
              eyebrow="Como funciona"
              title="Você não começa do zero"
              text="A gente configura com você. Em poucos dias, sua floricultura está rodando no Florescer."
            />

            <ol className="relative mt-10 grid gap-3 sm:mt-14 sm:gap-5 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li
                  key={title}
                  data-aos="soft-up"
                  data-aos-delay={index * 120}
                  className="surface group relative min-w-0 rounded-3xl border p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-30px_rgba(190,24,93,0.45)] sm:p-6"
                >
                  <span className="absolute right-5 top-4 text-5xl font-semibold text-brand-100">
                    {index + 1}
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[image:var(--rose-gradient)] text-white shadow-[0_10px_24px_-10px_rgb(219_39_119/0.6)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-stone-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Planos */}
        <section
          id="planos"
          className="relative scroll-mt-24 border-y border-white/70 bg-white/50 py-16 backdrop-blur sm:py-20 lg:py-24"
        >
          <Parallax speed={-0.2} className="pointer-events-none absolute -right-24 bottom-0">
            <Lotus className="h-64 w-64 text-brand-500/10 sm:h-80 sm:w-80" strokeWidth={1} />
          </Parallax>
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <SectionTitle
              eyebrow="Planos"
              title="Escolha o momento da sua floricultura"
              text="Comece pelo Essencial ou agende uma demonstração gratuita: a gente vê como sua loja funciona e indica o plano certo. Sem fidelidade, com garantia de 7 dias."
            />

            <div className="mt-10 grid items-stretch gap-4 sm:mt-14 sm:gap-5 lg:grid-cols-3">
              {PLANS.map((plan, index) => (
                <div
                  key={plan.key}
                  data-aos="soft-up"
                  data-aos-delay={index * 75}
                  className={`relative flex min-w-0 flex-col rounded-3xl border p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 sm:p-7 ${
                    plan.highlight
                      ? "border-brand-200 bg-white shadow-[0_24px_65px_-38px_rgba(190,24,93,0.5)] ring-1 ring-brand-300 lg:-mt-3 lg:mb-3"
                      : "surface"
                  }`}
                >
                  {plan.highlight && <BorderBeam duration={8} radius={24} />}
                  {plan.highlight && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[image:var(--rose-gradient)] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                      Mais escolhido
                    </span>
                  )}

                  <h3 className="text-lg font-semibold text-stone-900">{plan.name}</h3>
                  <p className="mt-1 text-sm text-stone-500">{plan.tagline}</p>

                  {plan.key === "essencial" && plan.price != null ? (
                    <p className="mt-5 flex items-end gap-1">
                      <span className="text-4xl font-semibold tracking-tight text-stone-900">
                        {brl(plan.price)}
                      </span>
                      <span className="pb-1 text-sm text-stone-500">/mês</span>
                    </p>
                  ) : plan.price != null ? (
                    <>
                      <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-3xl">
                        Converse com um especialista
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        Mostramos o sistema com os seus produtos e indicamos o plano certo
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-3xl">
                        Converse com um especialista
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        Montamos uma proposta sob medida para a sua operação
                      </p>
                    </>
                  )}

                  <ul className="mt-6 flex-1 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm leading-relaxed text-stone-700"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {plan.checkoutUrl && plan.key === "essencial" ? (
                    <CheckoutButton
                      plan={plan.key}
                      planName={plan.name}
                      price={plan.price}
                      checkoutUrl={plan.checkoutUrl}
                      features={plan.features}
                      className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition duration-200 hover:border-brand-200 hover:text-brand-700 active:scale-[0.98]"
                    >
                      {`Assinar o ${plan.name}`}
                    </CheckoutButton>
                  ) : plan.checkoutUrl ? (
                    <DiagnosticoButton
                      source={`planos-${plan.key}`}
                      className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 active:scale-[0.98] ${
                      plan.highlight
                        ? "btn-primary"
                        : "border border-stone-200 bg-white text-stone-800 hover:border-brand-200 hover:text-brand-700"
                    }`}
                    >
                      <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                      Agendar demonstração gratuita
                    </DiagnosticoButton>
                  ) : (
                  <TrackedLink
                    event="Contact"
                    params={plan.price != null ? { content_name: plan.name, value: plan.price, currency: "BRL" } : { content_name: plan.name }}
                    href={waLink(
                      plan.price != null
                        ? `Olá! Tenho interesse no plano ${plan.name} do Florescer.`
                        : `Olá! Quero falar com um especialista sobre o plano ${plan.name} do Florescer.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 active:scale-[0.98] ${
                      plan.highlight
                        ? "btn-primary"
                        : "border border-stone-200 bg-white text-stone-800 hover:border-brand-200 hover:text-brand-700"
                    }`}
                  >
                    <WhatsIcon />
                    {plan.price != null ? `Quero o ${plan.name}` : "Falar com um especialista"}
                  </TrackedLink>
                  )}
                  {plan.checkoutUrl && plan.key === "essencial" && (
                    <DiagnosticoButton
                      source="planos-essencial-link"
                      className="mt-3 inline-flex w-full items-center justify-center gap-1 text-sm font-medium text-stone-500 underline-offset-4 hover:text-brand-700 hover:underline"
                    >
                      Prefere ver antes? Agende uma demonstração
                    </DiagnosticoButton>
                  )}
                  {plan.checkoutUrl && <p className="mt-2 text-center text-xs text-stone-400">Garantia de 7 dias · sem fidelidade · suporte humano</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dúvidas */}
        <section id="duvidas" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionTitle eyebrow="Dúvidas" title="Perguntas frequentes" />
            <div className="mt-8 space-y-3 sm:mt-10">
              {FAQ.map(([question, answer], index) => (
                <details
                  key={question}
                  data-aos="soft-up"
                  data-aos-delay={Math.min(index * 45, 180)}
                  className="group surface rounded-2xl border px-4 py-4 transition-colors open:border-brand-200 sm:px-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900 [&::-webkit-details-marker]:hidden">
                    <span>{question}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-stone-600">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Chamada final */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:pb-24">
          <ScaleOnScroll>
          <div
            className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-[image:var(--rose-gradient)] px-5 py-12 text-center text-white shadow-[0_28px_75px_-34px_rgba(190,24,93,0.55)] sm:rounded-[2rem] sm:px-12 sm:py-16"
          >
            <Lily
              className="pointer-events-none absolute -left-14 -top-12 h-48 w-48 text-white/15 sm:-left-10 sm:-top-10 sm:h-64 sm:w-64"
              strokeWidth={1}
            />
            <Lotus
              className="pointer-events-none absolute -bottom-14 -right-12 h-52 w-52 text-white/15 sm:-bottom-16 sm:-right-10 sm:h-72 sm:w-72"
              strokeWidth={1}
            />

            <Petals count={10} />
            <HandHeart className="relative mx-auto h-9 w-9 opacity-90 sm:h-10 sm:w-10" aria-hidden="true" />
            <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Vamos fazer sua floricultura florescer?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Em 30 minutos, de graça: o Florescer funcionando com os seus
              produtos e a conta de quanto sua loja perde em flores.
            </p>
            <DiagnosticoButton
              source="final"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-700 shadow-sm transition duration-200 hover:shadow-lg active:scale-[0.98] sm:mt-8 sm:w-auto sm:text-base"
            >
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
              Agendar minha demonstração
            </DiagnosticoButton>
          </div>
          </ScaleOnScroll>
        </section>
      </main>

      <footer className="border-t border-stone-200/70 py-8 sm:py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-4 text-xs text-stone-500 sm:flex-row sm:px-6 sm:text-sm">
          <span className="flex items-center gap-2">
            <LogoMark className="h-6 w-6" />
            <b className="font-semibold text-stone-700">Florescer</b>
            <span>· © {new Date().getFullYear()}</span>
          </span>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-3">
            <Link href="/login" className="transition-colors hover:text-stone-800">
              Entrar
            </Link>
            <Link href="/signup" className="transition-colors hover:text-stone-800">
              Criar conta
            </Link>
            <a href={WA_DEMO} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-stone-800">
              Contato
            </a>
            <Link href="/termos" className="transition-colors hover:text-stone-800">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="transition-colors hover:text-stone-800">
              Privacidade
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
