import Section from '@/components/site/Section'

// The end of the page, in place of a contact section and a footer: when he'll reply, and his email.
const EMAIL = 'aliahmedyus@gmail.com'

export default function SignOff() {
  return (
    <Section id="hi" label="Say hi">
      <p className="text-small text-muted lowercase">Replies within a day, usually much sooner.</p>
      <a href={`mailto:${EMAIL}`} className="mt-2 block w-fit text-name transition-opacity duration-150 hover:opacity-70">
        {EMAIL}
      </a>
    </Section>
  )
}
