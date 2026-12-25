

import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { useEffect } from "react";

import { useGlobalClickSound } from "@/utils/useGlobalClickSound";
import { useSocketNotifications } from '@/hooks/includes/useSocketNotifications';
import ClickSound  from "@/assets/sounds/click.wav" ;
import { useSettings } from '@/hooks/useSettings';
import { useBootstrapAuth } from '@/hooks/useBootstrapAuth';
import { SeoHead } from '@/components/seo/SeoHead';

function AppBoot() {
  useSettings();
  useBootstrapAuth();
  useGlobalClickSound(ClickSound);
  useSocketNotifications();
  return null;
}

function App() {

    // useEffect(() => {AOS.init({ duration: 800, easing: "ease-out-cubic", once: true, offset: 100,});}, []);
    // useBootstrapAuth();
    // useSettings();
    return (
        <>
        <SeoHead />       
        <AppBoot />
        <RouterProvider router={router} />
        </>
    );

  
}
export default App


