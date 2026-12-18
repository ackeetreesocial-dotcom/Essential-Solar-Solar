import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Support running in CJS/ESM contexts
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Constants
const DEFAULT_DOMAIN = 'https://essentialsolar.jm';
const FIREBASE_CONFIG_PATH = path.join(__dirname, 'firebase-applet-config.json');
const DATA_FILE_PATH = path.join(__dirname, 'src', 'data.ts');

async function run() {
  console.log('🚀 Starting Sitemap and robots.txt generator...');

  // 1. Determine local site domain using env fallback hierarchy
  let siteUrl = process.env.VITE_SITE_URL || process.env.APP_URL || DEFAULT_DOMAIN;
  if (siteUrl.endsWith('/')) {
    siteUrl = siteUrl.slice(0, -1);
  }
  console.log(`📡 Target base domain configured as: ${siteUrl}`);

  // 2. Base static storefront pages
  const staticPages = [
    { route: '', changefreq: 'daily', priority: '1.0' },
    { route: 'shop', changefreq: 'daily', priority: '0.9' },
    { route: 'residential', changefreq: 'weekly', priority: '0.9' },
    { route: 'commercial', changefreq: 'weekly', priority: '0.9' },
    { route: 'battery', changefreq: 'weekly', priority: '0.8' },
    { route: 'financing', changefreq: 'weekly', priority: '0.8' },
    { route: 'services', changefreq: 'weekly', priority: '0.8' },
    { route: 'case-studies', changefreq: 'weekly', priority: '0.8' },
    { route: 'solar', changefreq: 'weekly', priority: '0.8' },
    { route: 'about', changefreq: 'monthly', priority: '0.7' },
    { route: 'contact', changefreq: 'monthly', priority: '0.7' },
    { route: 'book', changefreq: 'weekly', priority: '0.8' },
    { route: 'faq', changefreq: 'monthly', priority: '0.7' },
    { route: 'warranty', changefreq: 'monthly', priority: '0.6' },
    { route: 'delivery', changefreq: 'monthly', priority: '0.6' },
    { route: 'returns', changefreq: 'monthly', priority: '0.6' },
    { route: 'privacy', changefreq: 'monthly', priority: '0.5' },
    { route: 'terms', changefreq: 'monthly', priority: '0.5' },
  ];

  const productIdsSet = new Set<string>();

  try {
    const dataModule = await import('./src/data.js');
    if (dataModule && dataModule.PRODUCTS && Array.isArray(dataModule.PRODUCTS)) {
      dataModule.PRODUCTS.forEach((prod: any) => {
        if (prod && prod.id) {
          productIdsSet.add(prod.id);
        }
      });
    }
  } catch {
    try {
      if (fs.existsSync(DATA_FILE_PATH)) {
        const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
        const matches = fileContent.matchAll(/id:\s*['"]([^'"]+)['"]/g);
        for (const match of matches) {
          const id = match[1];
          if (id && !id.startsWith('#') && !id.startsWith('starter-') && !id.startsWith('cond-') && !['solar-street-lighting', 'solar-energy-storage', 'hybrid-solar-systems'].includes(id)) {
            productIdsSet.add(id);
          }
        }
      }
    } catch {
      // Fallback safely
    }
  }

  try {
    if (fs.existsSync(FIREBASE_CONFIG_PATH)) {
      const configJson = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8'));
      const projectId = configJson.projectId;
      const databaseId = configJson.firestoreDatabaseId || '(default)';
      
      if (projectId) {
        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents/products`;
        const response = await fetch(firestoreUrl);
        if (response.ok) {
          const data = await response.json();
          if (data && data.documents && Array.isArray(data.documents)) {
            data.documents.forEach((doc: any) => {
              const fields = doc.fields || {};
              const id = fields.id?.stringValue;
              if (id) {
                productIdsSet.add(id);
              } else {
                const parts = doc.name ? doc.name.split('/') : [];
                const lastPart = parts[parts.length - 1];
                if (lastPart) {
                  productIdsSet.add(lastPart);
                }
              }
            });
          }
        }
      }
    }
  } catch {
    // Skip remote Firestore sync if unavailable at build time
  }

  const today = new Date().toISOString().split('T')[0];
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  staticPages.forEach((page) => {
    const routePath = page.route ? `/${page.route}` : '';
    xml += '  <url>\n';
    xml += `    <loc>${siteUrl}${routePath}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
    xml += `    <priority>${page.priority}</priority>\n`;
    xml += '  </url>\n';
  });

  Array.from(productIdsSet).forEach((productId) => {
    xml += '  <url>\n';
    xml += `    <loc>${siteUrl}/product/${productId}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>weekly</changefreq>\n`;
    xml += `    <priority>0.7</priority>\n`;
    xml += '  </url>\n';
  });

  xml += '</urlset>\n';

  let robotsTxt = `# Essential Solar Jamaica Robots Exclusion File\n`;
  robotsTxt += `User-agent: *\n`;
  robotsTxt += `Allow: /\n\n`;
  robotsTxt += `Disallow: /solaradmin\n`;
  robotsTxt += `Disallow: /solaradmin/\n`;
  robotsTxt += `Disallow: /admin\n`;
  robotsTxt += `Disallow: /admin/\n`;
  robotsTxt += `Disallow: /checkout\n`;
  robotsTxt += `Disallow: /checkout/\n`;
  robotsTxt += `Disallow: /cart\n`;
  robotsTxt += `Disallow: /cart/\n`;
  robotsTxt += `Disallow: /account\n`;
  robotsTxt += `Disallow: /account/\n\n`;
  robotsTxt += `Sitemap: ${siteUrl}/sitemap.xml\n`;

  // 7. Write to output locations
  const writeOutputs = (fileName: string, content: string) => {
    // Write to static public folder so it gets bundled persistently
    const publicDir = path.join(__dirname, 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    const publicPath = path.join(publicDir, fileName);
    fs.writeFileSync(publicPath, content, 'utf-8');
    console.log(`✓ Saved ${fileName} persistently to: /public/${fileName}`);

    // Post-build injection: write directly to build output folder if it exists
    const distDir = path.join(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      const distPath = path.join(distDir, fileName);
      fs.writeFileSync(distPath, content, 'utf-8');
      console.log(`✓ Injected ${fileName} into live build folder: /dist/${fileName}`);
    }
  };

  writeOutputs('sitemap.xml', xml);
  writeOutputs('robots.txt', robotsTxt);

  console.log('🎉 SEO Sitemap and configurations successfully generated!');
}

run().catch((err) => {
  console.error('❌ Error generating SEO materials:', err);
  process.exit(1);
});
