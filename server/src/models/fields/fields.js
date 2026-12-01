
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

const phoneField = () => ({
  type: String,
  trim: true,
  maxlength: [14, 'Le numéro de téléphone ne peut pas dépasser 14 caractères'],
});

const emailField = () => ({
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Format de l'adresse e-mail invalide"],
    required: [true, "L'adresse e-mail est obligatoire"],
    unique: true,
});

const passwordField = () => ({
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
    select: false,
});

const fullNameField = () => ({
  type: String,
  trim: true,
  maxlength: [100, 'Le nom complet ne peut pas dépasser 100 caractères'],
});

module.exports = {
    usernameField,
    phoneField,
    emailField,
    passwordField,
    fullNameField,
};