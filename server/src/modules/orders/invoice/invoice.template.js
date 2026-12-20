const { getInvoiceCSS } = require('./invoice.styles');

/* ================================================================================
 * Helpers
 * ================================================================================ */
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const NBSP = '\u00A0';

const formatDate = (date) => {
  const d = new Date(date);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};
const formatDateTime = (date) => {
  const d = new Date(date);
  return `${formatDate(d)} à ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const formatAmount = (value) => {
  const [int, dec] = Number(value || 0).toFixed(2).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)},${dec}${NBSP}DH`;
};
const capitalize = (s) => {
  const str = String(s || '');
  return str.charAt(0).toUpperCase() + str.slice(1);
};
const PAYMENT_METHODS = {
  cash_on_delivery: 'Cash on delivery',
  cod: 'Cash on delivery',
  card: 'Carte bancaire',
  bank_transfer: 'Virement bancaire',
  paypal: 'PayPal',
};
const PAYMENT_STATUS = {
  pending: { label: 'En attente de paiement', color: '#B45309' },
  paid: { label: 'Payé', color: '#15803D' },
  failed: { label: 'Paiement échoué', color: '#B91C1C' },
  refunded: { label: 'Remboursé', color: '#6B7280' },
};

/* ================================================================================
 * buildInvoiceHTML
 * ================================================================================ */
const buildInvoiceHTML = (order, settings, logoDataUri, qrDataUri) => {
  const items = order.items || [];
//   const storeName = settings?.title || 'Jumia Store';
//   const storeAddress = settings?.contact?.address || '';
//   const storeEmail = settings?.contact?.email || '';
  const storePhone = settings?.contact?.phone || '';
  const storeWebsite = settings?.socialLinks?.website || '';
//   const storeRole = 'Full stack developer';

//   const isCOD = order.payment_method === 'cash_on_delivery' || order.payment_method === 'cod';
  const methodLabel = PAYMENT_METHODS[order.payment_method] || capitalize(String(order.payment_method || '—').replace(/_/g, ' '));
  const payStatus = PAYMENT_STATUS[order.payment_status] || {label: capitalize(order.payment_status || '—'), color: '#6B7280' };


  // Group items by product (for remise + variant rows)
  const groups = {};
  items.forEach((item) => {
    const key = item.product_id || item.product_title || 'unknown';
    if (!groups[key]) {
      groups[key] = {
        title: item.product_title || 'Produit',
        oldPrice: Number(item.oldPrice) || 0,
        remise: Number(item.remise) || 0,
        finalPrice: Number(item.price) || 0,
        variants: [],
      };
    }
    groups[key].variants.push({
      label: (item.variant_values || []).map((v) => v.value).filter(Boolean).join(' • ') || '—',
      unit: Number(item.price) || 0,
      quantity: Number(item.quantity) || 0,
      total: Number(item.lineTotal ?? item.total ?? 0),
    });
  });

  const rowsHtml = Object.values(groups).map((group) => {
      const remiseLine = group.oldPrice > 0
          ? `<div class="remise-line">
              <span class="old">Original : ${formatAmount(group.oldPrice)}</span>
              <span class="remise">| Remise : -${formatAmount(group.remise)}</span>
            </div>`
          : '';

      const variantsHtml = group.variants.map((v) => `
        <tr class="variant-row">
          <td>${esc(v.label)}</td>
          <td class="center">${formatAmount(v.unit)}</td>
          <td class="center">${esc(v.quantity)}</td>
          <td class="right strong">${formatAmount(v.total)}</td>
        </tr>`
        ).join('');

      return `
      <tr class="product-group">
        <td colspan="3"><div>${esc(group.title)}</div> ${remiseLine}</td>
        <td class="right strong">${formatAmount(group.finalPrice)}</td>
      </tr>
      ${variantsHtml}`;
    }).join('');

  const qrHtml = qrDataUri ? `<div class="qr-wrap"><img src="${esc(qrDataUri)}"></div>` : '';

  return `<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Bon de commande ${esc(order.tracking_code || 'N/A')} - ${esc(order.customer_name || 'Client')}</title>
    <style>
    ${getInvoiceCSS()}
    </style>
</head>
<body>

  <!-- TOP BANNER -->
  <div class="top-banner"></div>
  <!-- DECORATIVE SVG SHAPE (background layer) -->
  <svg class="bg-shape" viewBox="0 0 800 1000" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
    <circle cx="720" cy="80" r="180" fill="var(--orange)" opacity="0.06"/>
    <circle cx="60" cy="920" r="220" fill="var(--orange)" opacity="0.06"/>
    <path d="M0,700 L800,450 L800,560 L0,810 Z" fill="var(--orange)" opacity="0.05"/>
  </svg>

  <!-- CONTENT FRAME -->
  <div class="content">

    <!-- HEADER -->
    <div class="invoice-header">
      <div class="store">
        ${logoDataUri ? `<div class="logo"><img src="${esc(logoDataUri)}"></div>`: ''}
      </div>
      <div class="title">
        <h1>Bon de commande</h1>
      </div>
    </div>

    <!-- INFO BLOCK -->
    <table class="info-block">
      <tr>
        <td>
          <div class="box">
            <div class="line"><b class="key">Nom        </b><b>:</b>  ${esc(order.customer_name || 'N/A')}</div>
            <div class="line"><b class="key">Téléphone  </b><b>:</b>  ${esc(order.phone || 'N/A')}</div>
            <div class="line"><b class="key">Ville      </b><b>:</b>  ${esc(order.city?.title || 'N/A')}</div>
            <div class="line"><b class="key">Adresse    </b><b>:</b>  ${esc(order.address || 'N/A')}</div>
          </div>
        </td>
        <td>
          <div class="box">
            <div class="line"><b class="key">N°         </b><b>:</b>  ${esc(order.tracking_code || 'N/A')}</div>
            <div class="line"><b class="key">Date       </b><b>:</b>  ${formatDateTime(order.createdAt)}</div>
            <div class="line"><b class="key">Paiement   </b><b>:</b>  ${esc(methodLabel)}</div>
            <div class="line"><b class="key">Status     </b><b>:</b>  <span style="color:${payStatus.color};font-weight:600">${esc(payStatus.label)}</span></div>
          </div>
        </td>
      </tr>
    </table>

    <!-- ITEMS TABLE -->
    <table class="items-table">
      <thead>
        <tr>
          <th> Produit / Variante </th>
          <th class="center"> Prix (DH)</th>
          <th class="center">Qté</th>
          <th class="right">Total (DH)</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <!-- TOTALS -->
    <div class="totals">
      <div class="row"><span>Sous-total</span><span>${formatAmount(order.subtotal)}</span></div>
      ${order.discount ? `<div class="row"><span>Remise</span><span>-${formatAmount(order.discount)}</span></div>` : ''}
      <div class="row"><span>Livraison</span><span>-${formatAmount(order.shipping)}</span></div>
      <div class="grand">
        <span class="grand-label">TOTAL</span>
        <span class="grand-amount">${formatAmount(order.total)}</span>
      </div>
    </div>

    <!-- THANK-YOU BOX -->
    <div class="thank-you">
      Merci pour votre achat - Nous vous souhaitons une agréable expérience de shopping
    </div>

    <!-- QR CODE -->
    ${qrHtml}

  </div>

  <!-- BOTTOM BANNER -->
  <div class="bottom-banner"></div>

  <!-- FOOTER -->
  <div class="invoice-footer">
    ${storeWebsite ? `Website: <a href="${esc(storeWebsite)}">${esc(storeWebsite)}</a> | ` : ''}
    ${esc(storePhone || '')} | Legal: Société à Responsabilité Limitée (SARL)
  </div>

</body>
</html>`;
};

module.exports = { buildInvoiceHTML };