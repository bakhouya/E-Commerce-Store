

import type { LucideIcon } from 'lucide-react';
import { 
    LayoutDashboard, Package, ShoppingCart, Users, ShieldCheck, MapPin, Tag, Wrench, 
    Image, Truck, ClipboardList, Settings, BadgePercent, Receipt, RefreshCcw, Wallet, TrendingUp} from 'lucide-react';
import { ROUTES } from '@/routes/adminPath';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  permission?: string;
  badge?: string | number;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const adminNav: NavSection[] = [

    {
        title: 'Tableau de bord',
        items: [
        { label: 'Vue d\'ensemble', to: ROUTES.ADMIN, icon: LayoutDashboard },
        ],
    },
    {
        title: 'Ventes',
        items: [
        { label: 'Commandes', to: ROUTES.ADMIN_ORDERS, icon: ShoppingCart, permission: 'order:read' },
        { label: 'Statuts de commande', to: ROUTES.ADMIN_ORDER_STATUS, icon: ClipboardList, permission: 'order_status:read' },
        { label: 'Remboursements', to: ROUTES.ADMIN_REFUNDS, icon: RefreshCcw, permission: 'refund:read' },
        { label: 'Offres', to: ROUTES.ADMIN_OFFERS, icon: BadgePercent, permission: 'offer:read' },
        ],
    },
    {
        title: 'Catalogue',
        items: [
        { label: 'Produits', to: ROUTES.ADMIN_PRODUCTS, icon: Package, permission: 'product:read' },
        { label: 'Catégories', to: ROUTES.ADMIN_CATEGORIES, icon: Tag, permission: 'category:read' },
        { label: 'Services', to: ROUTES.ADMIN_SERVICES, icon: Wrench, permission: 'service:read' },
        { label: 'Sliders', to: ROUTES.ADMIN_SLIDERS, icon: Image, permission: 'slider:read' },
        { label: 'Fournisseurs', to: ROUTES.ADMIN_SUPPLIERS, icon: Truck, permission: 'supplier:read' },
        ],
    },
    {
        title: 'Finance',
        items: [
        { label: 'Transactions', to: ROUTES.ADMIN_TRANSACTIONS, icon: Wallet, permission: 'transaction:read' },
        { label: 'Dépenses', to: ROUTES.ADMIN_EXPENSES, icon: Receipt, permission: 'expense:read' },
        { label: 'Types de dépense', to: ROUTES.ADMIN_EXPENSE_TYPES, icon: Receipt, permission: 'expense-type:read' },
        { label: 'Visiteurs', to: ROUTES.ADMIN_VISITORS, icon: TrendingUp, permission: 'visitor:read' },
        ],
    },
    {
        title: 'Administration',
        items: [
        { label: 'Utilisateurs', to: ROUTES.ADMIN_USERS, icon: Users, permission: 'user:read' },
        { label: 'Rôles', to: ROUTES.ADMIN_ROLES, icon: ShieldCheck, permission: 'role:read' },
        { label: 'Villes', to: ROUTES.ADMIN_CITIES, icon: MapPin, permission: 'city:read' },
        { label: 'Paramètres', to: ROUTES.ADMIN_SETTINGS, icon: Settings, permission: 'settings:update' },
        ],
    },

];