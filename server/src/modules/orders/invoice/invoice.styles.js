/* ================================================================================
 * invoice.styles: CSS for the invoice PDF
 * --------------------------------------------------------------------------------
 * Matches the reference PDF:
 *   - Orange top/bottom banners
 *   - Thin gray border around the content
 *   - 3-column header (store | title | meta)
 *   - 2-column Client / Commande table
 *   - 4-column items table with product grouping and variant rows
 *   - Right-aligned totals
 *   - Light orange thank-you box
 *   - Centered QR code
 *   - Orange footer
 * ================================================================================ */
const getInvoiceCSS = () => `
:root {
  --orange: #eb5d25;
  --orange-soft: #FEF3C7;
  --orange-border: #fbb024;
  --ink: #111827;
  --text: #374151;
  --muted: #6B7280;
  --faint: #9CA3AF;
  --line: #ced1d8;
  --border: #D1D5DB;
  --blue: #eb5d25;
  --bg: #FFFFFF;
  --radius: 5px ;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
html, body {
  font-family: 'Manrope', 'DM sans', 'Outfit', sans-serif;
  font-feature-settings: 'tnum' 1;
  color: var(--text);
  font-size: 15px;
  line-height: 1.45;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  background: var(--bg);
}

/* ================================================================================
 * TOP BANNER
 * ================================================================================ */
.top-banner {
    position: relative ;
    height: 30px;
    background: var(--orange);
}
.top-banner::after {
  content: "" ;
  position: absolute ;
  width: 30px ;
  height: 30px ;
  background-color: white ;
  border-radius: 50% ;
  bottom: -15px ;
  left: 50% ;
  transform: translateX(-50%) ;
}

/* ================================================================================
 * CONTENT FRAME
 * ================================================================================ */
.content {
  margin-top: 8px;
  height: 90vh ;
}

/* ================================================================================
 * HEADER
 * ================================================================================ */
.invoice-header {
  display: column;
  justify-content: center ;
//   grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding-block: 20px ;
}

.invoice-header .store {
  margin-top: 25px ;
}

.invoice-header .store .logo {
  padding: auto ;
  margin-bottom: 30px;
  display: flex ;
  justify-content: center ;
}

.invoice-header .store .logo img {
  height: 50px;
  object-fit: contain;
}



.invoice-header .title {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.invoice-header .title h1 {
  font-weight: 800;
  font-size: 24px;
  text-transform: uppercase;
  line-height: 1.1;
}

.invoice-header .meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  text-align: right;
  gap: 2px;
}

.invoice-header .meta .date {
  font-size: 10px;
  color: var(--muted);
}

.invoice-header .meta .code {
  font-weight: 700;
  font-size: 11px;
  color: var(--ink);
}

/* ================================================================================
 * INFO BLOCK (Client / Commande)
 * ================================================================================ */
.info-block {
    width: 100%;
    border-collapse: collapse;
    margin-top: 30px;
    font-size: 13px !important ;
}
.info-block td {
    vertical-align: top;
    padding: 0;
    width: 50%;
    border: 1px solid var(--line);
}
.info-block .box {
    padding: 10px 12px;
    height: 100% ;
    border-radius: var(--radius) ;
}
.info-block .box .line {
  color: var(--text);
  margin-bottom: 2px;
}
.info-block .box .line .key {
  color: var(--ink);
  font-weight: 600;
  width: 110px !important ;
  display: inline-block ;
}

/* ================================================================================
 * ITEMS TABLE
 * ================================================================================ */
.items-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 14px;
}

.items-table thead th {
  font-size: 13px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--ink);
  text-align: left;
  padding: 10px 12px;
  border : 1px solid var(--line);
//   border-top : 0 ;
//   background-color: var(--orange);
//   color: white ;
}

.items-table thead th.center, .items-table tbody td.center { text-align: center; }
.items-table thead th.right, .items-table tbody td.right { text-align: right; }

.items-table tbody td {
  padding: 10px 12px;
  border: 1px solid var(--line);
  vertical-align: top;
  font-size: 13px;
  color: var(--text);
}

.items-table tbody tr:last-child td {
  border: 1px solid var(--line);
}

.items-table .product-group td {
  font-weight: 700;
  color: var(--ink);
  border-top: 0 ;
}

.items-table .product-group .remise-line {
  margin-top: 2px;
  font-size: 13;
  color: var(--blue);
  font-weight: 500;
}

.items-table .product-group .remise-line .old {
  margin-right: 8px;
}

.items-table .product-group .remise-line .remise {
  font-weight: 600;
}

.items-table .variant-row td {
  font-size: 13px;
  color: var(--text);
}

.items-table .variant-row .v-name {
  color: var(--text);
}

.items-table .variant-row .v-name b {
  font-weight: 600;
  color: var(--ink);
}

.items-table .variant-row td.strong {
  font-weight: 700;
  color: var(--ink);
}

/* ================================================================================
 * TOTALS
 * ================================================================================ */
.totals {
  width: 50% ;
  margin: 12px 0 0 auto;
  break-inside: avoid;
  page-break-inside: avoid;
  border: 1px solid var(--line);
}

.totals .row {
  display: flex;
  justify-content: space-between;
  padding: 10px ;
  font-size: 13px;
  border-bottom: 1px solid var(--line) ;
}

.totals .row span:first-child { color: var(--muted); }
.totals .row span:last-child { font-weight: 600; color: var(--ink); }

.totals .grand {
  padding: 10px ;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.totals .grand .grand-label {
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--ink);
}

.totals .grand .grand-amount {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
}

/* ================================================================================
 * THANK-YOU BOX
 * ================================================================================ */
.thank-you {
  margin-top: 16px;
  background: var(--orange-soft);
  padding: 10px 14px;
  font-size: 13px;
  color: var(--text);
  break-inside: avoid;
  page-break-inside: avoid;
}

/* ================================================================================
 * QR CODE
 * ================================================================================ */
.qr-wrap {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.qr-wrap img {
  width: 110px;
  height: 110px;
}

/* ================================================================================
 * BOTTOM BANNER
 * ================================================================================ */
.bottom-banner {
    position: relative ;
    height: 20px;
    background: var(--orange);
    //   margin: 10px -14mm 0 -14mm;
}
.bottom-banner::after {
    content: "" ;
    position: absolute ;
    width: 20px ;
    height: 20px ;
    background-color: white ;
    border-radius: 50% ;
    top: -10px ;
    left: 50% ;
    transform: translateX(-50%) ;
}

/* ================================================================================
 * FOOTER
 * ================================================================================ */
.invoice-footer {
  margin-top: 10px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

.invoice-footer a {
  color: var(--muted);
  text-decoration: none;
}


/* ============================================================
 * SVG WATERMARK / BACKGROUND SHAPE
 * ============================================================ */
.bg-shape {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}

.bg-shape svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.content {
  position: relative;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 1000'><circle cx='720' cy='80' r='180' fill='%23eb5d25' opacity='0.04'/><circle cx='60' cy='920' r='220' fill='%23eb5d25' opacity='0.04'/><path d='M0,700 L800,450 L800,560 L0,810 Z' fill='%23eb5d25' opacity='0.03'/></svg>");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center;
  z-index: 1;
} 

/* Optional: give the page a very subtle gradient base */
body {
  background: #ffffff;
}







`;

module.exports = { getInvoiceCSS };