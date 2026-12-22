import { useEffect } from 'react'
import { FOUNDER } from '../data'
import { FILM, IMG } from '../assets'
import { Footer } from '../components/Contact'

/** Plain pages set their own header colours. */
function useSheet(bg: string, tone: 'light' | 'dark') {
  useEffect(() => {
    const h = document.documentElement
    h.dataset.tone = tone; h.dataset.nav = 'still'; h.style.setProperty('--room', bg)
    return () => { delete h.dataset.tone; delete h.dataset.nav; h.style.removeProperty('--room') }
  }, [bg, tone])
}

export function Story() {
  useSheet('#b8122a', 'dark')
  const [hello, ...rest] = FOUNDER.story
  return (
    <>
      <main>
        <article className="gutter relative bg-cherry pb-24 pt-32 text-white md:pb-36 md:pt-44">
          <h1 className="t-name max-w-[9em]">Rooted in coffee, growing for the future</h1>
          <div className="mt-16 grid gap-x-16 gap-y-12 md:grid-cols-12">
            <figure className="md:col-span-4">
              <img src={IMG.founder} alt="Muneer Bappu, smiling, in sunglasses, in front of green trees" width={500} height={540} className="h-auto w-52 rounded-[2.2rem] md:w-60" />
              <figcaption className="mt-5"><span className="font-display text-3xl font-bold leading-none">{FOUNDER.name}</span><br />{FOUNDER.role}</figcaption>
            </figure>
            <div className="max-w-[40rem] md:col-span-8">
              <p className="font-display text-[clamp(1.6rem,2.5vw,2.4rem)] font-bold leading-[1.15] tracking-[-.02em]">{hello}</p>
              {rest.map(p => <p key={p.slice(0, 20)} className="mt-6 text-[1.18rem]">{p}</p>)}
            </div>
          </div>
          <div className="mt-20 grid items-end gap-5 sm:grid-cols-12 md:mt-28">
            <img src={FILM.hands} width={706} height={875} alt="Hands holding green coffee beans above an open jute sack" className="h-auto w-full rounded-[2.5rem] sm:col-span-5" />
            <img src={FILM.cherries} width={814} height={1018} alt="A man letting fresh red coffee cherries fall from his hand in a green yard" className="aspect-[5/4] h-auto w-full rounded-[2.5rem] object-cover object-top sm:col-span-7" />
          </div>
        </article>
        <section className="relative grid text-ink md:grid-cols-2">
          <div className="bg-turmeric px-[max(20px,5vw)] py-20 md:py-28"><h2 className="t-big">Our mission</h2><p className="lead mt-6 max-w-[34rem]">{FOUNDER.mission}</p></div>
          <div className="bg-sky px-[max(20px,5vw)] py-20 md:py-28"><h2 className="t-big">Our vision</h2><p className="lead mt-6 max-w-[34rem]">{FOUNDER.vision}</p></div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export function Impressum() {
  useSheet('#e3f0ed', 'light')
  const Row = ({ t, children }: { t: string; children: React.ReactNode }) => <div className="grid gap-x-8 gap-y-1 border-t-2 border-ink/15 py-5 sm:grid-cols-[17rem_1fr]"><dt className="font-semibold">{t}</dt><dd>{children}</dd></div>
  return (
    <>
      <main className="gutter relative bg-mist pb-28 pt-36 text-ink md:pt-44">
        <h1 className="t-name">Impressum</h1>
        <dl className="mt-12 max-w-[56rem]">
          <Row t="Company">Welgart (haftungsbeschränkt)<br />Graben Str. 13<br />71063 Sindelfingen<br />Germany</Row>
          <Row t="Managing director">Muneer Karappan Makkantakath Ummer Bappu</Row>
          <Row t="Email"><a className="underline" href="mailto:mb@monsoonbeans.de">mb@monsoonbeans.de</a></Row>
          <Row t="Phone"><a className="underline" href="tel:+491786095061">+49 178 6095061</a></Row>
          <Row t="Commercial register">Amtsgericht Stuttgart, HRB 793134</Row>
          <Row t="VAT identification number">DE368423162</Row>
          <Row t="Responsible for content">Muneer Karappan Makkantakath Ummer Bappu<br />Graben Str. 13, 71063 Sindelfingen, Germany</Row>
        </dl>
      </main>
      <Footer />
    </>
  )
}
