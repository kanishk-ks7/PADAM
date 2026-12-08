export const VALID_MOVIES = [
  { id: 'interstellar', title: 'Interstellar' },
  { id: 'inception', title: 'Inception' },
  { id: 'the-dark-knight', title: 'The Dark Knight' },
  { id: 'parasite', title: 'Parasite' },
  { id: 'the-prestige', title: 'The Prestige' },
  { id: 'fight-club', title: 'Fight Club' },
  { id: 'the-shawshank-redemption', title: 'The Shawshank Redemption' },
  { id: 'the-godfather', title: 'The Godfather' },
  { id: 'dune-part-two', title: 'Dune: Part Two' },
  { id: 'whiplash', title: 'Whiplash' },
  { id: 'oppenheimer', title: 'Oppenheimer' },
  { id: 'blade-runner-2049', title: 'Blade Runner 2049' },
  { id: 'across-the-spider-verse', title: 'Spider-Man: Across the Spider-Verse' },
  { id: 'la-la-land', title: 'La La Land' },
  { id: 'eternal-sunshine', title: 'Eternal Sunshine of the Spotless Mind' },
  { id: 'the-grand-budapest-hotel', title: 'The Grand Budapest Hotel' },
];

export const VALID_MOVIE_IDS = new Set(VALID_MOVIES.map((m) => m.id));

export const MOVIE_TITLE_BY_ID = Object.fromEntries(
  VALID_MOVIES.map((m) => [m.id, m.title])
);
