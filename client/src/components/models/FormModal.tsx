

import { Modal } from './Modal';
import { SubmitButton } from '@/components/forms';

interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSubmit: () => void;
  loading?: boolean;
  submitLabel?: string;
  loadingLabel?: string;
  submitDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function FormModal({
  open,
  onClose,
  title,
  children,
  onSubmit,
  loading = false,
  submitLabel = 'Enregistrer',
  loadingLabel = 'Enregistrement...',
  submitDisabled = false,
  size = 'md',
}: FormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size={size}>
      <form className="form_modal_form" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <div className="form_modal_body">{children}</div>

        <footer className="form_modal_footer">
          <button type="button" className="btn btn_lg radius_large bg_hover border_hover" onClick={onClose} disabled={loading}>
             <div className="text_body"> Annuler </div>
          </button>

          <SubmitButton loading={loading} disabled={submitDisabled} label={submitLabel} loadingLabel={loadingLabel}/>
        </footer>
      </form>
    </Modal>
  );
}