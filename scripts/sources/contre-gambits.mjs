export default {
  id: 'contre-gambits',
  nom: 'Contre les gambits',
  couleur: 'noirs',
  description: 'Gambit danois, gambit du Roi, gambit Göring : survivre à l’attaque et garder l’avantage.',
  notes: {
    'e4 e5 d4': 'Les Blancs ouvrent le centre tout de suite.',
    'e4 e5 d4 exd4': 'On prend : le pion d4 n’est pas défendu.',
    'e4 e5 d4 exd4 c3': 'Gambit danois : les Blancs offrent un pion pour ouvrir des lignes vers notre Roi.',
    'e4 e5 d4 exd4 c3 d5':
      'La réponse la plus simple : on rend le pion pour ouvrir le centre et sortir nos pièces. Plus de danger sur f7.',
    'e4 e5 d4 exd4 c3 d5 exd5 Qxd5':
      'La Dame reprend au centre. Elle ne craint rien : le Cavalier b1 ne peut pas l’attaquer tout de suite, c3 est occupé.',
    'e4 e5 d4 exd4 Qxd4': 'Partie du centre : la Dame blanche sort tôt.',
    'e4 e5 d4 exd4 Qxd4 Nc6': 'On développe en attaquant la Dame : un temps de gagné.',
    'e4 e5 f4': 'Gambit du Roi : les Blancs offrent le pion f4 pour ouvrir la colonne f.',
    'e4 e5 f4 exf4': 'On prend le pion. Les Blancs devront travailler pour le reprendre.',
    'e4 e5 f4 exf4 Nf3 d5':
      'Défense moderne : on rend la pareille au centre et on ouvre le jeu pour nos pièces.',
    'e4 e5 f4 exf4 Nf3 d5 exd5 Nf6':
      'On sort le Cavalier et on reprendra le pion d5 plus tard.',
    'e4 e5 Nf3 Nc6 d4 exd4 c3':
      'Gambit Göring : comme le danois, les Blancs offrent un pion pour se développer.',
    'e4 e5 Nf3 Nc6 d4 exd4 c3 d5':
      'Même idée que contre le danois : on frappe au centre tout de suite.',
    'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5':
      'La Dame reprend au centre, bien placée.',
  },
  chapitres: [
    {
      id: 'danois',
      nom: 'Gambit danois, partie du centre et Göring',
      description: 'Les Blancs ouvrent le centre avec d4 et offrent parfois un pion avec c3 : on répond d5 et le danger disparaît.',
      base: 'e4 e5',
      ensuite: {
        placement: 'Cavaliers c6 et f6, Fou en b4 ou e7, Fou c8 en g4 ou e6, roque rapide.',
        plan: 'Le centre est ouvert : se développer vite, échanger des pièces et viser le pion isolé d4 des Blancs.',
        piege: 'Le Fou g4 cloue le Cavalier f3 contre la Dame. Et ne pas laisser la Dame en d5 si un Cavalier c3 peut l’attaquer avec gain de temps.',
      },
      lignes: [
        { nom: 'Danois : 3.c3 d5 4.exd5 Dxd5 5.cxd4', coups: 'd4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4 Bxc6+ bxc6 Qe2+ Qxe2+' },
        { nom: 'Danois : 5.Cf3', coups: 'd4 exd4 c3 d5 exd5 Qxd5 Nf3 Nc6 cxd4 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4 Bxc6+ bxc6 Qe2+ Qxe2+' },
        { nom: 'Partie du centre : 4.De3', coups: 'd4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8 Qg3 Rxe4 a3 Bd6 f4 Re8 Bd3 Bf8' },
        { nom: 'Partie du centre : 4.Dc4', coups: 'd4 exd4 Qxd4 Nc6 Qc4 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8 f3 d6 Qe2 Be6 Qf2 a5 Nge2' },
        { nom: 'Partie du centre : 4.Da4', coups: 'd4 exd4 Qxd4 Nc6 Qa4 Nf6 Nf3 Bc5 Bd3 O-O O-O d6 Nc3 Ne5 Nxe5 dxe5 Be3', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: '2.d4 exd4 3.Fc4', coups: 'd4 exd4 Bc4 Nf6 Nf3 Nc6 e5 d5 Bb5 Ne4 Nxd4 Bd7 Bxc6 bxc6 O-O Bc5 f3 Ng5 f4 Ne4' },
        { nom: '2.d4 exd4 3.Cf3', coups: 'd4 exd4 Nf3 Nc6 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 b3 g6 f4 d6 Qf2 Nf6' },
        { nom: 'Göring : 10.Fxc6+', coups: 'Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4 Bxc6+ bxc6 Qe2+ Qxe2+' },
        { nom: 'Göring : 10.Db3', coups: 'Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4 Qb3 Qxb3 axb3 Nge7' },
        { nom: 'Göring : 10.Fe3', coups: 'Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4 Be3 Bxc3+ bxc3 Qxc3+' },
        { nom: 'Göring : 7.Cc3', coups: 'Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Bg4 Nc3 Bb4 Be2 Bxf3 Bxf3 Qc4 Bxc6+ bxc6 Qe2+ Qxe2+' },
        { nom: 'Göring : 6.Fe2', coups: 'Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 Be2 Bf5 cxd4 Bxb1 Rxb1 Bb4+ Bd2 Bxd2+ Qxd2 Nge7' },
      ],
    },
    {
      id: 'roi',
      nom: 'Gambit du Roi : 2.f4',
      description: '1.e4 e5 2.f4 exf4 3.Cf3 d5 : la défense moderne, simple et saine.',
      base: 'e4 e5 f4 exf4',
      ensuite: {
        placement: 'Cavalier f6, Fou en d6 ou e7, petit roque, Cavalier b8 en c6 ou d7.',
        plan: 'Rendre le pion si besoin, mais finir son développement. Le Roi blanc est plus exposé que le nôtre.',
        piege: 'La diagonale e1-h4 : un échec de la Dame en h4 peut gêner le Roi blanc qui n’a pas roqué.',
      },
      lignes: [
        { nom: '3.Cf3 d5 4.exd5 Cf6 5.Fb5+', coups: 'Nf3 d5 exd5 Nf6 Bb5+ c6 dxc6 Nxc6 d4 Bd6 O-O O-O Nbd2 Bg4 c3 Re8 Bd3 Qd7' },
        { nom: '3.Cf3 d5 4.exd5 Cf6 5.Fc4', coups: 'Nf3 d5 exd5 Nf6 Bc4 Nxd5 O-O Be6 Bb3 Be7 c4 Nb6 d4 Nxc4 Nc3 Nb6 d5 Bg4' },
        { nom: '3.Cf3 d5 4.exd5 Cf6 5.c4', coups: 'Nf3 d5 exd5 Nf6 c4 c6 d4 Bb4+ Nc3 cxd5 Bxf4 O-O Be2 dxc4 Bxc4 Nc6 O-O Bg4' },
        { nom: '3.Cf3 d5 4.exd5 Cf6 5.Cc3', coups: 'Nf3 d5 exd5 Nf6 Nc3 Nxd5 Nxd5 Qxd5 d4 Be7 Bd3 g5 O-O Bg4 c3 c5 Re1 Nc6' },
        { nom: '3.Cf3 d5 4.exd5 Cf6 5.Fe2', coups: 'Nf3 d5 exd5 Nf6 Be2 Nxd5 c4 Ne7 d4 Ng6 Nc3 Bd6 O-O O-O Bd3', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
        { nom: 'Gambit du Fou (3.Fc4)', coups: 'Bc4 Nf6 Nc3 c6 Bb3 d5 exd5 cxd5 d4 Bd6 Nge2 O-O O-O g5 Nxd5 Nc6 c3' },
        { nom: '3.Cc3', coups: 'Nc3 Qh4+ Ke2 d5 Nxd5 Bg4+ Nf3 Nc6 Nxc7+ Kd8 Nxa8 Ne5 h3 Bxf3+ gxf3 Qg3 d4 Qxf3+' },
        { nom: '3.Fe2', coups: 'Be2 d5 exd5 Nf6 Nf3 Nxd5 c4 Ne7 d4 Ng6 Nc3 Bd6 O-O O-O Bd3', aVerifier: 'Fin de ligne écrite à la main (peu de parties de maîtres) : à vérifier.' },
      ],
    },
  ],
};
