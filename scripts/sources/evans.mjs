export default {
  id: 'evans',
  nom: 'Gambit Évans',
  couleur: 'blancs',
  description: 'Dans l’italienne, le pion b4 est offert pour gagner du temps et ouvrir le jeu.',
  notes: {
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4':
      'Le gambit Évans : on offre le pion b4. Si le Fou le prend, on jouera c3 avec gain de temps, puis d4.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4':
      'Les Noirs acceptent : ils ont un pion de plus, mais leur Fou va devoir bouger encore.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3':
      'Le pion chasse le Fou et prépare d4. C’est tout le sens du gambit : gagner du temps.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5':
      'La retraite la plus jouée : le Fou garde un œil sur c3 et sur le Roi blanc.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4':
      'Le centre s’ouvre : nos pièces sortent plus vite que les pièces noires.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7':
      'Retraite solide (idée de Lasker) : le Fou défend le Roi noir.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6':
      'Gambit refusé : les Noirs ne prennent pas et gardent leur Fou sur la belle diagonale.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4':
      'On menace a5 pour enfermer le Fou noir : les Noirs doivent réagir.',
  },
  chapitres: [
    {
      id: 'accepte',
      nom: 'Gambit accepté : 4…Fxb4 5.c3',
      description: 'Les Noirs prennent le pion. On chasse le Fou avec c3 et on ouvre le centre avec d4.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3',
      ensuite: {
        placement: 'Roque, Dame en b3 pour viser f7, Fou c1 en a3 ou b2, Tour en d1 ou e1.',
        plan: 'Le pion en moins se paie par l’attaque : ouvrir le centre et viser le Roi noir avant qu’il soit à l’abri.',
        piege: 'La batterie Dame b3 + Fou c4 contre f7 gagne souvent du matériel si les Noirs roquent trop tard.',
      },
      lignes: [
        { nom: '5…Fa5 6.d4 d6', coups: 'Ba5 d4 d6 Qb3 Qd7 O-O Bb6 Nbd2 Na5 Qc2 Ne7 dxe5' },
        { nom: '5…Fa5 6.d4 exd4', coups: 'Ba5 d4 exd4 O-O Nge7 Ng5 d5 exd5 Ne5 Qxd4 f6 Re1' },
        { nom: '5…Fa5 6.d4 Fb6', coups: 'Ba5 d4 Bb6 O-O d6 dxe5 dxe5 Qxd8+ Nxd8 Nxe5 Be6' },
        { nom: '5…Fa5 6.d4 exd4 7.O-O Cf6', coups: 'Ba5 d4 exd4 O-O Nf6 Ba3 d6 e5 Ne4 exd6 cxd6 Qe2' },
        { nom: '5…Fe7 6.d4 Ca5', coups: 'Be7 d4 Na5 Be2 d6 Qa4+ c6 dxe5 dxe5 Nxe5 Nf6 O-O' },
        { nom: '5…Fe7 6.d4 d6', coups: 'Be7 d4 d6 Qb3 Na5 Bxf7+ Kf8 Qa4 Kxf7 Qxa5 exd4 cxd4' },
        { nom: '5…Fc5', coups: 'Bc5 d4 exd4 O-O d6 cxd4 Bb6 Nc3 Na5 Bd3 Ne7 h3' },
        { nom: '5…Fd6', coups: 'Bd6 d4 Nf6 O-O O-O Re1 h6 Nbd2 Re8 Qb3 Qe7 Bd3' },
      ],
    },
    {
      id: 'refuse',
      nom: 'Gambit refusé et défenses moins jouées',
      description: 'Les Noirs refusent le pion avec 4…Fb6, ou l’acceptent avec une suite moins connue.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4',
      ensuite: {
        placement: 'Petit roque, pions c3 et d4 si possible, Cavalier b1 en d2 ou c3.',
        plan: 'On a gagné de l’espace à l’aile dame : en profiter avec a4-a5, et garder l’œil sur f7.',
        piege: 'Si le Fou b6 reste sans case, a4-a5 peut le capturer.',
      },
      lignes: [
        { nom: '4…Fb6 5.a4 a6', coups: 'Bb6 a4 a6 Nc3 Nf6 Nd5 Nxd5 exd5 Nd4 a5 Ba7 d6 cxd6' },
        { nom: '4…Fb6 5.a4 a5', coups: 'Bb6 a4 a5 b5 Nd4 Nxd4 Bxd4 c3 Bb6 d4 Qe7 O-O Nf6' },
        { nom: '4…Fb6 5.a4 a6 6.Cc3 d6', coups: 'Bb6 a4 a6 Nc3 d6 Nd5 Ba7 d3 h6 c3 Nf6 O-O O-O' },
        { nom: '5…Fa5 6.d4 De7', coups: 'Bxb4 c3 Ba5 d4 Qe7 O-O Bb6 Ba3 d6 Bb5 Bd7 Bxc6 Bxc6 Nxe5' },
        { nom: '5…Fa5 6.d4 exd4 7.O-O dxc3', coups: 'Bxb4 c3 Ba5 d4 exd4 O-O dxc3 Qb3 Qf6 e5 Qg6 Nxc3 Nge7 Ba3' },
        { nom: '5…Fa5 6.d4 exd4 7.O-O d6', coups: 'Bxb4 c3 Ba5 d4 exd4 O-O d6 Qb3 Qe7 cxd4 Bb6 Bb5 Bd7' },
        { nom: '4…Fe7', coups: 'Be7 b5 Na5 Nxe5 Nxc4 Nxc4 d6 O-O Nf6 Nc3 O-O d3', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: '4…Fxb4 5.c3 Fa5 6.d4 b5', coups: 'Bxb4 c3 Ba5 d4 b5 Bxb5 Nxd4 Nxd4 exd4 O-O c6 Bc4 d6', aVerifier: 'Fin de ligne peu jouée chez les maîtres : à vérifier.' },
      ],
    },
  ],
};
