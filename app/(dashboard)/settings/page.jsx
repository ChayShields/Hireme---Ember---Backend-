import Settings from "../../../components/Settings";
import { getUser } from "../../../utils/getUser";

export const metadata = {
    title: 'Settings | Panel'
}

export default async function Page() {
    const user = await getUser();

    const isHostedVersion = process.env.IS_HOSTED_VERSION;

    if (!user) return redirect('/login');

    return <Settings isHostedVersion={isHostedVersion} />
}