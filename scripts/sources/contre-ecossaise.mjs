export default {
  id: 'contre-ecossaise',
  nom: 'Contre l’Écossaise',
  couleur: 'noirs',
  description: 'Quand les Blancs ouvrent avec d4, développer vite et contre-attaquer le centre.',
  notes: {
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5':
      'Notre Fou attaque le Cavalier d4 tout de suite et vise f2.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6':
      'Les Blancs échangent les Cavaliers. Attention, on ne reprend pas tout de suite !',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6':
      'Coup intermédiaire : on menace Dame prend f2 et mat. Les Blancs doivent défendre avant tout.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3':
      'Les Blancs défendent le Cavalier d4 avec le Fou.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6':
      'La Dame attaque d4 une deuxième fois et vise f2.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nb3': 'Le Cavalier recule en attaquant notre Fou.',
    'e4 e5 Nf3 Nc6 d4 exd4 Bc4': 'Gambit écossais : les Blancs laissent le pion pour sortir leurs pièces.',
    'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5': 'On garde le pion d4 avec le Fou et on vise f2.',
    'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3': 'Les Blancs veulent reprendre d4 avec un pion.',
    'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 Nf6':
      'On attaque e4 en se développant : on transpose dans une ligne italienne connue.',
    'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 Ng5':
      'Les Blancs attaquent f7 à deux. Cavalier h6 le défend.',
  },
  chapitres: [
    {
      id: 'cxd4',
      nom: '4.Cxd4 Fc5',
      description: 'Les Blancs reprennent le pion. Notre Fou attaque leur Cavalier d4 tout de suite.',
      base: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5',
      ensuite: {
        placement: 'Dame f6, Cavalier e7, petit roque, Fou c8 en e6, Tour en e8 ou d8.',
        plan: 'Mettre la pression sur le centre et f2. Après les échanges, une position saine et facile à jouer.',
        piege: 'Après Cavalier prend c6, Dame f6 menace le mat en f2 : ne pas reprendre trop vite.',
      },
      lignes: [
        { nom: '5.Cxc6 Df6 6.Dd2', coups: 'Nxc6 Qf6 Qd2 dxc6 Nc3 Be6 Na4 Rd8 Bd3 Bd4 O-O b5 Nc3 Ne7' },
        { nom: '5.Cxc6 Df6 6.De2', coups: 'Nxc6 Qf6 Qe2 bxc6 Nc3 Ne7 Be3 Bxe3 Qxe3 O-O O-O-O d6', aVerifier: 'Suite après 7.Cc3 peu jouée chez les maîtres : à vérifier.' },
        { nom: '5.Cxc6 Df6 6.Df3', coups: 'Nxc6 Qf6 Qf3 bxc6 Nd2 d6 Nb3 Bb6 a4 a5 Bd2 Qxf3 gxf3 Ne7' },
        { nom: '5.Fe3 Df6', coups: 'Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O d6 f3 O-O Nd2 d5' },
        { nom: '5.Cb3', coups: 'Nb3 Bb6 Nc3 Nf6 Qe2 O-O Bg5 h6 Bh4 a5 a4 Nd4 Qd3 Nxb3' },
        { nom: '5.Cf5', coups: 'Nf5 d5 Nxg7+ Kf8 Nh5 Qh4 Ng3 Nf6 Be2 dxe4 O-O h5 Be3' },
        { nom: '5.Fe3 Df6 6.Cb5', coups: 'Be3 Qf6 Nb5 Bxe3 fxe3 Qh4+ g3 Qd8 Qg4 g6 Qf4 d6 N1c3 a6' },
        { nom: '5.Cb3 Fb6 6.a4', coups: 'Nb3 Bb6 a4 a6 Nc3 d6 Nd5 Ba7 Be3 Bxe3 Nxe3 Nf6 Bd3 O-O' },
      ],
    },
    {
      id: 'gambit',
      nom: 'Gambit écossais : 4.Fc4',
      description: 'Les Blancs laissent le pion d4 pour attaquer f7. On répond avec Fou c5.',
      base: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5',
      ensuite: {
        placement: 'Cavalier f6, pion d6 ou d5, petit roque très vite, Fou c8 en e6 ou g4.',
        plan: 'Roquer, puis rendre le pion d4 si besoin pour casser le centre avec d5.',
        piege: 'Contre Cavalier g5, défendre f7 avec Cavalier h6. Ne jamais laisser f7 attaqué deux fois et défendu une fois.',
      },
      lignes: [
        { nom: '5.c3 Cf6 6.e5', coups: 'c3 Nf6 e5 d5 Bb5 Ne4 cxd4 Bb6 Nc3 O-O Be3 Bg4 h3 Bh5' },
        { nom: '5.c3 Cf6 6.cxd4', coups: 'c3 Nf6 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Na5 Qa4+ Nc6' },
        { nom: '5.c3 Cf6 6.O-O', coups: 'c3 Nf6 O-O Nxe4 cxd4 d5 dxc5 dxc4 Qe2 Qd3 Re1 f5 Nc3 O-O' },
        { nom: '5.O-O d6', coups: 'O-O d6 c3 Bg4 Qb3 Bxf3 Bxf7+ Kf8 gxf3 Nf6 Bc4 Qe8' },
        { nom: '5.Cg5 Ch6', coups: 'Ng5 Nh6 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+ g6 Qxc5 d5 O-O dxe4 c3 Qd6' },
        { nom: '5.c3 Cf6 6.b4', coups: 'c3 Nf6 b4 Bb6 e5 d5 exf6 dxc4 Qe2+ Be6 b5 Na5 fxg7 Rg8' },
        { nom: '5.c3 Cf6 6.cxd4 Fb4+ 7.Cbd2', coups: 'c3 Nf6 cxd4 Bb4+ Nbd2 Nxe4 d5 Ne7 O-O Nxd2 Nxd2 O-O a3 Ba5' },
        { nom: '5.c3 Cf6 6.e5 d5 7.Fe2', coups: 'c3 Nf6 e5 d5 Be2 Ne4 cxd4 Bb6 Nc3 O-O O-O Be6 Be3 f6' },
      ],
    },
  ],
};
