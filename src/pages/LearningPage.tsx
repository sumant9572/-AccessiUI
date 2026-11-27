import { Link, useParams } from 'react-router-dom'
import { LESSONS } from '../data/learning'
import { GlowCard } from '../components/animations/GlowCard'
import { StaggerContainer, StaggerItem } from '../components/animations/Motion'

export function LearningPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Learning Hub</p>
      <h1 className="mt-2 text-4xl font-semibold">Practice with intent</h1>
      <StaggerContainer className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((lesson) => (
          <StaggerItem key={lesson.slug}>
            <GlowCard className="group h-full">
              <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
                {lesson.level} · {lesson.minutes} min
              </p>
              <h2 className="mt-2 text-xl font-semibold">{lesson.title}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{lesson.summary}</p>
              <div className="mt-4 flex max-h-0 gap-3 overflow-hidden text-sm text-cyan-300 transition-all duration-300 group-hover:max-h-10">
                <Link to={`/learning/${lesson.slug}`}>Learn →</Link>
                <Link to="/simulator">Example →</Link>
                <Link to="/test/new">Test →</Link>
                <Link to="/contrast">Fix →</Link>
              </div>
            </GlowCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  )
}

export function LessonPage() {
  const { slug } = useParams()
  const lesson = LESSONS.find((l) => l.slug === slug)

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Lesson not found</h1>
        <Link to="/learning" className="mt-4 inline-block text-cyan-300">
          Back to hub
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/learning" className="text-sm text-cyan-300">
        ← Learning Hub
      </Link>
      <h1 className="mt-4 text-4xl font-semibold">{lesson.title}</h1>
      <p className="mt-3 text-[var(--muted)]">{lesson.summary}</p>
      <div className="mt-8 space-y-8">
        {lesson.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-semibold">{section.heading}</h2>
            <p className="mt-3 leading-relaxed text-[var(--muted)]">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  )
}
