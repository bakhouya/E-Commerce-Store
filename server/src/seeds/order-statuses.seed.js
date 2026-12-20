

const OrderStatus   = require('../models/sales/order-status.model');
const logger        = require('../config/logger');

/* ================================================================================ */
// ORDER_STATUSES: full lifecycle of a Cash-on-Delivery order
/* ================================================================================ */
/* Why? /*
/*   Provides a ready-to-use set of statuses for orders. /*
/*   Seeded automatically on startup if the collection is empty. /*
/* Lifecycle (Cash on Delivery): /*
/*   1. pending            : order received, not yet confirmed /*
/*   2. confirmed          : order confirmed by the store /*
/*   3. preparing          : order being prepared /*
/*   4. shipped            : order handed to the delivery company /*
/*   5. out_for_delivery   : order out for delivery to the customer /*
/*   6. delivered          : order delivered and paid (COD) /*
/*   7. cancelled          : order cancelled by customer or store /*
/*   8. returned           : order returned by the customer /*
/*   9. refunded           : money refunded (for completeness) /*
/* ================================================================================ */
const ORDER_STATUSES = [

    {
        title: 'En attente',
        code: 'pending',
        description: 'Commande reçue, en attente de confirmation.',
        color: '#F59E0B', 
    },
    {
        title: 'Confirmée',
        code: 'confirmed',
        description: 'Commande confirmée par le magasin.',
        color: '#3B82F6', 
    },
    {
        title: 'En préparation',
        code: 'preparing',
        description: 'Commande en cours de préparation.',
        color: '#8B5CF6', 
    },
    {
        title: 'Expédiée',
        code: 'shipped',
        description: 'Commande remise au livreur.',
        color: '#06B6D4', 
    },
    {
        title: 'En cours de livraison',
        code: 'out_for_delivery',
        description: 'Commande en cours de livraison au client.',
        color: '#0EA5E9', 
    },
    {
        title: 'Livrée',
        code: 'delivered',
        description: 'Commande livrée et payée (paiement à la livraison).',
        color: '#10B981', 
    },
    {
        title: 'Annulée',
        code: 'cancelled',
        description: 'Commande annulée par le client ou le magasin.',
        color: '#EF4444', 
    },
    {
        title: 'Retournée',
        code: 'returned',
        description: 'Commande retournée par le client.',
        color: '#F97316', 
    },
    {
        title: 'Remboursée',
        code: 'refunded',
        description: 'Commande remboursée au client.',
        color: '#6B7280', 
    },
    {
        title: 'Échec',
        code: 'failed',
        description: 'La livraison a échoué (client injoignable, etc.).',
        color: '#DC2626', 
    },

];
/* ================================================================================ */



/* ================================================================================ */
/* seedOrderStatuses: insert order statuses if the collection is empty /*
/* ================================================================================ */
/* Why? /*
/*   Runs automatically on startup so the app has a usable lifecycle /*
/*   Idempotent: does nothing if statuses already exist /*
/* ================================================================================ */
const seedOrderStatuses = async () => {
    
  const count = await OrderStatus.estimatedDocumentCount();
  if (count > 0) {logger.info({ count }, 'Order statuses already seeded'); return;}

  // Remove duplicates by code, keep insertion order
  const seen = new Set();
  const unique = ORDER_STATUSES.filter((s) => {
    if (seen.has(s.code)) return false;
    seen.add(s.code);
    return true;
  });

  const docs = unique.map((s) => ({ ...s, is_active: true }));

  await OrderStatus.insertMany(docs);
  logger.info({ count: docs.length }, 'Order statuses seeded');

};
/* ================================================================================ */



module.exports = { seedOrderStatuses, ORDER_STATUSES };