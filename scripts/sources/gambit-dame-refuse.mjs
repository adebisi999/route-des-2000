export default {
  id: 'gambit-dame-refuse',
  nom: 'Gambit Dame refusé',
  couleur: 'noirs',
  description: 'Contre 1.d4, le pion d5 tient le centre : une défense solide et classique.',
  notes: {
    'd4 d5 c4 e6 Nc3': 'Le Cavalier attaque d5 une deuxième fois.',
    'd4 d5 c4 e6 Nc3 Nf6': 'On défend d5 en se développant.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5': 'Le Fou cloue notre Cavalier f6 contre la Dame.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7': 'On enlève le clouage : le Fou e7 se met entre les deux.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O': 'Le Roi est à l’abri. Maintenant, on prépare la libération.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7':
      'Le Cavalier soutient f6 et prépare c5 ou e5. C’est la défense orthodoxe.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6':
      'Le pion c6 tient d5 et prépare la manœuvre de libération de Capablanca.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4':
      'On prend au bon moment : le Fou blanc a déjà bougé et doit rejouer pour reprendre.',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5':
      'La manœuvre de Capablanca : on échange des pièces pour libérer notre jeu.',
    'd4 d5 c4 e6 Nc3 Nf6 cxd5': 'Variante d’échange : les Blancs ouvrent la colonne c.',
    'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5':
      'On reprend avec le pion e6 : le Fou c8 a maintenant une belle diagonale.',
    'd4 d5 c4 e6 Nf3': 'Les Blancs gardent le choix entre plusieurs systèmes.',
  },
  chapitres: [
    {
      id: 'orthodoxe',
      nom: '4.Fg5 : la défense orthodoxe',
      description: 'Les Blancs clouent le Cavalier f6. On défend calmement : Fou e7, roque, Cavalier d7, c6.',
      base: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7',
      ensuite: {
        placement: 'Fou e7, petit roque, Cavalier d7, pion c6, puis Cavalier d5 pour échanger des pièces.',
        plan: 'Échanger quelques pièces pour avoir de la place, puis jouer e5 ou c5 pour libérer le Fou c8.',
        piege: 'Le Fou c8 est la pièce difficile : tout le plan sert à le libérer. Ne pas l’oublier en c8.',
      },
      lignes: [
        { nom: 'Libération de Capablanca', coups: 'e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O Nxc3' },
        { nom: '7.Dc2', coups: 'e3 O-O Nf3 Nbd7 Qc2 c5 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Bd3 g6' },
        { nom: '7.Fd3', coups: 'e3 O-O Nf3 Nbd7 Bd3 dxc4 Bxc4 c5 O-O a6 a4 cxd4 exd4 Nb6' },
        { nom: '7.Tc1 c6 8.Dc2', coups: 'e3 O-O Nf3 Nbd7 Rc1 c6 Qc2 Re8 a3 a6 h3 h6 Bf4 dxc4' },
        { nom: '6.Dc2', coups: 'e3 O-O Qc2 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Nf3 Be6' },
        { nom: '6.Tc1', coups: 'e3 O-O Rc1 h6 Bh4 b6 cxd5 Nxd5 Nxd5 exd5 Bxe7 Qxe7 Bd3 c5' },
        { nom: '5.Cf3', coups: 'Nf3 h6 Bh4 O-O e3 b6 Be2 Bb7 Bxf6 Bxf6 cxd5 exd5 b4 c6' },
        { nom: '5.cxd5', coups: 'cxd5 exd5 e3 O-O Bd3 Nbd7 Nge2 Re8 O-O Nf8 b4 a6 a3 c6' },
      ],
    },
    {
      id: 'echange',
      nom: 'Variante d’échange et autres systèmes',
      description: 'Les Blancs échangent en d5, ou jouent Cavalier f3 et Fou f4.',
      base: 'd4 d5 c4 e6',
      ensuite: {
        placement: 'Pion c6 pour soutenir d5, Fou f8 en d6 ou e7, Cavalier d7, Fou c8 en f5 si possible.',
        plan: 'Après l’échange en d5, notre Fou c8 est libre : le développer, puis Cavalier e4 ou une attaque à l’aile roi.',
        piege: 'Les Blancs aiment l’attaque des pions b4-b5 à l’aile dame : garder des pièces pour défendre.',
      },
      lignes: [
        { nom: 'Échange : 4.cxd5 exd5 5.Fg5', coups: 'Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8 h3 g6' },
        { nom: 'Échange : 4.cxd5 exd5 5.Cf3', coups: 'Nc3 Nf6 cxd5 exd5 Nf3 c6 Bg5 Be7 Qc2 g6 e3 Bf5 Bd3 Bxd3 Qxd3 Nbd7 O-O O-O' },
        { nom: '4.Cf3 Fe7 5.Ff4', coups: 'Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 Nbd7 c5 Nh5 Bd3 Nxf4 exf4 b6 b4 a5 a3 c6' },
        { nom: '4.Cf3 Fe7 5.Fg5', coups: 'Nc3 Nf6 Nf3 Be7 Bg5 h6 Bh4 O-O e3 b6 Be2 Bb7 Bxf6 Bxf6 cxd5 exd5 b4 c6' },
        { nom: '3.Cf3 Cf6 4.g3 (catalane)', coups: 'Nf3 Nf6 g3 Bb4+ Bd2 Be7 Bg2 O-O O-O c6 Qc2 b6 Rd1 Nbd7 Bf4 Bb7 Ne5 Nh5' },
        { nom: '3.Cf3 Cf6 4.Fg5', coups: 'Nf3 Nf6 Bg5 Be7 Nc3 h6 Bh4 O-O e3 b6 Be2 Bb7 Bxf6 Bxf6 cxd5 exd5 b4 c6' },
        { nom: '3.cxd5', coups: 'cxd5 exd5 Nc3 c6 Bf4 Bd6 Bxd6 Qxd6 e3 Bf5 Bd3 Bxd3 Qxd3 Nf6 Nf3 Nbd7 O-O O-O' },
        { nom: '3.Cf3 Cf6 4.e3', coups: 'Nf3 Nf6 e3 Be7 b3 O-O Bd3 c5 O-O cxd4 exd4 b6 Bb2 Bb7 Nbd2 Nc6 Rc1 Rc8' },
      ],
    },
  ],
};
