import { adminClient } from "../../../../utils/adminClient";
import { getUser } from "../../../../utils/getUser";

export async function POST(request) {
    const { id } = await request.json();

    const user = await getUser("id");

    if (!user) {
        return new Response(JSON.stringify({ error: 'Not authenticated' }), { status: 401 });
    }

    // Ensure the user owns the client record
    const { data: client, error: clientError } = await adminClient.from('panel_clients').select('id').eq('id', id).eq('panel_id', user.id).single();

    if (clientError) {
        return new Response(JSON.stringify({ error: 'An error occurred while checking if the user owns the client' }), { status: 500 });
    }

    if (!client) {
        return new Response(JSON.stringify({ error: 'Client not found' }), { status: 404 });
    }

    // Delete the client from the authentication database
    const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(id);

    if (deleteAuthError) {
        console.log(deleteAuthError);
        return new Response(JSON.stringify({ error: 'An error occurred while deleting the client from the authentication database' }), { status: 500 });
    }

    const { error: deleteError } = await adminClient.from('panel_clients').delete().eq('id', id).eq('panel_id', user.id);

    if (deleteError) {
        return new Response(JSON.stringify({ error: 'An error occurred while deleting the client' }), { status: 500 });
    }


    return new Response(JSON.stringify({ message: 'Client deleted successfully' }), { status: 200 });
}
