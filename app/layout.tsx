import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {default:"Dígame Licenciado | El conocimiento no tiene edad",template:"%s | Dígame Licenciado"},
  description:"Motor LPX de aprendizaje progresivo. Aprende a tu ritmo con conceptos, práctica, retos y proyectos.",
  applicationName:"Dígame Licenciado LPX",
  icons:{icon:"/icon.png"},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  return <html lang="es"><body>{children}</body></html>;
}
