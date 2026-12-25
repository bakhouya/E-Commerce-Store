

import { Toaster as SonnerToaster } from 'sonner';

export const Toaster = () => {
  return (
    <SonnerToaster
      position="top-right"
      closeButton
      duration={3500}
      visibleToasts={4}
      gap={10}
      offset={16}

      toastOptions={{
        classNames: {
          toast: 'app_toast',
          title: 'app_toast_title',
          description: 'app_toast_desc',
          actionButton: 'app_toast_action',
          cancelButton: 'app_toast_cancel',
          closeButton: 'app_toast_close',
          icon: 'app_toast_icon',
          success: 'app_toast_success',
          error: 'app_toast_error',
          warning: 'app_toast_warning',
          info: 'app_toast_info',
          loading: 'app_toast_loading',
        },
      }}
    />
  );
};