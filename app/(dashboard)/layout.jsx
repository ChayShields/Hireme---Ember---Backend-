import { redirect } from "next/navigation";
import Layout from "../../components/Layout";
import { getUser } from "../../utils/getUser";

export default async function DashboardLayout({ children }) {
    const user = await getUser("id, subscription_id");

    if (!user) {
        return redirect('/login');
    }

    if (process.env.IS_HOSTED_VERSION && !user.subscription_id) {
        return redirect('/login?error=no_subscription');
    }

    let status = "active";

    // If it's the hosted version and the user is not the demo user, check the subscription status
    if (process.env.IS_HOSTED_VERSION && user.id !== process.env.DEMO_USER_ID) {
        const stripe = require('stripe')(process.env.ENV === "local" ? process.env.BUZZ_STRIPE_SECRET_KEY_TEST : process.env.BUZZ_STRIPE_SECRET_KEY);
        const subscription = await stripe.subscriptions.retrieve(user.subscription_id);

        status = subscription.status;
    }

    if (status === 'active' || status === 'trialing') {
        return (
            <Layout>
                {children}
            </Layout>
        );
    }

    return redirect(`/login?error=subscription_expired`);
}