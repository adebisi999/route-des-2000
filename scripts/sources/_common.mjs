// Explications partagées par toutes les ouvertures (premiers coups communs).
// Clé = les coups depuis le début, séparés par des espaces, sans « + » ni « # ».

export const COMMON_NOTES = {
  e4: 'Le pion du Roi prend le centre. Il ouvre aussi la route à la Dame et au Fou de f1.',
  'e4 e5': 'Les Noirs répondent pareil : leur pion bloque le pion e4 et prend sa part du centre.',
  'e4 e5 Nf3': 'Le Cavalier sort vers le centre et attaque tout de suite le pion e5.',
  'e4 e5 Nf3 Nc6': 'Le Cavalier protège le pion e5 en se développant : deux choses en un coup.',
  'e4 e5 Nf3 Nc6 Bc4':
    'Le Fou vise f7, la case la plus faible des Noirs : elle n’est protégée que par le Roi.',
  'e4 e5 Nf3 Nc6 Bc4 Bc5':
    'Les Noirs copient l’idée : leur Fou vise f2, le point faible des Blancs.',
  'e4 e5 Nf3 Nc6 Bc4 Nf6':
    'Défense des deux Cavaliers : les Noirs attaquent le pion e4 au lieu de sortir le Fou.',
  'e4 e5 Nf3 Nc6 d4': 'Partie écossaise : les Blancs ouvrent le centre tout de suite.',
  'e4 e5 Nf3 Nc6 d4 exd4': 'Les Noirs prennent : ils n’ont pas de bon moyen de garder le pion e5.',
  'e4 e5 Nf3 Nc6 Bb5':
    'Partie espagnole : le Fou attaque le Cavalier qui défend e5. Ce n’est pas encore une menace, car le pion e4 serait repris.',
  'e4 c5': 'Défense sicilienne : les Noirs contestent la case d4 depuis le côté.',
  'e4 e6': 'Défense française : les Noirs préparent d5 pour attaquer le pion e4.',
  'e4 e6 d4': 'Le second pion central : les Blancs prennent tout le centre.',
  'e4 e6 d4 d5': 'Les Noirs attaquent le pion e4, comme prévu.',
  'e4 e6 d4 d5 e5':
    'Variante d’avance : le pion avance au lieu d’être échangé. Il prend de l’espace et enlève la case f6 au Cavalier noir.',
  'e4 c6': 'Défense Caro-Kann : comme la française, mais le Fou c8 pourra sortir avant e6.',
  'e4 c6 d4': 'Les Blancs prennent tout le centre.',
  'e4 c6 d4 d5': 'Les Noirs attaquent le pion e4.',
  'e4 c6 d4 d5 e5':
    'Variante d’avance : on gagne de l’espace et on garde les pièces noires à l’étroit.',
  'e4 d5': 'Défense scandinave : les Noirs attaquent e4 dès le premier coup.',
  'e4 d5 exd5': 'On prend : le pion noir disparaît du centre.',
  d4: 'Le pion de la Dame prend le centre. Il est déjà protégé par la Dame.',
  'd4 d5': 'Les Noirs bloquent le pion et prennent leur part du centre.',
  'd4 d5 c4':
    'Gambit Dame : les Blancs offrent le pion c4 pour éloigner le pion d5 du centre. Ce n’est pas un vrai sacrifice, le pion se récupère facilement.',
  'd4 d5 c4 e6':
    'Gambit Dame refusé : le pion e6 tient solidement d5. Le Fou f8 peut sortir, le Roi pourra roquer vite.',
};
