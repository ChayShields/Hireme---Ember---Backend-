import { adminClient } from "../../../../utils/adminClient";
import { getUser } from "../../../../utils/getUser";

export async function POST(request) {
    const { id, loginEmail } = await request.json();

    const user = await getUser("id");

    if (!user) {
        return new Response(JSON.stringify({ error: 'Not authenticated' }), { status: 401 });
    }

    // Check an email exists for the client
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!loginEmail || !emailRegex.test(loginEmail)) {
        return new Response(JSON.stringify({ error: 'Invalid or no email exists for this client' }), { status: 400 });
    }

    const newPassword = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);


    // Update the password in the authentication database
    const { error: updateAuthError } = await adminClient.auth.admin.updateUserById(id, {
        password: newPassword
    });


    if (updateAuthError) {
        if (updateAuthError.code === 'user_not_found') {
            // Create the client user in the authentication database
            const { data: authUser, error: authUserError } = await adminClient.auth.admin.createUser({
                email: loginEmail,
                password: newPassword,
                email_confirm: true
            })
            if (authUserError) {
                console.log("Error creating user in auth database: ", authUserError);
                return new Response(JSON.stringify({ error: 'An error occurred while creating the client user in the authentication database' }), { status: 500 });
            }
            // Update the password and ID in the panel_clients table
            const { error: updateClientError } = await adminClient.from('panel_clients').update({
                id: authUser.user.id,
                password: newPassword
            }).eq('id', id).eq('panel_id', user.id);
            if (updateClientError) {
                return new Response(JSON.stringify({ error: 'An error occurred while updating the password in the panel_clients table' }), { status: 500 });
            }

            return new Response(JSON.stringify({ client: { id: authUser.user.id, password: newPassword }, message: 'Password reset successfully' }), { status: 200 });
        }
        return new Response(JSON.stringify({ error: 'An error occurred while updating the password in the authentication database' }), { status: 500 });
    } else {
        // Update the password in the panel_clients table
        const { error: updateClientError } = await adminClient.from('panel_clients').update({
            password: newPassword
        }).eq('id', id).eq('panel_id', user.id);

        if (updateClientError) {
            return new Response(JSON.stringify({ error: 'An error occurred while updating the password in the panel_clients table' }), { status: 500 });
        }
    }



    return new Response(JSON.stringify({ client: { id: id, password: newPassword }, message: 'Password reset successfully' }), { status: 200 });
}
