const TMDB = "https://image.tmdb.org/t/p/w342";

export type Movie = {
  id: string;
  title: string;
  year: number;
  genres: string[];
  duration: string;
  rating: number;
  posterUrl: string;
  overview: string;
};

export type CircleUser = {
  id: string;
  name: string;
  username: string;
  mutualFriends: number;
  inCircle: boolean;
};

export type Recommendation = {
  id: string;
  movie: Movie;
  recommender: CircleUser;
  comment: string;
  timeAgo: string;
  likes: number;
  isLiked: boolean;
};

export const MOCK_MOVIES: Movie[] = [
  {
    id: "m1",
    title: "Dune: Part Two",
    year: 2024,
    genres: ["Sci-Fi", "Aventura"],
    duration: "2h 46m",
    rating: 4.5,
    posterUrl: `${TMDB}/cdqLnri3NEGcmfnqwk2TSIYtddg.jpg`,
    overview: "Paul Atreides se une a los Fremen y busca venganza contra los conspiradores que destruyeron a su familia.",
  },
  {
    id: "m2",
    title: "Oppenheimer",
    year: 2023,
    genres: ["Biopic", "Drama"],
    duration: "3h 0m",
    rating: 4.5,
    posterUrl: `${TMDB}/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg`,
    overview: "La historia del físico J. Robert Oppenheimer y su papel en el desarrollo de la bomba atómica.",
  },
  {
    id: "m3",
    title: "Interstellar",
    year: 2014,
    genres: ["Sci-Fi", "Drama"],
    duration: "2h 49m",
    rating: 5,
    posterUrl: `${TMDB}/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg`,
    overview: "Un equipo de exploradores viaja a través de un agujero de gusano en el espacio para asegurar la supervivencia de la humanidad.",
  },
  {
    id: "m4",
    title: "The Dark Knight",
    year: 2008,
    genres: ["Acción", "Thriller"],
    duration: "2h 32m",
    rating: 5,
    posterUrl: `${TMDB}/qJ2tW6WMUDux911r6m7haRef0WH.jpg`,
    overview: "Batman enfrenta al Joker, un genio del crimen que busca sumir Gotham en el caos.",
  },
  {
    id: "m5",
    title: "Parasite",
    year: 2019,
    genres: ["Thriller", "Drama"],
    duration: "2h 12m",
    rating: 4.5,
    posterUrl: `${TMDB}/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg`,
    overview: "Una familia pobre se infiltra en la vida de una familia adinerada de Seúl.",
  },
  {
    id: "m6",
    title: "La La Land",
    year: 2016,
    genres: ["Musical", "Romance"],
    duration: "2h 8m",
    rating: 4,
    posterUrl: `${TMDB}/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg`,
    overview: "Un pianista de jazz y una aspirante a actriz se enamoran en Los Ángeles mientras persiguen sus sueños.",
  },
  {
    id: "m7",
    title: "Inception",
    year: 2010,
    genres: ["Sci-Fi", "Thriller"],
    duration: "2h 28m",
    rating: 4.5,
    posterUrl: `${TMDB}/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg`,
    overview: "Un ladrón que roba secretos corporativos a través de la tecnología de sueños compartidos recibe una tarea inversa.",
  },
  {
    id: "m8",
    title: "Whiplash",
    year: 2014,
    genres: ["Drama", "Música"],
    duration: "1h 47m",
    rating: 4.5,
    posterUrl: `${TMDB}/7fn624j5lj3xTme2SgiLCeuedmO.jpg`,
    overview: "Un joven baterista aspira a ser uno de los mejores mientras su exigente instructor lo lleva al límite.",
  },
];

export const CIRCLE_USERS: CircleUser[] = [
  { id: "u1", name: "Carlos M.", username: "carlosm", mutualFriends: 3, inCircle: true },
  { id: "u2", name: "Ana R.", username: "anar", mutualFriends: 5, inCircle: true },
  { id: "u3", name: "David P.", username: "davidp", mutualFriends: 2, inCircle: true },
  { id: "u4", name: "Laura G.", username: "laurag", mutualFriends: 4, inCircle: true },
  { id: "u5", name: "Marco T.", username: "marcot", mutualFriends: 1, inCircle: true },
];

export const SEARCH_USERS: CircleUser[] = [
  { id: "s1", name: "Sofía L.", username: "sofial", mutualFriends: 2, inCircle: false },
  { id: "s2", name: "Pablo V.", username: "pablov", mutualFriends: 0, inCircle: false },
  { id: "s3", name: "Elena M.", username: "elenam", mutualFriends: 3, inCircle: false },
  ...CIRCLE_USERS,
];

export const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: "r1",
    movie: MOCK_MOVIES[0],
    recommender: CIRCLE_USERS[0],
    comment: "Una obra maestra visual. Denis Villeneuve lo logró de nuevo — cada fotograma es un cuadro. Imprescindible en cine.",
    timeAgo: "hace 2h",
    likes: 12,
    isLiked: false,
  },
  {
    id: "r2",
    movie: MOCK_MOVIES[1],
    recommender: CIRCLE_USERS[1],
    comment: "Cillian Murphy da la actuación de su vida. Tres horas que pasan volando. Salí del cine sin palabras.",
    timeAgo: "hace 5h",
    likes: 8,
    isLiked: true,
  },
  {
    id: "r3",
    movie: MOCK_MOVIES[4],
    recommender: CIRCLE_USERS[2],
    comment: "El guión es perfecto, la dirección impecable. Bong Joon-ho es un genio absoluto. Ver cuanto antes.",
    timeAgo: "ayer",
    likes: 21,
    isLiked: false,
  },
  {
    id: "r4",
    movie: MOCK_MOVIES[5],
    recommender: CIRCLE_USERS[3],
    comment: "Me rompió el corazón de las formas más hermosas. Emma Stone y Ryan Gosling tienen una química increíble.",
    timeAgo: "hace 2 días",
    likes: 15,
    isLiked: false,
  },
  {
    id: "r5",
    movie: MOCK_MOVIES[6],
    recommender: CIRCLE_USERS[4],
    comment: "Sigue siendo la película de ciencia ficción más inteligente de los últimos 20 años. El final te deja pensando.",
    timeAgo: "hace 3 días",
    likes: 18,
    isLiked: false,
  },
];
