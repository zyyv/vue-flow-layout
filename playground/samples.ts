export type SampleArt = 'sun' | 'wave' | 'leaf' | 'arch' | 'steps' | 'ripple' | 'grid' | 'bloom' | 'orbit'

export interface SampleItem {
  id: number
  name: string
  art: SampleArt
  ratio: string
  bg: string
  fg: string
  accent: string
}

type SampleTemplate = Omit<SampleItem, 'id'>

const TEMPLATES: SampleTemplate[] = [
  {
    name: 'Solstice',
    art: 'sun',
    ratio: '4 / 5',
    bg: '#ffedbd',
    fg: '#995014',
    accent: '#e98122',
  },
  {
    name: 'Harbor',
    art: 'wave',
    ratio: '4 / 3',
    bg: '#973f2a',
    fg: '#fff3e1',
    accent: '#fff3bc',
  },
  {
    name: 'Grove',
    art: 'leaf',
    ratio: '3 / 4',
    bg: '#e2e7cb',
    fg: '#3f5635',
    accent: '#718347',
  },
  {
    name: 'Kiln',
    art: 'arch',
    ratio: '1 / 1',
    bg: '#ffdaca',
    fg: '#ae4528',
    accent: '#f47748',
  },
  {
    name: 'Quartz',
    art: 'steps',
    ratio: '5 / 4',
    bg: '#e4ded2',
    fg: '#2e2b25',
    accent: '#b76a4a',
  },
  {
    name: 'Mist',
    art: 'ripple',
    ratio: '3 / 4',
    bg: '#ebd5ba',
    fg: '#543c29',
    accent: '#f6f2e7',
  },
  {
    name: 'Meadow',
    art: 'grid',
    ratio: '4 / 5',
    bg: '#c8d7b5',
    fg: '#253a27',
    accent: '#557354',
  },
  {
    name: 'Walnut',
    art: 'bloom',
    ratio: '4 / 3',
    bg: '#57443a',
    fg: '#f1e7db',
    accent: '#e4b45c',
  },
  {
    name: 'Ember',
    art: 'orbit',
    ratio: '3 / 4',
    bg: '#23211e',
    fg: '#f1e9da',
    accent: '#e4572e',
  },
  {
    name: 'Fjord',
    art: 'wave',
    ratio: '1 / 1',
    bg: '#434c36',
    fg: '#faf3db',
    accent: '#d4dbac',
  },
  {
    name: 'Bloom',
    art: 'bloom',
    ratio: '4 / 5',
    bg: '#e8c7be',
    fg: '#3a201a',
    accent: '#b0462f',
  },
  {
    name: 'Slate',
    art: 'grid',
    ratio: '4 / 3',
    bg: '#768480',
    fg: '#f4f2ea',
    accent: '#1d2c27',
  },
]

export function makeSample(index: number): SampleItem {
  const template = TEMPLATES[index % TEMPLATES.length]
  const cycle = Math.floor(index / TEMPLATES.length)
  return {
    ...template,
    id: index + 1,
    name: cycle === 0
      ? template.name
      : `${template.name} ${cycle + 1}`,
  }
}

export function createSamples(count: number): SampleItem[] {
  return Array.from({ length: count }, (_, index) => makeSample(index))
}
