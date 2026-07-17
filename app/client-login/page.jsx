import { Suspense } from 'react';
import ClientLoginPage from '../../components/ClientLoginPage';
import { adminClient } from '../../utils/adminClient';

export const metadata = {
    title: 'Client Login | Panel'
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function Page() {

    let data;
    let error;

    const { data: localData, error: localError } = await adminClient.from('panel_settings').select('*').single()
    data = localData;
    error = localError;

    if (!data || error) {
        data = {
            logo: "https://ember.buzz.dev/_next/image?url=%2Fandroid-chrome-512x512.png&w=64&q=75",
            display_name: "Ember",
        }
    }

    return <Suspense fallback={<div></div>}>
        <ClientLoginPage panelData={data} />
    </Suspense>
}
