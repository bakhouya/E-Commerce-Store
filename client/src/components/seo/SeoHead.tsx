

import { useEffect } from 'react';
import { useSettingsStore } from '@/store/useSettingsStore';


export const SeoHead = () => {
  const settings = useSettingsStore((s) => s.settings);

  useEffect(() => {
    if (!settings) return;

    const { title, description, tags, branding, contact } = settings;

    if (title) document.title = title;

    const upsertMeta = ( attr: 'name' | 'property', key: string, content: string) => {
      if (!content) return;
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('name', 'description', description || '');
    upsertMeta('name', 'keywords', (tags || []).join(', '));

    if (branding?.favicon) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = branding.favicon;
      link.type = 'image/webp';
    }


    upsertMeta('property', 'og:title', title || '');
    upsertMeta('property', 'og:description', description || '');
    upsertMeta('property', 'og:image', branding?.banner || branding?.logo || '');
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', title || '');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title || '');
    upsertMeta('name', 'twitter:description', description || '');
    upsertMeta('name', 'twitter:image', branding?.banner || branding?.logo || '');


    if (contact?.email) upsertMeta('name', 'author', title || '');
  }, [settings]);

  return null;
};