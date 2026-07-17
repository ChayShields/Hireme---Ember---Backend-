import { adminClient } from "./adminClient";
import { createClient } from "./supabase/server";

export async function getUser(columns) {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user || !user.id) {
        console.log(error)
        return null;
    }

    const {
        data: userData,
        error: userError
    } = await adminClient.from('panel_settings').select(columns || "*").eq('id', user.id).single();

    if (!userData || userError) {
        console.log(userError);
        return null;
    }

    return {
        ...userData,
        email: user.email
    };

}