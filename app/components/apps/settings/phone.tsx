'use client'

import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { List, Row } from '@/app/components/ui/list'
import { author } from '@/app/data/author'
import { openWindow } from '@/app/features/windows'
import { useDispatch } from '@/app/store'
import Image from 'next/image'
import { useState } from 'react'
import { type Section, SectionIcon, sections } from './sections'

export function PhoneSettings() {
  const dispatch = useDispatch()
  const [openSection, setOpenSection] = useState<Section | null>(null)

  return (
    <NavStack
      onBack={() => setOpenSection(null)}
      pages={[
        {
          key: 'settings',
          content: (
            <Screen title="Settings" titlePlace="large">
              <List>
                <Row
                  detail={author.role}
                  label={author.name}
                  labelClass="text-headline font-semibold"
                  leading={
                    <Image
                      alt=""
                      className="size-[60px] rounded-full object-cover"
                      draggable={false}
                      height={60}
                      src={author.photo}
                      width={60}
                    />
                  }
                  onPress={() => dispatch(openWindow('contact'))}
                />
              </List>
              <List>
                {sections.map((section) => (
                  <Row
                    key={section.title}
                    label={section.title}
                    leading={<SectionIcon section={section} />}
                    onPress={() => setOpenSection(section)}
                  />
                ))}
              </List>
            </Screen>
          ),
        },
        ...(openSection
          ? [
              {
                key: openSection.title,
                content: (
                  <Screen title={openSection.title}>
                    <div className="pt-2">{openSection.panel}</div>
                  </Screen>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}
