import Cat from '@/components/site/Cat'
import Section from '@/components/site/Section'
import { GithubCalendar } from '@/components/ui/github-calendar'

// A year of GitHub contributions as a graph, in the dot matrix, with the cat asleep on top of it.
export default function Activity() {
  return (
    <Section id="activity" label="Activity">
      <GithubCalendar username="alihahamed">
        <Cat className="absolute right-6 bottom-full z-10" />
      </GithubCalendar>
    </Section>
  )
}
