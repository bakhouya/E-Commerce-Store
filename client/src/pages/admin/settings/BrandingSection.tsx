import { useSettingsStore } from '@/store/useSettingsStore';
import { useBrandingDraft } from '@/store/useBrandingDraft';
import { ImageUpload } from '@/components/forms/ImageUpload';
import { FormHead } from '@/components/forms';

interface Props {
  uploading?: boolean;
  progress?: number;
}

export default function BrandingSection({ uploading = false, progress}: Props) {

    const settings = useSettingsStore((s) => s.settings);
    const { logo, favicon, banner, setFile } = useBrandingDraft();

    const preview = (file: File | null | undefined, url?: string | null) => {
        if (file) return URL.createObjectURL(file);
        return url;
    };

    return (
        <div className="settings_section">

            <FormHead title="Images de la boutique" description="Informations générales de la boutique"/>

            <div className="branding_rows">
                <ImageUpload
                    label="Logo"
                    value={preview(logo, settings?.branding?.logo)}
                    onFileSelect={(file) => setFile('logo', file)}
                    onRemove={() => setFile('logo', null)}
                    uploading={uploading && !!logo}
                    progress={uploading && logo ? progress : undefined}
                    aspect="1/1"
                    hint="Format carré recommandé, PNG, JPG ou WebP, 2 Mo max"
                />
                <div className="driver"></div>
                <ImageUpload
                    label="Favicon"
                    value={preview(favicon, settings?.branding?.favicon)}
                    onFileSelect={(file) => setFile('favicon', file)}
                    onRemove={() => setFile('favicon', null)}
                    uploading={uploading && !!favicon}
                    progress={uploading && favicon ? progress : undefined}
                    aspect="1/1"
                    hint="32 × 32 px ou 64 × 64 px, ICO ou PNG"
                />
                <div className="driver"></div>
                <ImageUpload
                    label="Bannière"
                    value={preview(banner, settings?.branding?.banner)}
                    onFileSelect={(file) => setFile('banner', file)}
                    onRemove={() => setFile('banner', null)}
                    uploading={uploading && !!banner}
                    progress={uploading && banner ? progress : undefined}
                    aspect="16/9"
                    hint="1200 × 630 px recommandé, JPG, PNG ou WebP"
                />
            </div>

        </div>
    );

}