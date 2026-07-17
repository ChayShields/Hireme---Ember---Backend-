import { redirect } from "next/navigation";
import ClientDashboard from "../../components/ClientDashboard";
import { adminClient } from "../../utils/adminClient";
import { getClientUser } from "../../utils/getClientUser";

export default async function Page() {
    const user = await getClientUser();

    if (!user) {
        return redirect('/client-login')
    }

    // Get the data of the Ember panel owner based on the client's panel_id
    const { data: panelData, error: panelError } = await adminClient.from('panel_settings').select('settings, logo, display_name').eq('id', user.panel_id).single();

    if (panelError || !panelData) {
        console.log("Error getting panel data", panelError)
        return redirect('/client-login')
    }

    // Fetch all the commissions for the client to calculate statistics
    const { data: commissions, error: commissionsError } = await adminClient.from('panel_commissions').select('*, client ( * )').eq('client', user.id);

    if (commissionsError || !commissions) {
        console.log("Error getting commissions", commissionsError)
        return redirect('/client-login')
    }

    // Get the requests for each commission and attach them to the commission
    for (const commission of commissions) {
        const { data: requests, error: requestsError } = await adminClient.from('panel_requests').select('*').eq('commission', commission.id);
        commission.requests = requests;
    }

    return (
        <ClientDashboard panelData={panelData} commissions={commissions} />
    )
}

export async function generateMetadata() {
    const user = await getClientUser();

    if (!user) {
        return redirect('/client-login')
    }

    const { data: panelData, error: panelError } = await adminClient.from('panel_settings').select('settings').eq('id', user.panel_id).single();

    if (panelError || !panelData) {
        console.log("Error getting panel data", panelError)
        return redirect('/client-login')
    }

    return {
        title: `Client Dashboard | ${panelData?.settings?.company_name || 'Ember'}`,
        description: "View your client statistics and invoices"
    }
}
