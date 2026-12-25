


import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import * as RadixTooltip from '@radix-ui/react-tooltip';
import { queryClient } from "./lib/queryClient";
import App from "./App";
// import { Toaster } from 'sonner';
import { Toaster } from '@/components/ui/Toaster';

// import "swiper/css";
// import "swiper/css/navigation";
// import "swiper/css/effect-creative";
// import "aos/dist/aos.css";

import "@/styles/main.scss";
 

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RadixTooltip.Provider>
        <App />
        <Toaster />
        {/* <Toaster
          position="top-right"
          richColors
          closeButton
          duration={3500}
          toastOptions={{
            style: {
              fontFamily: 'inherit',
            },
          }}
        /> */}
      </RadixTooltip.Provider>
    </QueryClientProvider>
  </StrictMode>,
);

