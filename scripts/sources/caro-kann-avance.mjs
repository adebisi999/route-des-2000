export default {
  id: 'caro-kann-avance',
  nom: 'Caro-Kann, variante d’avance',
  couleur: 'blancs',
  description: 'Contre 1…c6, le pion e5 donne de l’espace et des chances d’attaque à l’aile roi.',
  notes: {
    'e4 c6 d4 d5 e5 Bf5':
      'Le Fou sort avant e6 : c’est l’idée de la Caro-Kann. Il ne sera pas enfermé.',
    'e4 c6 d4 d5 e5 Bf5 Nf3':
      'Système Short : développement simple, sans chercher la bagarre tout de suite.',
    'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2':
      'Le Fou se développe tranquillement et prépare le petit roque.',
    'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5':
      'Les Noirs attaquent notre pion d4, comme dans la française.',
    'e4 c6 d4 d5 e5 c5':
      'Les Noirs attaquent d4 tout de suite, en perdant un temps (le pion c a bougé deux fois).',
    'e4 c6 d4 d5 e5 c5 dxc5':
      'On prend : le pion noir disparaît et les Noirs devront travailler pour le reprendre.',
  },
  chapitres: [
    {
      id: 'ff5',
      nom: '3…Ff5 : système Short',
      description: 'Le Fou noir sort en f5. On joue simple : Cavalier f3, Fou e2, roque.',
      base: 'e4 c6 d4 d5 e5 Bf5 Nf3',
      ensuite: {
        placement: 'Cavalier f3, Fou e2, petit roque, Fou c1 en e3, Cavalier b1 en d2. Pion c3 si d4 est attaqué.',
        plan: 'Garder le pion e5, puis pousser c4 ou attaquer à l’aile roi avec le Cavalier h4 contre le Fou f5.',
        piege: 'Le Fou f5 peut être chassé : Cavalier h4 menace de l’échanger, ce qui affaiblit les cases blanches noires.',
      },
      lignes: [
        { nom: '4…e6 5.Fe2 c5', coups: 'e6 Be2 c5 Be3 cxd4 Nxd4 Ne7 Nd2 Nbc6 N2f3 Be4 O-O Ng6 Nxc6' },
        { nom: '4…e6 5.Fe2 Cd7', coups: 'e6 Be2 Nd7 O-O Ne7 Nbd2 h6 Nb3 g5 a4 Bg7 a5 Qc7 Bd2' },
        { nom: '4…e6 5.Fe2 Ce7', coups: 'e6 Be2 Ne7 O-O c5 c4 Nbc6 dxc5 d4 Qb3 Qd7 Rd1 Ng6 Nc3' },
        { nom: '4…e6 5.Fe2 h6', coups: 'e6 Be2 h6 O-O Ne7 Nbd2 Nd7 Nb3 g5 a4 Bg7 a5 Qc7 Bd2' },
        { nom: '4…e6 5.Fe2 Fb4+', coups: 'e6 Be2 Bb4+ c3 Ba5 O-O Nd7 Nbd2 Bc7 Re1 h6 Nf1 Ne7 Ng3' },
        { nom: '4…e6 5.Fe2 Fg6', coups: 'e6 Be2 Bg6 O-O Ne7 Nbd2 Nf5 Nb3 Nd7 Bd2 Be7 g4 Nh4 Nxh4' },
        { nom: '4…e6 5.Fe2 c5 6.Fe3 Db6', coups: 'e6 Be2 c5 Be3 Qb6 Nc3 Nc6 O-O Qxb2 Qe1 cxd4 Bxd4 Nxd4 Nxd4' },
        { nom: '4…h6', coups: 'h6 Be2 e6 O-O Ne7 Nbd2 Nd7 Nb3 g5 a4 Bg7 a5 Qc7 Bd2' },
      ],
    },
    {
      id: 'c5',
      nom: '3…c5 et les autres coups',
      description: 'Les Noirs attaquent d4 avec c5, ou jouent un autre plan.',
      base: 'e4 c6 d4 d5 e5',
      ensuite: {
        placement: 'Cavalier f3, Fou f1 actif (b5, d3 ou e2), petit roque. Garder le pion e5.',
        plan: 'Si on a pris en c5, garder le pion le plus longtemps possible ou le rendre contre un avantage de développement.',
        piege: 'Contre le Fou g4, h3 demande tout de suite au Fou de choisir : prendre le Cavalier ou reculer.',
      },
      lignes: [
        { nom: '3…c5 4.dxc5 e6', coups: 'c5 dxc5 e6 a3 Bxc5 b4 Be7 Nf3 a5 b5 Nd7 c4 Qc7 Bf4 dxc4 Nbd2' },
        { nom: '3…c5 4.dxc5 Cc6', coups: 'c5 dxc5 Nc6 Bb5 e6 Be3 Ne7 c3 Bd7 Bxc6 Bxc6 Nf3 Nf5 Bd4 Nxd4 Qxd4' },
        { nom: '3…c5 4.dxc5 e6 5.a3 Cc6', coups: 'c5 dxc5 e6 a3 Nc6 Nf3 Bxc5 b4 Bb6 Bb2 Nge7 Bd3 Ng6 O-O O-O Re1' },
        { nom: '3…g6', coups: 'g6 c4 Bg7 Nc3 Nh6 h3 O-O Nf3 f6 Be2 Nf7 O-O fxe5 dxe5', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: '3…c5 4.dxc5 Cc6 5.Fb5 Da5+', coups: 'c5 dxc5 Nc6 Bb5 Qa5+ Nc3 e6 Be3 Bd7 Bxc6 Bxc6 Nf3 Bxc5 Bxc5 Qxc5 Qd4' },
        { nom: '3…Ca6', coups: 'Na6 c3 Nc7 Bd3 g6 Ne2 h5 Nd2 Nh6 Nf1 Bf5 Bxh6 Bxh6 Bxf5 gxf5 Nfg3' },
        { nom: '3…Db6', coups: 'Qb6 Nc3 Bf5 Nf3 e6 Be2 Nd7 O-O Ne7 b3 Bg4 Na4 Qc7 c4 Nb6 Nb2' },
        { nom: '3…c5 4.dxc5 e6 5.a3 Cd7', coups: 'c5 dxc5 e6 a3 Nd7 Nf3 Bxc5 Bd3 f6 b4 Be7 Bb2 a5 c4 fxe5 O-O' },
      ],
    },
  ],
};
