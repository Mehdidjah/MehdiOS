'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import {
  SidebarMessage,
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import { author } from '@/app/data/author'
import { openWindow } from '@/app/features/windows'
import { useDispatch } from '@/app/store'
import { ToolbarTitle } from 'glisse'
import Image from 'next/image'
import { useState } from 'react'
import { SectionIcon, sections } from './sections'

export function Settings() {
  const dispatch = useDispatch()
  const [activeSection, setActiveSection] = useState(sections[0])
  const [query, setQuery] = useState('')
  const visibleSections = sections.filter(({ title }) =>
    title.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <WindowLayout
      sidebar={
        <WindowSidebar
          label="Settings sections"
          search={{ label: 'Search settings', onChange: setQuery, query }}
        >
          {!query && (
            <SidebarSection>
              <SidebarRow
                detail={author.role}
                icon={
                  <Image
                    alt=""
                    className="size-[34px] shrink-0 rounded-full object-cover"
                    draggable={false}
                    height={34}
                    src={author.photo}
                    width={34}
                  />
                }
                label={author.name}
                onSelect={() => dispatch(openWindow('contact'))}
              />
            </SidebarSection>
          )}
          {visibleSections.length > 0 ? (
            <SidebarSection>
              {visibleSections.map((section) => (
                <SidebarRow
                  icon={<SectionIcon section={section} />}
                  isActive={section === activeSection}
                  key={section.title}
                  label={section.title}
                  onSelect={() => setActiveSection(section)}
                />
              ))}
            </SidebarSection>
          ) : (
            <SidebarMessage>No settings found</SidebarMessage>
          )}
        </WindowSidebar>
      }
      toolbar={[<ToolbarTitle key="title" title={activeSection.title} />]}
    >
      <ScrollView className="px-6 pb-6" key={activeSection.title}>
        <div className="mx-auto max-w-[520px] pt-1">{activeSection.panel}</div>
      </ScrollView>
    </WindowLayout>
  )
}
