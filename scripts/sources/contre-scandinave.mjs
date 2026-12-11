export default {
  id: 'contre-scandinave',
  nom: 'Contre la Scandinave',
  couleur: 'blancs',
  description: 'Quand les Noirs jouent 1…d5, on prend et on gagne du temps en chassant la Dame.',
  notes: {
    'e4 d5 exd5 Qxd5': 'La Dame reprend. Elle est sortie très tôt : on va la chasser.',
    'e4 d5 exd5 Qxd5 Nc3':
      'Le Cavalier sort en attaquant la Dame : un développement avec gain de temps.',
    'e4 d5 exd5 Qxd5 Nc3 Qa5':
      'La case la plus jouée : la Dame cloue le Cavalier c3 si d2 bouge.',
    'e4 d5 exd5 Qxd5 Nc3 Qa5 d4':
      'On prend le centre. Le pion d4 ouvre la route au Fou c1.',
    'e4 d5 exd5 Qxd5 Nc3 Qd6':
      'Une autre case : la Dame est moins exposée, mais elle reste au milieu.',
    'e4 d5 exd5 Qxd5 Nc3 Qd8': 'La Dame rentre à la maison : solide mais passif.',
    'e4 d5 exd5 Nf6':
      'Les Noirs ne reprennent pas tout de suite : ils veulent reprendre avec le Cavalier.',
    'e4 d5 exd5 Nf6 d4':
      'On prend le centre. Si le Cavalier reprend en d5, il pourra être chassé par c4.',
  },
  chapitres: [
    {
      id: 'dxd5',
      nom: '2…Dxd5 3.Cc3',
      description: 'La Dame reprend. Nos pièces sortent en la chassant.',
      base: 'e4 d5 exd5 Qxd5 Nc3',
      ensuite: {
        placement: 'Pion d4, Cavaliers c3 et f3, Fou c4, Fou d2, petit roque. Parfois Dame e2 et grand roque.',
        plan: 'Chaque coup qui attaque la Dame est un temps gagné. Puis on joue au centre avec Tour en e1 et d4-d5.',
        piege: 'Avec la Dame noire en a5, faire attention au Fou b4 qui cloue le Cavalier c3.',
      },
      lignes: [
        { nom: '3…Da5 4.d4 Cf6 5.Cf3 c6', coups: 'Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Nd5 Qd8 Nxf6+ gxf6 Bb3 Nd7 Qe2' },
        { nom: '3…Da5 4.d4 Cf6 5.Cf3 Ff5', coups: 'Qa5 d4 Nf6 Nf3 Bf5 Bc4 e6 Bd2 Bb4 a3 Bxc3 Bxc3 Qb6 O-O Nc6 a4' },
        { nom: '3…Da5 4.d4 Cf6 5.Cf3 Fg4', coups: 'Qa5 d4 Nf6 Nf3 Bg4 h3 Bh5 g4 Bg6 Ne5 e6 Bg2 c6 h4 Nbd7 Nxd7' },
        { nom: '3…Da5 4.d4 c6', coups: 'Qa5 d4 c6 Nf3 Nf6 Bc4 Bf5 Bd2 e6 Nd5 Qd8 Nxf6+ gxf6 Bb3 Nd7 Qe2' },
        { nom: '3…Dd6 4.d4 Cf6 5.Cf3 a6', coups: 'Qd6 d4 Nf6 Nf3 a6 g3 Bg4 Bg2 Nc6 O-O O-O-O d5 Ne5 Bf4 Nxf3+ Bxf3' },
        { nom: '3…Dd6 4.d4 Cf6 5.Cf3 c6', coups: 'Qd6 d4 Nf6 Nf3 c6 Ne5 Nbd7 Nc4 Qc7 Qf3 Nb6 Bf4 Qd7 Nxb6 axb6 O-O-O' },
        { nom: '3…Dd8', coups: 'Qd8 d4 Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 c6 Be3 e6 Bd3 Nbd7 O-O Bd6 Rad1' },
        { nom: '3…De5+', coups: 'Qe5+ Be2 c6 Nf3 Qc7 d4 Bf5 Ne5 Nd7 Bf4 Nxe5 Bxe5 Qa5 a3 e6 O-O' },
      ],
    },
    {
      id: 'cf6',
      nom: '2…Cf6 3.d4',
      description: 'Les Noirs veulent reprendre en d5 avec le Cavalier.',
      base: 'e4 d5 exd5 Nf6 d4',
      ensuite: {
        placement: 'Pions d4 et c4 au centre, Cavaliers c3 et f3, Fou en d3 ou e2, petit roque.',
        plan: 'Le centre est à nous : le garder et chasser le Cavalier d5 quand c’est possible.',
        piege: 'Le Cavalier d5 a peu de cases : c4 puis d5 peut le mettre en difficulté.',
      },
      lignes: [
        { nom: '3…Cxd5 4.Cf3 g6', coups: 'Nxd5 Nf3 g6 c4 Nb6 Nc3 Bg7 c5 Nd5 Bc4 c6 O-O O-O Re1 b6 Bg5' },
        { nom: '3…Cxd5 4.Cf3 Fg4', coups: 'Nxd5 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 Nc6 b3 Qd7' },
        { nom: '3…Cxd5 4.Cf3 Ff5', coups: 'Nxd5 Nf3 Bf5 Bd3 Bxd3 Qxd3 e6 O-O c6 c4 Nf6 Nc3 Be7 Bf4 O-O Rad1' },
        { nom: '3…Cxd5 4.Cf3 c6', coups: 'Nxd5 Nf3 c6 c4 Nf6 Nc3 Bg4 Be2 e6 O-O Be7 h3 Bh5 Be3 O-O g4' },
        { nom: '3…Fg4 (portugaise)', coups: 'Bg4 f3 Bf5 Bb5+ Nbd7 c4 e6 dxe6 Bxe6 d5 Bf5 Nc3 Bc5 Qe2+ Qe7 Bf4' },
        { nom: '3…Dxd5', coups: 'Qxd5 Nf3 Bg4 Be2 Nc6 h3 Bxf3 Bxf3 Qd7 c3 e5 O-O O-O-O Bg5 exd4 Bg4' },
        { nom: '3…Fg4 4.f3 Ff5 5.Fb5+ c6', coups: 'Bg4 f3 Bf5 Bb5+ c6 dxc6 Qa5+ Nc3 Nxc6 Ne2 O-O-O Bxc6 bxc6 Be3', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: '3…Cxd5 4.Cf3 e6', coups: 'Nxd5 Nf3 e6 c4 Nf6 Nc3 Be7 Bd3 O-O O-O b6 Qe2 Bb7 Rd1', aVerifier: 'Fin de ligne peu jouée chez les maîtres : à vérifier.' },
      ],
    },
  ],
};
