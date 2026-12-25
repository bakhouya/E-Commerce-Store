


import { useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';


interface ImageUploadProps {
    label: string;
    value?: string | null;
    onFileSelect: (file: File) => void;
    onRemove?: () => void;
    uploading?: boolean;
    progress?: number;
    accept?: string;
    aspect?: string;
    hint?: string;
}

export const ImageUpload = ({ label, value, onFileSelect, onRemove, uploading = false, progress, accept = 'image/*', aspect = '16/9', hint }: ImageUploadProps) => {
    
    const inputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        onFileSelect(file);      
        e.target.value = '';
    };

    return (
        <div className="image_row">

            <div className="image_row_label">
                <span className="text text_body">{label}</span>
            </div>

            <div className="image_row_body">

                <label htmlFor={label} className="upload_image" onClick={() => inputRef.current?.click()} disabled={uploading}>
                    <Upload size={14} />
                    <input ref={inputRef} id={label} type="file" accept={accept} onChange={handleChange} className="image_row_input" hidden/>
                </label>


                <div className={`image_row_preview ${uploading ? 'is_uploading' : ''}`} onClick={() => !uploading && inputRef.current?.click()}>
                    {value ? (
                        <img src={value} alt={label} className="image_row_img" />
                    ) : (
                        <div className="image_row_emptyb">
                            {/* {uploading ? (
                                <Loader2 size={24} className="spin" />
                            ) : (
                                <ImageIcon size={24} />
                            )}
                            <div>{uploading ? '...' : ''}</div> */}
                        </div>
                    )}

                    {value && !uploading && onRemove && (
                        <button type="button" className="image_row_remove" onClick={(e) => {e.stopPropagation(); onRemove();}} aria-label={`Supprimer ${label}`}>
                            <X size={14} />
                        </button>
                    )}
                </div>

               

            </div>

            {hint && (
                <span className="text fs_sm text_muted">{hint}</span>
            )}

        </div>
    );

};