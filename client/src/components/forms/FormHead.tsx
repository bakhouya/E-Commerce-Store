
import { Info  } from 'lucide-react';
import { Tooltip } from '@/components/ui/Tooltip';

interface FormHeadProps {
  title: string;
  description?: string;
}

export const FormHead = ({ title, description }: FormHeadProps) => {

    return (
        <div className="form_header">

        <div className="form_head_left">
            <h2 className="text fs_xl fw_semibold">{title}</h2>
        </div>

        
        <Tooltip content={description ?? title}>
            <button type="button" className="btn btn_icon btn_sm bg_hover radius_large" aria-label={description ?? title}>
                <Info size={18} className="text text_body"/>
            </button>
        </Tooltip>

        </div>
    );

};

export default FormHead;

