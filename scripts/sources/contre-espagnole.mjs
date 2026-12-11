export default {
  id: 'contre-espagnole',
  nom: 'Contre l’Espagnole',
  couleur: 'noirs',
  description: 'Face au Fou en b5, des positions solides et les réponses aux pièges connus.',
  notes: {
    'e4 e5 Nf3 Nc6 Bb5 a6':
      'On demande tout de suite au Fou de choisir : prendre le Cavalier ou reculer.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6': 'Variante d’échange : les Blancs donnent la paire de Fous.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6':
      'On reprend vers le centre : les lignes s’ouvrent pour nos Fous et notre Dame.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6':
      'Le pion f6 protège e5 solidement. Nos deux Fous seront forts plus tard.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5':
      'Les Blancs prennent e5, mais ce n’est pas un vrai gain de pion…',
    'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5 Qd4':
      'La Dame attaque le Cavalier e5 et le pion e4 en même temps : on reprend le pion.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4': 'Le Fou recule et garde la pression sur le Cavalier c6.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6': 'On développe et on attaque le pion e4.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7':
      'Espagnole fermée : le Fou se développe tranquillement et prépare le roque.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5':
      'On chasse le Fou pour qu’il ne cloue plus le Cavalier c6.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6':
      'Le pion d6 tient e5 et libère le Fou c8.',
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 d4':
      'Attention, piège de l’Arche de Noé : si les Blancs prennent mal en d4, notre pion c5 puis c4 enferme le Fou b3.',
  },
  chapitres: [
    {
      id: 'echange',
      nom: 'Variante d’échange : 4.Fxc6',
      description: 'Les Blancs échangent leur Fou contre le Cavalier c6. On garde la paire de Fous.',
      base: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6',
      ensuite: {
        placement: 'Pion f6 pour tenir e5, Fous en d6 et e6, Cavalier e7, petit roque ou grand roque.',
        plan: 'Garder les deux Fous et ouvrir le jeu : ils seront plus forts que les Cavaliers blancs.',
        piege: 'Si les Blancs prennent e5 tout de suite, Dame d4 reprend le pion.',
      },
      lignes: [
        { nom: '5.O-O f6 6.d4', coups: 'O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 Bg4 f3 Be6 Bf4 c4' },
        { nom: '5.O-O f6 6.d3', coups: 'O-O f6 d3 Bg4 Be3 Qd7 h3 Be6 Nc3 O-O-O Qe2', aVerifier: 'Fin de ligne peu jouée chez les maîtres : à vérifier.' },
        { nom: '5.O-O f6 6.d4 exd4 7.Cxd4 c5 8.Ce2', coups: 'O-O f6 d4 exd4 Nxd4 c5 Ne2 Qxd1 Rxd1 Bd7 Nbc3 O-O-O Be3 Re8' },
        { nom: '5.O-O f6 6.De2', coups: 'O-O f6 Qe2 Bd6 d4 exd4 Nxd4 c5 Nf5 Bxf5 exf5', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: '5.Cc3', coups: 'Nc3 f6 d4 exd4 Nxd4 c5 Nde2 Qxd1+ Nxd1 Be6 Bf4 O-O-O Ne3 Ne7' },
        { nom: '5.d4', coups: 'd4 exd4 Qxd4 Qxd4 Nxd4 Bd7 Be3 O-O-O Nd2 Ne7 O-O-O Ng6 f3' },
        { nom: 'Le piège 5.Cxe5', coups: 'Nxe5 Qd4 Nf3 Qxe4+ Qe2 Qxe2+ Kxe2 Bg4 d3 O-O-O Nbd2', aVerifier: 'Fin de ligne écrite à la main : à vérifier.' },
        { nom: '5.d3', coups: 'd3 Bd6 Nbd2 Ne7 Nc4 f6 d4 exd4 Nxd6+ Qxd6 Qxd4', aVerifier: 'Fin de ligne peu jouée chez les maîtres : à vérifier.' },
      ],
    },
    {
      id: 'fermee',
      nom: 'Espagnole fermée : 4.Fa4 Cf6 5.O-O Fe7',
      description: 'Le Fou recule. On joue solide : Fou e7, b5, d6 et roque.',
      base: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6',
      ensuite: {
        placement: 'Fou e7, pions b5 et d6, petit roque, Tour en e8, Cavalier c6 en a5 pour chasser le Fou b3.',
        plan: 'Tenir le pion e5, puis contre-attaquer à l’aile dame avec c5 et le Cavalier a5.',
        piege: 'L’Arche de Noé : un Fou blanc en b3 peut être enfermé par les pions c5 et c4.',
      },
      lignes: [
        { nom: '9.h3', coups: 'O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7' },
        { nom: '9.d4', coups: 'O-O Be7 Re1 b5 Bb3 d6 c3 O-O d4 Bg4 Be3 exd4 cxd4 Na5' },
        { nom: '9.d3', coups: 'O-O Be7 Re1 b5 Bb3 d6 c3 O-O d3 Na5 Bc2 c5 Nbd2 Nc6' },
        { nom: '8.a4', coups: 'O-O Be7 Re1 b5 Bb3 d6 a4 Bg4 c3 O-O h3 Bxf3 Qxf3 Na5' },
        { nom: '8.d4 (piège de l’Arche de Noé)', coups: 'O-O Be7 Re1 b5 Bb3 d6 d4 Nxd4 Nxd4 exd4 c3 dxc3 Nxc3 O-O' },
        { nom: '6.Fxc6 (échange retardé)', coups: 'O-O Be7 Bxc6 dxc6 d3 Nd7 Nbd2 O-O Nc4 f6 Nh4 Nc5 Nf5 Bxf5' },
        { nom: '6.d3', coups: 'O-O Be7 d3 b5 Bb3 d6 a4 Bd7 c3 O-O Bc2 Re8 Re1 h6' },
        { nom: '5.d3', coups: 'd3 d6 c3 g6 O-O Bg7 Re1 O-O Nbd2 b5 Bc2 Bb7 a4 b4' },
      ],
    },
  ],
};
