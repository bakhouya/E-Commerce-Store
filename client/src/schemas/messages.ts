


export const MESSAGES = {


  REQUIRED: 'Le champ {field} est requis',
  INVALID: 'La valeur de {field} est invalide',
  TOO_SHORT: '{field} doit contenir au moins {min} caractères',
  TOO_LONG: '{field} ne doit pas dépasser {max} caractères',

  EMAIL_INVALID: 'Adresse e-mail invalide',
  EMAIL_REQUIRED: 'L\'adresse e-mail est requise',

  PHONE_TOO_LONG: 'Le numéro de téléphone ne doit pas dépasser {max} caractères',
  PHONE_INVALID: 'Numéro de téléphone invalide',

  URL_INVALID: 'Lien invalide — doit commencer par http:// ou https://',
  URL_SOCIAL_INVALID: 'Lien {network} invalide',

  CURRENCY_CODE_LENGTH: 'Le code doit contenir exactement {length} lettres',
  CURRENCY_CODE_FORMAT: 'Le code doit contenir uniquement des lettres',
  CURRENCY_SYMBOL_TOO_LONG: 'Le symbole ne doit pas dépasser {max} caractères',

  SHIPPING_COST_INVALID: 'Le coût de livraison doit être un nombre positif',
  SHIPPING_MIN_INVALID: 'Le montant minimum doit être un nombre positif',

  MAINTENANCE_MESSAGE_TOO_LONG: 'Le message de maintenance ne doit pas dépasser {max} caractères',


  SETTINGS_TITLE_TOO_SHORT: 'Le titre doit contenir au moins {min} caractères',
  SETTINGS_TITLE_TOO_LONG: 'Le titre ne doit pas dépasser {max} caractères',
  SETTINGS_DESCRIPTION_TOO_LONG: 'La description ne doit pas dépasser {max} caractères',
  SETTINGS_TAGS_TOO_MANY: 'Trop de tags — maximum {max}',
  SETTINGS_TAG_TOO_LONG: 'Un tag ne doit pas dépasser {max} caractères',

  USERNAME_TOO_SHORT: 'Le nom d\'utilisateur doit contenir au moins {min} caractères',
  USERNAME_TOO_LONG: 'Le nom d\'utilisateur ne doit pas dépasser {max} caractères',
  PASSWORD_REQUIRED: 'Le mot de passe est requis',
  PASSWORD_TOO_SHORT: 'Le mot de passe doit contenir au moins {min} caractères',
} as const;


type TemplateVars = Record<string, string | number>;

export const t = (template: string, vars: TemplateVars = {}): string => {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
};