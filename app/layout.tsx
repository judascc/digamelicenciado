import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {default:"Dígame Licenciado | Tecnología que se aprende haciendo",template:"%s | Dígame Licenciado"},
  description:"Campus tecnológico y motor LPX. Aprende con conceptos, práctica, retos y proyectos en Duitama y desde cualquier lugar.",
  applicationName:"Dígame Licenciado LPX",
  icons:{icon:"/icon.png"},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  return <html lang="es"><body>{children}</body></html>;
}
