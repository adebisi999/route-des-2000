export default {
  id: 'smith-morra',
  nom: 'Gambit Smith-Morra',
  couleur: 'blancs',
  description: 'Contre la Sicilienne, on offre un pion pour sortir les pièces très vite et attaquer.',
  notes: {
    'e4 c5 d4': 'On offre le pion d4 : si les Noirs le prennent, on jouera c3.',
    'e4 c5 d4 cxd4': 'Les Noirs prennent.',
    'e4 c5 d4 cxd4 c3':
      'Le gambit Smith-Morra : on offre un second pion. En échange, nos pièces sortent très vite.',
    'e4 c5 d4 cxd4 c3 dxc3':
      'Gambit accepté : les Noirs ont un pion de plus, mais aucune pièce développée.',
    'e4 c5 d4 cxd4 c3 dxc3 Nxc3':
      'Le Cavalier sort avec gain de temps : les colonnes c et d sont ouvertes pour nos Tours.',
    'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3':
      'Développement : on vise la case d5 et le centre.',
    'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4':
      'Le Fou vise f7 et la case d5. Il sera très fort si le centre s’ouvre.',
    'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7':
      'Un piège connu se prépare (Sibérien) : la Dame et le Cavalier noirs visent notre Roi.',
    'e4 c5 d4 cxd4 c3 Nf6':
      'Les Noirs refusent le pion et attaquent e4.',
    'e4 c5 d4 cxd4 c3 Nf6 e5':
      'Le pion chasse le Cavalier : on gagne de l’espace avec gain de temps.',
    'e4 c5 d4 cxd4 c3 d5':
      'Les Noirs refusent et ouvrent le centre tout de suite.',
    'e4 c5 d4 cxd4 c3 d3':
      'Les Noirs rendent le pion pour gêner notre développement.',
  },
  chapitres: [
    {
      id: 'accepte',
      nom: 'Gambit accepté : 3…dxc3',
      description: 'Les Noirs prennent le pion. Nos pièces sortent : Cavalier c3, Cavalier f3, Fou c4, roque, Dame e2.',
      base: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3',
      ensuite: {
        placement: 'Cavaliers c3 et f3, Fou c4, petit roque, Dame e2, Tours en d1 et c1. Toujours le même schéma.',
        plan: 'Viser le pion d6 sur la colonne d ouverte, et pousser e5 au bon moment.',
        piege: 'Piège sibérien : après Dame c7, Cavalier g4 et Cavalier d4, ne jamais jouer h3 sans réfléchir (mat en h2).',
      },
      lignes: [
        { nom: '4…Cc6 5.Cf3 d6 6.Fc4 e6', coups: 'Nc6 Nf3 d6 Bc4 e6 O-O Be7 Qe2 Nf6 Rd1 e5 Be3 O-O Rac1' },
        { nom: '4…Cc6 5.Cf3 d6 6.Fc4 Cf6', coups: 'Nc6 Nf3 d6 Bc4 Nf6 e5 dxe5 Qxd8+ Nxd8 Nb5 Rb8 Nxe5 e6', aVerifier: 'Fin de ligne (après 10.Cb5) très peu jouée chez les maîtres : à vérifier.' },
        { nom: '4…Cc6 5.Cf3 d6 6.Fc4 a6', coups: 'Nc6 Nf3 d6 Bc4 a6 O-O Nf6 Bf4 Bg4 h3 Bxf3 Qxf3 e6 Rfd1' },
        { nom: '4…Cc6 5.Cf3 e6 6.Fc4 a6', coups: 'Nc6 Nf3 e6 Bc4 a6 O-O Nge7 Bg5 f6 Be3 b5 Bb3 Ng6 Nd4' },
        { nom: 'Défense sibérienne (6…Dc7)', coups: 'Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Nb5 Qb8 e5 Ng4 Bf4 a6 Nd6+' },
        { nom: '4…Cc6 5.Cf3 g6', coups: 'Nc6 Nf3 g6 Bc4 Bg7 e5 Nh6 O-O O-O Bf4 d6 exd6 exd6' },
        { nom: '4…e6', coups: 'e6 Nf3 a6 Bc4 b5 Bb3 Bb7 O-O d6 Qe2 Nd7 Rd1 Ngf6 Bf4' },
        { nom: '4…d6', coups: 'd6 Bc4 e6 Nf3 Be7 O-O Nf6 Qe2 O-O Rd1 Nbd7 Bf4 e5' },
      ],
    },
    {
      id: 'refuse',
      nom: 'Gambit refusé',
      description: 'Les Noirs ne prennent pas c3 : ils contre-attaquent le centre.',
      base: 'e4 c5 d4 cxd4 c3',
      ensuite: {
        placement: 'Pions d4 et e4 (ou e5), Cavalier f3, Fou en d3 ou c4, petit roque.',
        plan: 'On a un beau centre sans avoir rien donné : développer et garder l’espace.',
        piege: 'Contre une Dame noire en d5, Cavalier c3 la chasse avec gain de temps.',
      },
      lignes: [
        { nom: '3…Cf6 4.e5 Cd5', coups: 'Nf6 e5 Nd5 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7 Nc3' },
        { nom: '3…d5', coups: 'd5 exd5 Qxd5 cxd4 Nc6 Nf3 e5 Nc3 Bb4 Bd2 Bxc3 Bxc3 e4 Ne5 Nxe5 dxe5' },
        { nom: '3…d3', coups: 'd3 Bxd3 Nc6 c4 g6 Nf3 Bg7 O-O d6 h3 Nf6 Nc3 O-O Be3 Nd7 Rc1' },
        { nom: '3…e5', coups: 'e5 cxd4 exd4 Nf3 Nc6 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 Qe7+ Qe2' },
        { nom: '3…g6', coups: 'g6 cxd4 d5 exd5 Nf6 Nc3 Bg7 Bb5+ Nbd7 d6 exd6 Qe2+ Qe7 Bf4 Qxe2+ Bxe2' },
        { nom: '3…e6', coups: 'e6 cxd4 d5 e5 Nc6 Nf3 Nge7 Na3 Nf5 Nc2 Bd7 Bd3 Qb6 O-O a5 Kh1' },
        { nom: '3…Cc6', coups: 'Nc6 cxd4 d5 exd5 Qxd5 Nf3 e5 Nc3 Bb4 Bd2 Bxc3 Bxc3 e4 Ne5 Nxe5 dxe5' },
        { nom: '3…Da5', coups: 'Qa5 Nf3 Nc6 b4 Qc7 b5 Ne5 Nxe5 Qxe5 Qxd4 Qc7 Bc4 e6 O-O', aVerifier: 'Ligne rare (3…Da5) : suite à vérifier sur l’explorateur Lichess.' },
      ],
    },
  ],
};
