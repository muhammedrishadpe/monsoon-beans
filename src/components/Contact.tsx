import { useState } from 'react'
import { CONTACT, INTRO, LEGAL } from '../data'
import { Logo } from '../App'

export function Contact() {
  const [v, setV] = useState({ name: '', mail: '', text: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  const field = (k: keyof typeof v) => ({
    id: `c-${k}`, name: k, value: v[k], 'aria-invalid': !!err[k], 'aria-describedby': err[k] ? `e-${k}` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value }),
  })
  const Err = ({ k }: { k: string }) => (err[k] ? <p id={`e-${k}`} className="mt-2 font-semibold text-cherry">{err[k]}</p> : null)
  return (
    <section id="contact" data-cover="#e3f0ed" className="relative bg-mist text-ink">
      <div className="gutter grid gap-x-16 gap-y-14 py-24 md:py-36 wide:grid-cols-2">
        <div>
          <h2 className="t-name">Bean in touch</h2>
          <p className="lead mt-6 max-w-[28rem]">Have any questions? Write to us, or call the office nearest to you.</p>
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {CONTACT.places.map(p => (
              <address key={p.land} className="not-italic">
                <h3 className="t-mid mb-3">{p.land}</h3>
                {p.lines.map(l => <span key={l} className="block">{l}</span>)}
                <a className="link link-on mt-2 font-semibold" href={`tel:${p.phone.replace(/ /g, '')}`}>{p.phone}</a><br />
                <a className="link font-semibold" href={p.map}>Open in Google Maps</a>
              </address>
            ))}
          </div>
        </div>
        <form noValidate onSubmit={e => {
          e.preventDefault()
          const x: Record<string, string> = {}
          if (!v.name.trim()) x.name = 'Enter your name.'
          if (!/^\S+@\S+\.\S+$/.test(v.mail)) x.mail = 'Enter an email address such as name@example.com.'
          if (!v.text.trim()) x.text = 'Write a short message.'
          setErr(x)
          if (Object.keys(x).length) { document.getElementById(`c-${Object.keys(x)[0]}`)?.focus(); return }
          setSent(true)
          location.href = `mailto:${CONTACT.mail}?subject=${encodeURIComponent(`Message from ${v.name}`)}&body=${encodeURIComponent(`${v.text}\n\n${v.name}\n${v.mail}`)}`
        }} className="grid content-start gap-5 self-start">
          <div><label htmlFor="c-name" className="mb-1 block font-semibold">Name</label><input className="field" autoComplete="name" {...field('name')} /><Err k="name" /></div>
          <div><label htmlFor="c-mail" className="mb-1 block font-semibold">Email</label><input className="field" type="email" autoComplete="email" {...field('mail')} /><Err k="mail" /></div>
          <div><label htmlFor="c-text" className="mb-1 block font-semibold">Message</label><textarea className="field min-h-40" {...field('text')} /><Err k="text" /></div>
          <div><button className="btn" style={{ ['--b' as string]: '#b8122a' }}>Write the email</button></div>
          <p role="status">{sent ? <>Your mail app should open with the message ready to send. If it does not, write to <a className="font-semibold underline" href={`mailto:${CONTACT.mail}`}>{CONTACT.mail}</a>.</> : 'This opens your own mail app with the message filled in.'}</p>
        </form>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer data-cover="#0f2623" data-ink="dark" className="relative bg-ink text-white">
      <div className="gutter py-16 md:py-24">
        <Logo className="w-full" />
        <div className="mt-14 flex flex-wrap justify-between gap-x-16 gap-y-8">
          <p className="max-w-[27rem] text-white/85">{INTRO}</p>
          <nav className="flex flex-wrap gap-x-8 font-semibold" aria-label="Legal">
            <a className="link" href="#impressum">Impressum</a><a className="link" href={LEGAL.privacy}>Privacy policy</a><a className="link" href={LEGAL.cookies}>Cookie policy</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
