


import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Loader2 } from 'lucide-react';

interface ConfirmModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    variant?: 'danger' | 'warning' | 'info';
}
const VARIANT_ICON = {
    danger: AlertTriangle,
    warning: AlertTriangle,
    info: AlertTriangle,
};
const VARIANT_COLOR = {
    danger: 'text_danger',
    warning: 'text_warning',
    info: 'text_info',
};

export function ConfirmModal({
    open,
    onClose,
    onConfirm,
    title = 'Confirmer la suppression',
    message = 'Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.',
    confirmLabel = 'Supprimer',
    cancelLabel = 'Annuler',
    loading = false,
    variant = 'danger',
}: ConfirmModalProps) {

    const Icon = VARIANT_ICON[variant];
    const colorClass = VARIANT_COLOR[variant];

    return (
        <Modal open={open} onClose={onClose} size="sm">
            <div className="confirm_modal">
                <div className={`confirm_modal_icon ${colorClass}`}>
                <Icon size={28} />
                </div>

                <h3 className="text fs_lg"> {title} </h3>
                <p className="text fs_sm text_muted">{message}</p>

                <div className="confirm_modal_actions">
                <button type="button" className="btn bg_hover border_hover btn_md radius_large" onClick={onClose} disabled={loading}>
                    <div className="text text_body"> {cancelLabel} </div> 
                </button>

                <button
                    type="button"
                    className={`btn btn_md radius_large ${
                    variant === 'danger' ? 'btn_danger' : 'btn_primary'}`}
                    onClick={onConfirm}
                    disabled={loading}>
                    {loading ? (
                        <>
                            <Loader2 size={16} className="spin" />
                            <div className="text text_body text_white">Suppression...</div>
                        </>
                    ) : (
                     <div className="text text_body text_white">{confirmLabel}</div>
                    )}
                </button>
                </div>
            </div>
        </Modal>
    );

}