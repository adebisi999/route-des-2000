export default {
  id: 'italienne',
  nom: 'Partie italienne',
  couleur: 'blancs',
  description: 'Le Fou va en c4 viser f7, le point faible des Noirs. Simple, actif, idéal pour attaquer.',
  notes: {
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3':
      'Le pion c3 prépare d4 : on veut deux pions au centre. Il enlève aussi la case d4 au Cavalier noir.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4':
      'On frappe au centre tout de suite. Le pion e5 est attaqué et le Fou c5 sera gêné.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4':
      'On reprend avec le pion c3 : les Blancs ont maintenant deux beaux pions au centre, en d4 et e4.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4':
      'Le Fou noir doit partir et il donne échec. Il faut mettre une pièce entre lui et notre Roi.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2':
      'Le Fou se met devant le Roi et propose l’échange des Fous. C’est le coup le plus simple.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Bxd2 Nbxd2':
      'On reprend avec le Cavalier b1 : il se développe et protège le pion e4.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Bxd2 Nbxd2 d5':
      'Les Noirs attaquent tout de suite notre centre et le Fou c4. C’est leur meilleur coup.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Bxd2 Nbxd2 d5 exd5 Nxd5 Qb3':
      'La Dame vise le Cavalier d5 et le pion b7 en même temps. Les Noirs doivent faire attention.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Nxe4':
      'Les Noirs prennent le pion e4. Attention : on va reprendre le pion avec une petite combinaison sur f7.',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4 Bd2 Nxe4 Bxb4 Nxb4 Bxf7':
      'Petit sacrifice : le Fou prend f7 avec échec. Après la reprise du Roi, la Dame donne échec en b3 et reprend le Cavalier b4.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5':
      'Le Cavalier et le Fou attaquent f7 à deux. La Dame noire et le Roi ne défendent qu’à deux… mais le Roi ne peut pas reprendre une pièce défendue !',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5':
      'La seule bonne défense : le pion coupe la diagonale du Fou c4 vers f7.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5':
      'On prend : le pion d5 bloque encore la route vers f7, il faut l’enlever.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5':
      'Le meilleur coup noir : le Cavalier chasse notre Fou. Les Noirs donnent un pion pour avancer plus vite.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5':
      'Échec : on garde le Fou actif et on gêne les Noirs.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5':
      'Une faute fréquente : le Cavalier d5 est mal protégé et f7 redevient faible.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d4':
      'Le coup simple et fort : on ouvre le centre pendant que le Roi noir est encore au milieu.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5':
      'Contre-attaque Traxler : les Noirs ignorent la menace et visent f2. Très risqué pour les deux camps.',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7':
      'On prend le pion avec échec : c’est la façon la plus sûre de répondre au Traxler.',
  },
  chapitres: [
    {
      id: 'giuoco',
      nom: '3…Fc5 : Giuoco Piano avec c3 et d4',
      description: 'Les Noirs sortent leur Fou en c5. On prépare d4 avec c3 pour prendre tout le centre.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Bc5',
      ensuite: {
        placement: 'Roque vite, Tours en d1 et e1, Cavalier d2 vers b3 ou f1-g3. Le Fou c4 reste sur la diagonale vers f7.',
        plan: 'Garder le pion d4 bien protégé, puis pousser d5 ou e5 au bon moment pour chasser les pièces noires.',
        piege: 'Regarde toujours f7 : un Cavalier en g5 avec le Fou c4 peut gagner du matériel si les Noirs oublient de le défendre.',
      },
      lignes: [
        { nom: 'Ligne principale, 10…Cce7', coups: 'c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O' },
        { nom: 'Ligne principale, 10…Ca5', coups: 'c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Na5 Qa4+' },
        { nom: 'Les Noirs prennent e4 (7…Cxe4)', coups: 'c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Nxe4 Bxb4 Nxb4 Bxf7+ Kxf7 Qb3+ Kf8 Qxb4+' },
        { nom: 'Les Noirs prennent e4 plus tard (8…Cxe4)', coups: 'c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4' },
        { nom: '7…Cxe4 puis 10…d5', coups: 'c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Nxe4 Bxb4 Nxb4 Bxf7+ Kxf7 Qb3+ d5 Ne5+' },
        { nom: 'Défense avec 4…d6', coups: 'c3 d6 d4 exd4 cxd4 Bb6 h3 Nf6 O-O O-O d5 Ne7 Nc3 Ng6 Re1' },
        { nom: 'Défense avec 4…De7', coups: 'c3 Qe7 d4 Bb6 O-O d6 h3 Nf6 Re1 h6 a4 a6 Be3 g5 dxe5' },
        { nom: 'Le Fou recule tout de suite (4…Fb6)', coups: 'c3 Bb6 d4 Qe7 O-O d6 h3 Nf6 Re1 h6 a4 a6 Be3 g5 dxe5' },
      ],
    },
    {
      id: 'deux-cavaliers',
      nom: '3…Cf6 : attaque avec 4.Cg5',
      description: 'Défense des deux Cavaliers. On attaque f7 tout de suite avec le Cavalier.',
      base: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5',
      ensuite: {
        placement: 'Le Fou recule en e2 ou d3, le Cavalier revient en f3 ou e5, puis petit roque.',
        plan: 'Garder le pion gagné. Les Noirs ont de l’activité en échange : finir son développement avant tout.',
        piege: 'Si les Noirs reprennent en d5 avec le Cavalier, d4 ouvre le centre et le Roi noir souffre.',
      },
      lignes: [
        { nom: 'Ligne principale, 10…Fd6', coups: 'd5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4' },
        { nom: 'Ligne principale, 10…Dc7', coups: 'd5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Qc7 d4' },
        { nom: 'Ligne principale, 10…Fc5', coups: 'd5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bc5 c3' },
        { nom: 'Le Fou noir s’interpose (6…Fd7)', coups: 'd5 exd5 Na5 Bb5+ Bd7 Qe2 Be7 Nc3 O-O O-O Bg4 f3 Bh5 Qxe5' },
        { nom: 'La faute 5…Cxd5', coups: 'd5 exd5 Nxd5 d4 Nxd4 c3 b5 Bd3 h6 Nxf7 Kxf7 cxd4' },
        { nom: 'Variante Fritz (5…Cd4)', coups: 'd5 exd5 Nd4 c3 b5 Bf1 Nxd5 cxd4 Qxg5 Bxb5+ Kd8 O-O Bb7 Qf3' },
        { nom: 'Variante Ulvestad (5…b5)', coups: 'd5 exd5 b5 Bf1 Nd4 c3 Nxd5 cxd4 Qxg5 Bxb5+ Kd8 O-O Bb7 Qf3' },
        { nom: 'Contre-attaque Traxler (4…Fc5)', coups: 'Bc5 Bxf7+ Ke7 Bd5 Rf8 O-O d6 Bxc6 bxc6 Nf3 Bg4 d3 Qe8 Be3', aVerifier: 'Le Traxler est très tranchant : vérifier la suite sur l’explorateur Lichess.' },
      ],
    },
  ],
};
