import Link from "next/link";
import {redirect} from "next/navigation";
import {identity} from "@/lib/backend";
import {CampusShell} from "@/components/ui";
import RobotLab from "@/components/RobotLab";
export const dynamic="force-dynamic";
export const metadata={title:"Laboratorio Robótica IA",robots:{index:false,follow:false}};
export default async function RoboticsAdmin(){
 const s=await identity();
 if(!s)redirect("/acceso?destino=admin");
 if(!s.isAdmin)return <CampusShell active="perfil"><section className="panel access-card"><h1>Laboratorio privado</h1><p>Solo el propietario autorizado puede acceder.</p><Link className="btn secondary" href="/campus">Volver al campus</Link></section></CampusShell>;
 return <CampusShell role="admin" active="robotica"><RobotLab/></CampusShell>;
}
