export default {
  id: 'contre-italienne',
  nom: 'Contre la Partie italienne',
  couleur: 'noirs',
  description: 'Avec 1…e5, tenir face au Fou en c4 et éviter les pièges sur f7.',
  notes: {
    'e4 e5 Nf3 Nc6 Bc4 Bc5':
      'Notre Fou sort sur la meilleure diagonale : il vise f2, le point faible des Blancs.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3': 'Les Blancs préparent d4 pour prendre le centre.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6':
      'On attaque le pion e4 en se développant. Le Roi pourra roquer bientôt.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4': 'Les Blancs ouvrent le centre.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4':
      'On prend : le pion e5 ne pouvait pas rester, et le Fou c5 serait gêné.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4':
      'Échec : le Fou se met à l’abri avec gain de temps.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Bxd2':
      'On échange les Fous : moins de pièces blanches pour attaquer notre Roi.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Bxd2 Nbxd2 d5':
      'Le coup clé ! On casse le centre blanc et on coupe la diagonale du Fou c4 vers f7.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Nc3 Nxe4':
      'On prend le pion e4 : c’est l’attaque Møller, très tranchante. Il faut connaître la suite.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5':
      'Les Blancs chassent notre Cavalier au lieu de reprendre.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5 d5':
      'La bonne réponse : on attaque le Fou c4 et on gagne de la place au centre.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3':
      'Les Blancs jouent lentement (Giuoco Pianissimo) : on peut se développer tranquillement.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 d3':
      'Les Blancs jouent lentement : pas de danger immédiat.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O':
      'Les Blancs roquent : ils préparent c3 et d4 ou un pion en d3.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4': 'Le gambit Évans : les Blancs offrent un pion.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4': 'On prend le pion : c’est la façon la plus simple de jouer.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 d4':
      'Les Blancs ouvrent le centre tout de suite, sans préparer avec c3.',
  },
  chapitres: [
    {
      id: 'c3',
      nom: 'Contre 4.c3',
      description: 'Les Blancs veulent d4. On attaque e4 avec le Cavalier puis on répond au centre.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6',
      ensuite: {
        placement: 'Roque vite. Cavaliers c6 et f6 (ou d5), Fou c8 en e6 ou g4, Tour en e8.',
        plan: 'Contre le centre blanc, frapper avec d5 dès que possible. Après l’échange, les pions isolés blancs sont des cibles.',
        piege: 'Toujours vérifier f7 : Cavalier g5 + Fou c4 l’attaquent à deux. d5 coupe le Fou.',
      },
      lignes: [
        { nom: '5.d4 exd4 6.cxd4 Fb4+ 7.Fd2', coups: 'd4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Na5 Qa4+ Nc6' },
        { nom: 'Attaque Møller (7.Cc3)', coups: 'd4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6', aVerifier: 'Attaque Møller : ligne très théorique, à revoir sur l’explorateur Lichess.' },
        { nom: '5.d4 exd4 6.e5', coups: 'd4 exd4 e5 d5 Bb5 Ne4 cxd4 Bb6 Nc3 O-O Be3 Bg4 h3 Bh5' },
        { nom: '5.d4 exd4 6.O-O', coups: 'd4 exd4 O-O Nxe4 cxd4 d5 dxc5 dxc4 Qe2 Qd3 Re1 f5 Nc3 O-O' },
        { nom: 'Giuoco Pianissimo (5.d3)', coups: 'd3 d6 O-O O-O Re1 a5 h3 h6 Nbd2 Be6 Bb5 Qb8 Nf1 Qa7' },
        { nom: '5.b4', coups: 'b4 Bb6 d3 d6 a4 a5 b5 Ne7 O-O O-O Nbd2 Ng6 Bb3 c6' },
        { nom: '5.O-O', coups: 'O-O Nxe4 d4 d5 dxc5 dxc4 Qxd8+ Kxd8 Rd1+ Ke7 Be3', aVerifier: 'Fin de ligne (après 8.Dxd8+) écrite à la main : à vérifier.' },
        { nom: '5.d4 exd4 6.cxd4 Fb4+ 7.Rf1', coups: 'd4 exd4 cxd4 Bb4+ Kf1 d5 exd5 Nxd5 Nc3 Nxc3 bxc3 Be7', aVerifier: 'Fin de ligne (après 9.Cc3) écrite à la main : à vérifier.' },
      ],
    },
    {
      id: 'autres',
      nom: 'Contre 4.d3, le roque et les autres',
      description: 'Les Blancs jouent lentement ou tentent un coup surprise.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Bc5',
      ensuite: {
        placement: 'Cavalier f6, pion d6, petit roque, Fou c8 en e6 ou g4, pion a6 pour garder le Fou c5.',
        plan: 'Se développer sans se presser. Plus tard, d5 ou f5 pour prendre l’initiative.',
        piege: 'Contre Cavalier g5 sur f7 : ne pas paniquer, roquer ou jouer h6 au bon moment.',
      },
      lignes: [
        { nom: '4.d3 Cf6 5.O-O', coups: 'd3 Nf6 O-O d6 c3 O-O Re1 a5 h3 h6 Nbd2 Be6 Bb5 Qb8 Nf1 Qa7' },
        { nom: '4.d3 Cf6 5.Cc3', coups: 'd3 Nf6 Nc3 d6 Bg5 h6 Bxf6 Qxf6 Nd5 Qd8 c3 a6 d4 Ba7 dxe5 Nxe5' },
        { nom: '4.d3 Cf6 5.Fg5', coups: 'd3 Nf6 Bg5 h6 Bh4 d6 c3 a6 Nbd2 Ba7 O-O g5 Bg3 O-O a4 Nh7' },
        { nom: '4.O-O Cf6 5.d4', coups: 'O-O Nf6 d4 Bxd4 Nxd4 Nxd4 f4 d6 fxe5 dxe5 Bg5 Qe7 Na3 Rg8 Kh1 Bd7' },
        { nom: '4.O-O Cf6 5.Te1', coups: 'O-O Nf6 Re1 O-O d3 d6 c3 a5 h3 h6 Nbd2 Be6 Bb5 Qb8 Nf1 Qa7' },
        { nom: '4.Cc3 Cf6', coups: 'Nc3 Nf6 d3 d6 Bg5 h6 Bxf6 Qxf6 Nd5 Qd8 c3 a6 d4 Ba7 dxe5 Nxe5' },
        { nom: 'Gambit Évans (4.b4)', coups: 'b4 Bxb4 c3 Ba5 d4 d6 Qb3 Qd7 O-O Bb6 Nbd2 Na5 Qc2 Ne7 dxe5 Ng6' },
        { nom: '4.d4', coups: 'd4 Nxd4 Be3 Qf6 Bxd4 exd4 e5 Qh6 Nbd2 Ne7 Ne4 d6 exd6 cxd6 Nxd4 O-O' },
      ],
    },
  ],
};
