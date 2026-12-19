// The games on the homepage: the same list, in the same order, as
// games.jaime.stream. That one lives in jaime-games (app/utils/games.ts);
// when a game changes there, change it here too.

export interface Game {
  title: string
  /** a path for the older games, which jaime.stream still serves */
  url: string
  about: string
  /** how it is played: players, devices, language */
  how: string
  status?: 'In progress' | 'Preview'
  /** image under public/game-thumbs/ (not public/games/: a folder there would shadow the /games redirect) */
  thumbnail: string
}

export const GAMES: Game[] = [
  {
    title: 'Dotrioska',
    url: 'https://games.jaime.stream/dotrioska',
    about: 'Fly, shoot and blast through a mine inside a spinning doll. Find the keys, then the big shaft.',
    how: '1 player · phone held sideways, or keyboard',
    status: 'Preview',
    thumbnail: '/game-thumbs/dotrioska.webp'
  },
  {
    title: 'Two Dots Drop',
    url: 'https://games.jaime.stream/two-dots-drop',
    about: 'Race a friend down the shaft. Bump them into the spikes and blow up their ledge with TNT.',
    how: '2 players online · phones held upright, or keyboard',
    thumbnail: '/game-thumbs/two-dots-drop.webp'
  },
  {
    title: 'One Dot Drop',
    url: 'https://games.jaime.stream/dots-drop',
    about: 'Fall down the shaft as deep as you can. Your rocket slows you down, but the fuel runs out fast.',
    how: '1 player · phone held upright, or keyboard',
    thumbnail: '/game-thumbs/dots-drop.webp'
  },
  {
    title: 'Swipes',
    url: 'https://games.jaime.stream/swipes',
    about: 'Two thumbs, no buttons. Swipe to run, tap to hop, and rocket up to the high ledges after the circle.',
    how: '1 player · phone or keyboard',
    status: 'In progress',
    thumbnail: '/game-thumbs/swipes.webp'
  },
  {
    title: 'Dots Chase',
    url: 'https://games.jaime.stream/dots-chase',
    about: 'The square has 45 seconds to touch the circle. Then you swap. Share the QR code and play from two screens.',
    how: '2 players online · phone or desktop',
    thumbnail: '/game-thumbs/dots-chase.webp'
  },
  {
    title: 'Naval Battle',
    url: 'https://games.jaime.stream/naval-battle',
    about: 'Hide your fleet, then hunt for theirs. Share the QR code and play from two screens.',
    how: '2 players online · phone or desktop',
    thumbnail: '/game-thumbs/naval-battle.webp'
  },
  {
    title: 'Tic-Tac-Toe',
    url: 'https://games.jaime.stream/tic-tac-toe',
    about: 'Start a match, share the QR code and play from two screens.',
    how: '2 players online · phone or desktop',
    thumbnail: '/game-thumbs/tic-tac-toe.webp'
  },
  {
    title: 'A Última Corrida (The Last Fare)',
    url: '/last-fare/',
    about: 'A pulp noir story. Dalva drives a night cab, and tonight\'s passenger has a humming suitcase.',
    how: '1 player · tap or click · in Portuguese',
    status: 'In progress',
    thumbnail: '/game-thumbs/last-fare.png'
  },
  {
    title: 'pet-chase',
    url: '/pet-chase/',
    about: 'The hamster is racing for the door. Catch him with the net before he gets out.',
    how: '1 player · phone or keyboard',
    status: 'In progress',
    thumbnail: '/game-thumbs/pet-chase.png'
  },
  {
    title: 'Tia\'s Atelier Room',
    url: '/atelier-room/',
    about: 'Thimble-sized Tia explores her sewing room. Walk, jump and slide down walls to find the buttons.',
    how: '1 player · phone or keyboard',
    thumbnail: '/game-thumbs/atelier-room.png'
  },
  {
    title: 'Tia\'s Atelier (runner)',
    url: '/atelier/',
    about: 'Tia runs on her own. Tap to jump and collect the buttons.',
    how: '1 player · phone or keyboard',
    thumbnail: '/game-thumbs/atelier.png'
  },
  {
    title: 'The hub',
    url: '/hub/',
    about: 'Walk around the neighbourhood and talk to the gang who lives there.',
    how: '1 player · phone or keyboard',
    status: 'In progress',
    thumbnail: '/game-thumbs/hub.png'
  },
  {
    title: 'jah\'s platformer',
    url: '/jah-platformer/',
    about: 'Run, jump and dash with jah, with live Strudel music.',
    how: '1 player · desktop keyboard',
    thumbnail: '/game-thumbs/jah-platformer.png'
  }
]
