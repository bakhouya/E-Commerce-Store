
// const fs = require('fs');
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const Settings = require('../../models/settings/settings.model');
const { buildInvoiceHTML } = require('./invoice/invoice.template');
const { buildFileUrl } = require('../../utils/file');

// ================================================================================
// ================================================================================
const resolveAsset = async (src) => {
  if (!src) return null;
  if (/^data:/i.test(src)) return src;

  const url = buildFileUrl(src);

  if (/^https?:/i.test(url)) {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || 'image/png';
      const buffer = Buffer.from(await res.arrayBuffer());
      return `data:${contentType};base64,${buffer.toString('base64')}`;
    } catch {
      return null;
    }
  }
  return null;
};
// ================================================================================

// ================================================================================
// ================================================================================
const buildQR = async (order) => {
  const baseUrl = process.env.APP_URL || 'http://localhost:5000';
  const url = `${baseUrl}/api/v1/orders/${order._id}/invoice`;
  try {
    return await QRCode.toDataURL(url, { width: 128, margin: 1 });
  } catch {
    return null;
  }
};
// ================================================================================


// ================================================================================
// ================================================================================
let browserPromise = null;
const getBrowser = () => {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({
        headless: true,
        args: [ '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage' ],
      })
      .then((browser) => {
        browser.on('disconnected', () => {
          browserPromise = null;
        });
        return browser;
      })
      .catch((err) => {
        browserPromise = null;
        throw err;
      });
  }
  return browserPromise;
};
// ================================================================================


// ================================================================================
// ================================================================================
const closeBrowser = async () => {
  if (browserPromise) {
    const b = await browserPromise;
    browserPromise = null;
    await b.close();
  }
};
// ================================================================================


/* ================================================================================
 * generateInvoicePDF
 * ================================================================================ */
const generateInvoicePDF = async (order, res) => {
  const settings = await Settings.get();
  const logoDataUri = await resolveAsset(settings?.branding?.logo);
  const qrDataUri = await buildQR(order);

  const html = buildInvoiceHTML(order, settings, logoDataUri, qrDataUri);

  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, {waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.evaluateHandle('document.fonts.ready');

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '8mm', right: '8mm', bottom: '8mm', left: '8mm' },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="bon-de-commande-${order.tracking_code}.pdf"`);
    res.setHeader('Content-Length', pdf.length);
    res.end(pdf);
  } finally {
    await page.close();
  }
};
// ================================================================================


module.exports = { generateInvoicePDF, closeBrowser };