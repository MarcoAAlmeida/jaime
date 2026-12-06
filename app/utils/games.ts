// add-games-gallery — every game jaime.stream serves, newest first (the order the page shows).
// Each game is a static build in its own folder under public/ (built in the boterie studio).
// A game is updated in place; when a newer game replaces it, mark it 'retired' and keep it here.

export type GameStatus = 'playable' | 'in-progress' | 'retired' | 'coming-soon'

export interface Game {
  id: string
  title: string
  /** where the game is served; absent while it is coming soon */
  url?: string
  /** the day work on it started (YYYY-MM-DD) */
  started: string
  /** one or two lines: what this game tried */
  description: string
  status: GameStatus
  /** image under public/game-thumbs/ (not public/games/: a folder there would shadow the /games page) */
  thumbnail: string
  /** how it is played */
  controls: string
}

export const GAMES: Game[] = [
  {
    id: 'last-fare',
    title: 'A Última Corrida (The Last Fare)',
    url: '/last-fare/',
    started: '2026-12-06',
    description: 'A pulp noir playable novel, episode 1: Dalva, a reporter out of work driving a night cab, takes a passenger with a humming suitcase. Placeholder pictures for now; the music and sound are in.',
    status: 'in-progress',
    thumbnail: '/game-thumbs/last-fare.png',
    controls: 'Tap or click; Portuguese only for now',
  },
  {
    id: 'pet-chase',
    title: 'pet-chase',
    url: '/pet-chase/',
    started: '2026-12-05',
    description: 'A homage to the classic store chase: you are the hippo shopkeeper, and the computer plays the hamster racing for the door. The rules run as a pure step function, ready for online play later.',
    status: 'in-progress',
    thumbnail: '/game-thumbs/pet-chase.png',
    controls: 'Phone or keyboard',
  },
  {
    id: 'atelier-room',
    title: "Tia's Atelier Room",
    url: '/atelier-room/',
    started: '2026-12-04',
    description: 'Free movement: walk, run, jump and wall-slide both ways through a long room from a Tiled map, with touch controls in a drawer band under the room.',
    status: 'playable',
    thumbnail: '/game-thumbs/atelier-room.png',
    controls: 'Phone or keyboard',
  },
  {
    id: 'atelier',
    title: "Tia's Atelier (runner)",
    url: '/atelier/',
    started: '2026-12-04',
    description: 'The first game with sprites from our own pipeline (generated poses, animated clips, pixelized): Tia runs on her own, you tap to jump and collect buttons.',
    status: 'playable',
    thumbnail: '/game-thumbs/atelier.png',
    controls: 'Phone or keyboard',
  },
  {
    id: 'hub',
    title: 'The hub',
    url: '/hub/',
    started: '2026-11-23',
    description: 'A top-down neighbourhood where the gang lives: walk between places and talk to their hosts. The planned front door to everything else.',
    status: 'in-progress',
    thumbnail: '/game-thumbs/hub.png',
    controls: 'Phone or keyboard',
  },
  {
    id: 'jah-platformer',
    title: "jah's platformer",
    url: '/jah-platformer/',
    started: '2026-11-22',
    description: 'The first experiment: jah runs, jumps and dashes through a side-scrolling level, with Strudel music and a live tuning panel.',
    status: 'playable',
    thumbnail: '/game-thumbs/jah-platformer.png',
    controls: 'Desktop keyboard',
  },
]
