export default {
  id: 'francaise-avance',
  nom: 'Française, variante d’avance',
  couleur: 'blancs',
  description: 'Contre 1…e6, on pousse le pion en e5 pour prendre de l’espace et gêner les Noirs.',
  notes: {
    'e4 e6 d4 d5 e5 c5':
      'Les Noirs attaquent la base de notre chaîne de pions (d4). C’est leur plan principal.',
    'e4 e6 d4 d5 e5 c5 c3':
      'Le pion c3 soutient d4 : si les Noirs prennent en d4, on reprend avec le pion.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6':
      'Le Cavalier attaque d4 une deuxième fois.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3':
      'Le Cavalier défend d4 à son tour. Chaque attaque sur d4 reçoit une défense.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6':
      'La Dame attaque d4 une troisième fois et vise aussi b2.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3':
      'On prépare b4 pour gagner de l’espace à l’aile dame. Le Fou f1 pourra ensuite aller en d3.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4':
      'Les Noirs ferment l’aile dame : le pion c4 empêche b4 et prend la case d3 à notre Fou.',
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7':
      'Les Noirs développent le Fou et préparent Dame b6 ou Tour c8.',
  },
  chapitres: [
    {
      id: 'db6',
      nom: '5…Db6 6.a3',
      description: 'Les Noirs mettent trois pièces sur d4. On joue a3 et b4 pour gagner de l’espace.',
      base: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3',
      ensuite: {
        placement: 'Pions c3, d4, e5 bien soudés. Fou f1 en d3 ou e2, petit roque, Fou c1 en b2 ou e3.',
        plan: 'Garder le pion e5, gagner de l’espace avec b4, puis attaquer à l’aile roi où nous avons de la place.',
        piege: 'Le pion d4 est attaqué plusieurs fois : avant de bouger une pièce qui le défend, compter attaquants et défenseurs.',
      },
      lignes: [
        { nom: '6…c4', coups: 'c4 Nbd2 Na5 Be2 Bd7 O-O Ne7 Rb1 Qc7 Re1' },
        { nom: '6…a5', coups: 'a5 Bd3 Bd7 O-O cxd4 cxd4 Nxd4 Nxd4 Qxd4 Nc3' },
        { nom: '6…Ch6', coups: 'Nh6 b4 cxd4 cxd4 Nf5 Bb2 Bd7 g4 Nfe7 Nc3' },
        { nom: '6…Fd7', coups: 'Bd7 b4 cxd4 cxd4 Rc8 Be3 Nh6 Bd3 Ng4 O-O' },
        { nom: '6…f6', coups: 'f6 Bd3 fxe5 dxe5 c4 Bc2 g6 O-O Bg7 Nbd2' },
        { nom: '6…cxd4', coups: 'cxd4 cxd4 Nge7 b4 Nf5 Bb2 Bd7 g4 Nfe7 Nc3' },
        { nom: '6…Cge7', coups: 'Nge7 b4 cxd4 cxd4 Nf5 Bb2 Bd7 g4 Nfe7 Nc3' },
        { nom: '6…f6 7.Fd3 fxe5 8.dxe5 c4 9.Fc2 Ch6', coups: 'f6 Bd3 fxe5 dxe5 c4 Bc2 Nh6 O-O Nf7 b3' },
      ],
    },
    {
      id: 'autres',
      nom: 'Les autres réponses noires',
      description: 'Fou d7, Cavalier h6, Dame b6 plus tôt, ou un autre plan.',
      base: 'e4 e6 d4 d5 e5',
      ensuite: {
        placement: 'Chaîne de pions c3-d4-e5, Cavalier f3, Fou f1 en d3 ou e2, petit roque.',
        plan: 'Garder l’espace et la case d4. Les Noirs sont à l’étroit : ne pas leur donner d’air.',
        piege: 'Le Fou c8 noir est enfermé derrière ses pions : il sera souvent la plus mauvaise pièce de la partie.',
      },
      lignes: [
        { nom: '5…Fd7', coups: 'c5 c3 Nc6 Nf3 Bd7 Be2 Nge7 Na3 cxd4 cxd4 Nf5 Nc2 Qb6 O-O Rc8 Kh1' },
        { nom: '5…Ch6', coups: 'c5 c3 Nc6 Nf3 Nh6 Bd3 cxd4 cxd4 Nf5 Bxf5 exf5 Nc3 Be6 Ne2 Be7 h4' },
        { nom: '5…Cge7', coups: 'c5 c3 Nc6 Nf3 Nge7 Na3 cxd4 cxd4 Nf5 Nc2 Bd7 Bd3 Qb6 O-O a5 Kh1' },
        { nom: '5…f6', coups: 'c5 c3 Nc6 Nf3 f6 Bd3 fxe5 dxe5 Qc7 Qe2 Nge7 O-O Ng6 Re1', aVerifier: 'Ligne rare (5…f6) : la fin est écrite à la main, à vérifier.' },
        { nom: '4…Db6', coups: 'c5 c3 Qb6 Nf3 Nc6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O Ne7 Rb1 Qc7 Re1' },
        { nom: '4…cxd4', coups: 'c5 c3 cxd4 cxd4 Nc6 Nf3 Nge7 Na3 Nf5 Nc2 Bd7 Bd3 Qb6 O-O a5 Kh1' },
        { nom: '3…b6', coups: 'b6 c3 Qd7 Nf3 Ne7 a4 a5 Na3 Ba6 Bxa6 Nxa6 O-O c5 Nb5 Nc6' },
        { nom: '3…Ce7', coups: 'Ne7 Nf3 b6 c3 Qd7 a4 a5 Na3 Ba6 Bxa6 Nxa6 O-O c5 Nb5 Nc6' },
      ],
    },
  ],
};
