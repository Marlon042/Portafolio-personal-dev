import ContactSection from '@/components/Contact/ContactSection'
import Hero from '@/components/Hero/Hero'
import ProjectsAccordion from '@/components/Projects/ProjectsAccordion'
import DynamicAccordion from '@/components/DynamicAccordion'
import Skills from '@/components/Skills/Skills'
import ScrollProgressBar from '@/components/ScrollProgressBar'
import StudyPlanSection from '@/components/StudyPlanSection'
import GitHubActivitySection from '@/components/GitHubActivity/GitHubActivitySection'

export default async function Home() {
  return (
    <main>
      <ScrollProgressBar />
      <Hero />
      <Skills />
      <div className="mx-auto my-8 max-w-[1200px] px-4 md:my-[3.75rem]">
        <ProjectsAccordion />
        <GitHubActivitySection />
        <DynamicAccordion identifier="services" />
        <DynamicAccordion identifier="support" />
        <StudyPlanSection />
        <ContactSection />
      </div>
    </main>
  )
}
