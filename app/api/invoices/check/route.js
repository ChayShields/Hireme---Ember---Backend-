import Stripe from 'stripe';
import { getUser } from '../../../../utils/getUser';

export async function POST(req) {
    const { invoice_id } = await req.json();

    const user = await getUser("id, sk");

    let stripeKey = process.env.STRIPE_SECRET_KEY;

    // Fetch Stripe Key
    if (!stripeKey) {
        if (user.sk) {
            stripeKey = user.sk;
        }
    }

    let stripe;

    try {
        stripe = new Stripe(stripeKey);
        await stripe.customers.list({ limit: 1 });
    } catch (error) {
        return new Response(JSON.stringify({ message: "Invalid Stripe key" }), { status: 400 });
    }

    if (!stripeKey) {
        return new Response(JSON.stringify({ message: 'No Stripe key found' }), { status: 500 });
    }

    if (!invoice_id) {
        return new Response(JSON.stringify({ message: 'Invoice ID is required' }), { status: 400 });
    }

    try {
        const invoice = await stripe.invoices.retrieve(invoice_id);
        return new Response(JSON.stringify({ isPaid: invoice.paid, paidAt: new Date(invoice.status_transitions.paid_at * 1000).toISOString() }), { status: 200 });
    } catch (error) {
        console.log(error);
        return new Response(JSON.stringify({ message: 'Error retrieving invoice status' }), { status: 500 });
    }
}