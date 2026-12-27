import {CampusShell} from "@/components/ui";
import AdminDashboard from "@/components/AdminDashboard";
export const metadata={title:"Vista previa de administración",robots:{index:false,follow:false}};
export default function Preview(){return <CampusShell role="admin"><AdminDashboard preview data={{students:null,teachers:null,progress:null,applications:null,drafts:null,revenue:null}}/></CampusShell>}
