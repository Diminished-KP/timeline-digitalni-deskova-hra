import type { DatePrecision, HistoricalCard } from '../types/game'
import { historicalCards } from './historicalCards'
import { coldWarCards } from './sets/coldWar'
import { inventionCards } from './sets/inventions'
import { nineteenthCenturyCards } from './sets/nineteenthCentury'
import { secondWorldWarCards } from './sets/secondWorldWar'

export interface CardSet {
  id: string
  name: string
  years?: string
  datePrecision?: DatePrecision
  cards: readonly HistoricalCard[]
}

interface ThemedCardSet extends Omit<CardSet, 'cards'> {
  originalCards: readonly HistoricalCard[]
  newCards: readonly HistoricalCard[]
}

function originalCardsById(...ids: string[]): HistoricalCard[] {
  return historicalCards.filter((card) => ids.includes(card.id))
}

const themedSets: readonly ThemedCardSet[] = [
  {
    id: 'wwii',
    name: 'Druhá světová válka',
    years: '1939–1945',
    datePrecision: 'day',
    originalCards: originalCardsById('world-war-two', 'pearl-harbor', 'd-day', 'un', 'eniac'),
    newCards: secondWorldWarCards,
  },
  {
    id: 'cold-war',
    name: 'Studená válka',
    years: '1945–1991',
    originalCards: originalCardsById(
      'un', 'india-independence', 'israel-founded', 'nato', 'warsaw-pact',
      'sputnik', 'first-human-spaceflight', 'cuban-missile-crisis', 'kennedy-assassination',
      'prague-spring', 'moon', 'arpanet', 'oil-crisis', 'vietnam-war-end', 'chernobyl',
      'berlin-wall', 'velvet-revolution', 'mandela-released', 'soviet-union-dissolution',
    ),
    newCards: coldWarCards,
  },
  {
    id: 'nineteenth-century',
    name: '19. století',
    years: '1801–1900',
    originalCards: historicalCards.filter(({ year }) => year >= 1801 && year <= 1900),
    newCards: nineteenthCenturyCards,
  },
  {
    id: 'inventions',
    name: 'Vynálezy a technologie',
    originalCards: originalCardsById(
      'gutenberg', 'newcomen-engine', 'steam-engine', 'montgolfier-balloon',
      'railway', 'first-photograph', 'electric-telegraph', 'telephone',
      'phonograph', 'light-bulb', 'cinema', 'wright', 'ford-model-t',
      'first-radio-broadcast', 'television-demo', 'turing-machine', 'eniac',
      'first-laser', 'arpanet', 'intel-4004', 'ibm-pc', 'world-wide-web', 'iphone',
    ),
    newCards: inventionCards,
  },
]

export const allCards: readonly HistoricalCard[] = [
  ...historicalCards,
  ...themedSets.flatMap(({ newCards }) => newCards),
]

export const cardSets: readonly CardSet[] = [
  { id: 'all', name: 'Všechny karty', cards: allCards },
  ...themedSets.map(({ originalCards, newCards, ...set }) => ({ ...set, cards: [...originalCards, ...newCards] })),
]
