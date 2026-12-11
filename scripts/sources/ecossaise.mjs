export default {
  id: 'ecossaise',
  nom: 'Partie écossaise',
  couleur: 'blancs',
  description: 'On ouvre le centre dès le 3e coup avec le pion d4 : un jeu clair et actif.',
  notes: {
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4':
      'On reprend avec le Cavalier : il est au centre et nos pièces ont de la place.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6':
      'Les Noirs attaquent le pion e4 en se développant.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6':
      'On échange les Cavaliers : les pions noirs de l’aile dame seront un peu abîmés.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5':
      'Le pion chasse le Cavalier f6 : c’est le coup le plus actif (variante Mieses).',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7':
      'La Dame cloue le pion e5 contre notre Roi : il ne peut pas encore avancer tranquillement.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2':
      'On défend le pion e5 avec la Dame. Le Fou f1 sortira après.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4':
      'Le pion chasse le Cavalier du centre : on gagne de l’espace.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5':
      'Les Noirs attaquent notre Cavalier d4 avec le Fou.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6':
      'On échange tout de suite : le Fou noir n’a plus de cible en d4.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6':
      'Les Noirs menacent Dame prend f2 et mat ! Il faut défendre f2.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6 Qd2':
      'La Dame défend f2 et laisse le Cavalier c6 en place pour l’instant.',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4':
      'Variante Steinitz : la Dame attaque le pion e4 et f2. Elle sort très tôt : on va la chasser.',
  },
  chapitres: [
    {
      id: 'cf6',
      nom: '4…Cf6 : variante Mieses',
      description: 'Les Noirs attaquent e4. On échange en c6 puis on pousse e5.',
      base: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6',
      ensuite: {
        placement: 'Pions c4 et e5, Fou c1 en b2 ou d2, Fou f1 en g2 après g3, petit roque.',
        plan: 'Garder le pion e5 qui gêne les Noirs, et viser leurs pions faibles de l’aile dame.',
        piege: 'Le pion e5 est cloué par la Dame e7 : ne pas bouger la Dame e2 sans réfléchir.',
      },
      lignes: [
        { nom: 'Ligne principale, 8…Fa6', coups: 'Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 b3 g6 f4 d6 Qf2' },
        { nom: 'Ligne principale, 8…Cb6', coups: 'Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Nb6 Nc3 Qe6 Qe4 g6 Bd3' },
        { nom: '8…Db4+', coups: 'Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Qb4+ Nd2 Nf4 Qe4 Ne6 Be2' },
        { nom: '6…Cd5', coups: 'Nxc6 bxc6 e5 Nd5 c4 Nb6 Bd3 d5 exd6 cxd6 O-O Be7' },
        { nom: '6…Ce4', coups: 'Nxc6 bxc6 e5 Ne4 Qf3 Ng5 Qg3 Ne6 Bd3 d6 O-O g6 Nc3' },
        { nom: '5…dxc6', coups: 'Nxc6 dxc6 Qxd8+ Kxd8 f3 Be6 Be3 Nd7 Nd2 Bc5 Bxc5 Nxc5', aVerifier: 'Fin de ligne (après 9.Cd2) peu jouée chez les maîtres : à vérifier.' },
        { nom: '8…Fa6 9.b3 O-O-O', coups: 'Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 b3 O-O-O g3 g5 Bb2' },
        { nom: '8…Fa6 9.b3 Dh4', coups: 'Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 b3 Qh4 a3 Bc5 g3' },
      ],
    },
    {
      id: 'fc5',
      nom: '4…Fc5 et autres réponses',
      description: 'Le Fou noir attaque notre Cavalier d4, ou la Dame sort tôt.',
      base: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4',
      ensuite: {
        placement: 'Cavalier c3, Fou en d3 ou e2, petit ou grand roque selon le Roi noir.',
        plan: 'Profiter du centre ouvert : nos pièces sont plus actives. Viser les pions noirs doublés.',
        piege: 'Contre une Dame sortie tôt, chaque coup qui l’attaque nous fait gagner du temps.',
      },
      lignes: [
        { nom: '4…Fc5 5.Cxc6 Df6 6.Dd2 dxc6', coups: 'Bc5 Nxc6 Qf6 Qd2 dxc6 Nc3 Be6 Na4 Rd8 Bd3 Bd4 O-O b5 Nc3' },
        { nom: '4…Fc5 5.Cxc6 Df6 6.Dd2 bxc6', coups: 'Bc5 Nxc6 Qf6 Qd2 bxc6 Bd3 Ne7 O-O O-O Nc3 Ng6 Kh1 Ne5 Be2' },
        { nom: '4…Fc5 5.Cxc6 bxc6', coups: 'Bc5 Nxc6 bxc6 Bd3 Qh4 Qe2 Nf6 h3 O-O g3 Qh5 g4 Qe5 g5' },
        { nom: '4…Df6', coups: 'Qf6 Be3 Bc5 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O d6 f3 O-O Nd2' },
        { nom: 'Variante Steinitz (4…Dh4)', coups: 'Qh4 Nc3 Bb4 Be2 Qxe4 Nb5 Bxc3+ bxc3 Kd8 O-O Nf6 Rb1 Re8 Bf3' },
        { nom: '4…Fb4+', coups: 'Bb4+ c3 Bc5 Be3 Bb6 Nf5 Bxe3 Nxe3 Nf6 f3 O-O c4 d6 Nc3' },
        { nom: '4…Cxd4', coups: 'Nxd4 Qxd4 Ne7 Nc3 Nc6 Qe3 Bb4 Bd2 O-O O-O-O d6 Qg3 Be6 f4' },
        { nom: '4…d6', coups: 'd6 Nc3 Nf6 Bb5 Bd7 O-O Be7 Bxc6 bxc6 Qf3 O-O e5 dxe5 Nxc6' },
      ],
    },
  ],
};
