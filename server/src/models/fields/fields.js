

const emptyToNull = (v) => (typeof v === 'string' && v.trim() === '' ? null : v);
const emptyToUndefined = (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

const urlField = ({ message = 'URL invalide (doit commencer par http:// ou https://)' } = {}) => ({
    type: String,
    trim: true,
    default: null,
    match: [/^https?:\/\/.+/i, message],
});

const imageUrlField = () => ({
    type: String,
    trim: true,
    default: null,
    // match: [/^http?:\/\/.+/i, "URL d'image invalide (doit commencer par http:// ou https://)"],
});

const emailField = ({ required = false, unique = false } = {}) => ({
  type: String,
  trim: true,
  lowercase: true,
  default: undefined,
  set: emptyToUndefined,
  match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email invalide'],
  ...(required && { required: [true, "L'adresse e-mail est obligatoire"] }),
  ...(unique && { unique: true, sparse: true }),
});

const phoneField = ({ maxlength = 20 } = {}) => ({
  type: String,
  trim: true,
  default: null,
  set: emptyToNull,
  maxlength: [maxlength, 'Téléphone trop long'],
  match: [/^\+?[0-9\s\-().]{6,}$/, 'Numéro de téléphone invalide'],
});

const currencyCodeField = () => ({
  type: String,
  trim: true,
  uppercase: true,
  default: 'MAD',
  match: [/^[A-Z]{3}$/, 'Code de devise invalide (3 lettres majuscules)'],
});

const currencySymbolField = () => ({
  type: String,
  trim: true,
  default: 'DH',
  maxlength: [5, 'Symbole de devise trop long'],
});

const usernameField = () => ({
  type: String,
  required: [true, "Le nom d'utilisateur est obligatoire"],
  unique: true,
  trim: true,
  lowercase: true,
  minlength: [3, "Le nom d'utilisateur doit contenir au moins 3 caractères"],
  maxlength: [30, "Le nom d'utilisateur ne peut pas dépasser 30 caractères"],
  match: [
    /^[a-z0-9_]+$/,
    "Le nom d'utilisateur ne peut contenir que des lettres minuscules, des chiffres et des underscores",
  ],
});

const passwordField = () => ({
  type: String,
  required: [true, 'Le mot de passe est obligatoire'],
  minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
  maxlength: [72, 'Le mot de passe ne peut pas dépasser 72 caractères'],
  select: false,
});

const fullNameField = () => ({
  type: String,
  trim: true,
  maxlength: [100, 'Le nom complet ne peut pas dépasser 100 caractères'],
});

const titleField = () => ({
  type: String,
  trim: true,
  required: [true, 'Le titre est requis'],
  maxlength: [100, 'Titre trop long'],
});

const descriptionField = ({ maxlength = 500, label = 'Description' } = {}) => ({
  type: String,
  trim: true,
  maxlength: [maxlength, `${label} trop longue`],
});

const tagsField = () => ({
  type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
  default: [],
  validate: {
    validator: (v) => v.length <= 20,
    message: 'Maximum 20 tags',
  },
});

module.exports = {
  urlField, imageUrlField, emailField, phoneField,
  currencyCodeField, currencySymbolField, usernameField,
  passwordField, fullNameField, titleField, descriptionField, tagsField,
};