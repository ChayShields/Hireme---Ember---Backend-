import { adminClient } from "../../../../utils/adminClient";
import { getUser } from "../../../../utils/getUser";
import { NextResponse } from 'next/server';

export async function POST(request) {
   
    const { username, discord, email, avatar_url } = await request.json();

    const user = await getUser("id, settings");

    const customerEmailDomain = user?.settings?.customer_email_domain || "ember.io";

    if (!user) {
        console.log('Not authenticated');
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (process.env.IS_HOSTED_VERSION !== 'true') {
        // Check a client with this email doesn't already exist
        const { data: clients, error: clientError } = await adminClient.from('panel_clients').select('id').eq('panel_id', user.id).eq('email', email);

        if (clientError) {
            console.log("clientError", clientError);
            return NextResponse.json({ error: 'An error occurred while checking for existing clients' }, { status: 500 });
        }
        if (clients && clients.length > 0) {
            return NextResponse.json({ error: 'A client with this email already exists' }, { status: 400 });
        }
    }

    // Generate a random password for the client to be returned
    const password = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    const login_email = process.env.IS_HOSTED_VERSION === 'true' ? generateEmail(username, customerEmailDomain) : email;

    let newUser = {
        id: uuidv4(),
        email: login_email,
        password: password,
    };

    // Create the user in the authentication database
    if (user.id !== process.env.DEMO_USER_ID) {
        const { data: authUser, error: authUserError } = await adminClient.auth.admin.createUser({
            email: login_email,
            password: password,
            email_confirm: true
        })

        if (authUserError) {
            if (authUserError.code === 'email_exists') {
                return NextResponse.json({ error: 'Error please try again. (EMAIL_TAKEN)' }, { status: 400 });
            }
            console.log("authUserError", authUserError);
            return NextResponse.json({ error: 'An error occurred while creating the user in the authentication database' }, { status: 500 });
        }

        newUser = authUser.user;
    }

    let newClient;

    if (process.env.IS_HOSTED_VERSION === 'true') {
        // Create the client using the extra login_email field
        const { data: newClientData, error: newClientError } = await adminClient.from('panel_clients').insert({
            id: newUser.id,
            panel_id: user.id,
            username,
            discord,
            email,
            login_email,
            avatar_url,
            password
        }).select().single();

        if (newClientError) {
            console.log("newClientError", newClientError);
            return NextResponse.json({ error: 'An error occurred while creating the client' }, { status: 500 });
        }

        newClient = newClientData;

    } else {
        // Create the client using the email field because this is the self-hosted version
        const { data: newClientData, error: newClientError } = await adminClient.from('panel_clients').insert({
            id: newUser.id,
            panel_id: user.id,
            username,
            discord,
            email,
            avatar_url,
            password
        }).select().single();

        if (newClientError) {
            console.log("newClientError", newClientError);
            return NextResponse.json({ error: 'An error occurred while creating the client' }, { status: 500 });
        }

        newClient = newClientData;
    }

    // Return the client data
    return NextResponse.json({
        data: {
            client: {
                ...newClient,
                password
            }
        }
    }, { status: 200 });
}

function uuidv4() {
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
        (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
    );
}

function generateEmail(username, customerEmailDomain) {
    return `${username.replace(/[^a-zA-Z0-9]/g, '')}-${Math.floor(1000000000 + Math.random() * 9000000000)}@${customerEmailDomain}`;
}