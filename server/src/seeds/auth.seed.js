
const Permission    = require('../models/accounts/permission.model');
const Role          = require('../models/accounts/role.model');
const User          = require('../models/accounts/user.model');
const logger        = require('../config/logger');

// ================================================================================
// seedAuth: seed permissions, roles, and users (idempotent)
// --------------------------------------------------------------------------------
//  Creates the base access model (permissions, roles, admin/responsable users).
//  Idempotent: does nothing if users already exist.
// ================================================================================
const seedAuth = async () => {
  // 1. Check if already seeded
  const userCount = await User.estimatedDocumentCount();
  if (userCount > 0) {
    logger.info({ count: userCount }, 'Auth already seeded');
    return;
  }

  // 2. Clear existing data (development only)
  await User.deleteMany({});
  await Role.deleteMany({});
  await Permission.deleteMany({});
  logger.info('Auth collections cleared');

  // 3. Permissions
  const permissions = await Permission.insertMany([

    { label: 'visitor:read', title: 'Voir les visiteurs', description: 'Consulter les statistiques des visiteurs' },
    // User
    { label: 'user:read',   title: 'Voir les utilisateurs',    description: 'Consulter la liste des utilisateurs' },
    { label: 'user:create', title: 'Créer un utilisateur',     description: 'Ajouter de nouveaux utilisateurs' },
    { label: 'user:update', title: 'Modifier un utilisateur',  description: 'Éditer les informations des utilisateurs' },
    { label: 'user:delete', title: 'Supprimer un utilisateur', description: 'Supprimer des utilisateurs' },

    // Role
    { label: 'role:read',   title: 'Voir les rôles',           description: 'Consulter la liste des rôles' },
    { label: 'role:create', title: 'Créer un rôle',            description: 'Ajouter de nouveaux rôles' },
    { label: 'role:update', title: 'Modifier un rôle',         description: 'Éditer les rôles existants' },
    { label: 'role:delete', title: 'Supprimer un rôle',        description: 'Supprimer des rôles' },

    // City
    { label: 'city:read',   title: 'Voir les villes',    description: 'Consulter la liste des villes' },
    { label: 'city:create', title: 'Créer une ville',    description: 'Ajouter de nouvelles villes' },
    { label: 'city:update', title: 'Modifier une ville', description: 'Éditer les villes existantes' },
    { label: 'city:delete', title: 'Supprimer une ville', description: 'Supprimer des villes' },

    // Category
    { label: 'category:read',   title: 'Voir les catégories',    description: 'Consulter la liste des catégories' },
    { label: 'category:create', title: 'Créer une catégorie',    description: 'Ajouter de nouvelles catégories' },
    { label: 'category:update', title: 'Modifier une catégorie', description: 'Éditer les catégories existantes' },
    { label: 'category:delete', title: 'Supprimer une catégorie',description: 'Supprimer des catégories' },

    // Product
    { label: 'product:read',   title: 'Voir les produits',    description: 'Consulter la liste des produits' },
    { label: 'product:create', title: 'Créer un produit',     description: 'Ajouter de nouveaux produits' },
    { label: 'product:update', title: 'Modifier un produit',  description: 'Éditer les produits existants' },
    { label: 'product:delete', title: 'Supprimer un produit', description: 'Supprimer des produits' },

    // Service
    { label: 'service:read',   title: 'Voir les services',    description: 'Consulter la liste des services' },
    { label: 'service:create', title: 'Créer un service',    description: 'Ajouter de nouveaux services' },
    { label: 'service:update', title: 'Modifier un service', description: 'Éditer les services existants' },
    { label: 'service:delete', title: 'Supprimer un service', description: 'Supprimer des services' },

    // Slider
    { label: 'slider:read',   title: 'Voir les sliders',    description: 'Consulter la liste des sliders' },
    { label: 'slider:create', title: 'Créer un slider',    description: 'Ajouter de nouveaux sliders' },
    { label: 'slider:update', title: 'Modifier un slider', description: 'Éditer les sliders existants' },
    { label: 'slider:delete', title: 'Supprimer un slider', description: 'Supprimer des sliders' },

    // Supplier
    { label: 'supplier:read',   title: 'Voir les fournisseurs',    description: 'Consulter la liste des fournisseurs' },
    { label: 'supplier:create', title: 'Créer un fournisseur',    description: 'Ajouter de nouveaux fournisseurs' },
    { label: 'supplier:update', title: 'Modifier un fournisseur', description: 'Éditer les fournisseurs existants' },
    { label: 'supplier:delete', title: 'Supprimer un fournisseur', description: 'Supprimer des fournisseurs' },

    // OrderStatus
    { label: 'order_status:read',   title: 'Voir les statuts de commande',    description: 'Consulter la liste des statuts de commande' },
    { label: 'order_status:create', title: 'Créer un statut de commande',    description: 'Ajouter de nouveaux statuts de commande' },
    { label: 'order_status:update', title: 'Modifier un statut de commande', description: 'Éditer les statuts de commande existants' },
    { label: 'order_status:delete', title: 'Supprimer un statut de commande', description: 'Supprimer des statuts de commande' },

    // Settings
    { label: 'settings:update', title: 'Modifier les paramètres', description: 'Mettre à jour les paramètres du site' },

    // Offer
    { label: 'offer:read',   title: 'Voir les offres',    description: 'Consulter la liste des offres' },
    { label: 'offer:create', title: 'Créer une offre',    description: 'Ajouter de nouvelles offres' },
    { label: 'offer:update', title: 'Modifier une offre', description: 'Éditer les offres existantes' },
    { label: 'offer:delete', title: 'Supprimer une offre', description: 'Supprimer des offres' },

    // Order
    { label: 'order:read',   title: 'Voir les commandes',    description: 'Consulter la liste des commandes' },
    { label: 'order:update', title: 'Modifier une commande', description: 'Mettre à jour le statut des commandes' },
    { label: 'order:delete', title: 'Supprimer une commande', description: 'Supprimer des commandes' },

    { label: 'expense-type:read',   title: 'Voir les types de dépense',    description: 'Consulter les types de dépense' },
    { label: 'expense-type:create', title: 'Créer un type de dépense',    description: 'Ajouter des types de dépense' },
    { label: 'expense-type:update', title: 'Modifier un type de dépense', description: 'Éditer les types de dépense' },

    { label: 'transaction:read',   title: 'Voir les transactions',    description: 'Consulter la liste des transactions' },
    { label: 'transaction:update', title: 'Modifier une transaction', description: 'Éditer les transactions manuelles' },
    { label: 'transaction:delete', title: 'Supprimer une transaction', description: 'Supprimer les transactions manuelles' },

    { label: 'expense:read',   title: 'Voir les dépenses',    description: 'Consulter la liste des dépenses' },
    { label: 'expense:create', title: 'Créer une dépense',    description: 'Ajouter de nouvelles dépenses' },
    { label: 'expense:update', title: 'Modifier une dépense', description: 'Éditer les dépenses existantes' },
    { label: 'expense:delete', title: 'Supprimer une dépense', description: 'Supprimer des dépenses' },

    { label: 'refund:read',   title: 'Voir les remboursements',    description: 'Consulter la liste des remboursements' },
    { label: 'refund:create', title: 'Créer un remboursement',    description: 'Ajouter de nouveaux remboursements' },
    { label: 'refund:update', title: 'Modifier un remboursement', description: 'Éditer les remboursements existants' },
    { label: 'refund:delete', title: 'Supprimer un remboursement', description: 'Supprimer des remboursements' },

    { label: 'role:read',   title: 'Voir les rôles',    description: 'Consulter la liste des rôles' },
    { label: 'role:create', title: 'Créer un rôle',    description: 'Ajouter de nouveaux rôles' },
    { label: 'role:update', title: 'Modifier un rôle', description: 'Éditer les rôles existants' },
    { label: 'role:delete', title: 'Supprimer un rôle', description: 'Supprimer des rôles' },

  ]);
  logger.info({ count: permissions.length }, 'Permissions created');

  // 4. Roles
  const adminRole = await Role.create({
    title: 'Administrateur',
    slug: 'admin',
    description: 'Accès complet au système',
    permissions: permissions.map((p) => p._id),
    is_system: true,
  });

  const responsableRole = await Role.create({
    title: 'Responsable',
    slug: 'responsable',
    description: 'Gestion du catalogue et des produits',
    permissions: permissions
      .filter((p) => p.label.startsWith('category:') || p.label.startsWith('product:'))
      .map((p) => p._id),
  });
  logger.info({ admin: adminRole.slug, responsable: responsableRole.slug }, 'Roles created');

  // 5. Users
  const admin = await User.create({
    username: 'admin',
    email: 'admin@store.com',
    password: 'Admin1234',
    full_name: 'Admin User',
    roles: [adminRole._id],
    is_superuser: true,
    is_active: true,
  });

  const responsable = await User.create({
    username: 'responsable',
    email: 'responsable@store.com',
    password: 'Responsable1234',
    full_name: 'Responsable User',
    roles: [responsableRole._id],
    is_superuser: false,
    is_active: true,
  });
  logger.info({ admin: admin.username, responsable: responsable.username }, 'Users created');
};

module.exports = { seedAuth };