'use client'

import { Button, Card, Group, NumberFormatter, Stack, Text } from "@mantine/core";
import StatusBadge from "./StatusBadge/StatusBadge";
import { modals } from "@mantine/modals";
import TrackingPage from "./TrackingPage";
import { timeUntil } from "../utils/timeUntil";

export default function ClientCommissionWidget({ panelData, commission }) {

    const openCommission = () => {
        modals.open({
            title: commission.title,
            size: "60rem",
            children: <TrackingPage commission={commission} />
        })
    }

    return <Card key={commission.id}>
        <Group mb="1rem" justify="space-between">
            <Text size="lg" fw={700} c="bright">{commission.title}</Text>
            <StatusBadge status={commission.status} />
        </Group>
        <Stack gap="0.4rem">
            <Group justify="space-between">
                <Text>Total Value</Text>
                <Text c="bright"><NumberFormatter value={commission.total_value} prefix={panelData.settings.currency_prefix} /></Text>
            </Group>
            <Group justify="space-between">
                <Text>Total Paid</Text>
                <Text c="bright"><NumberFormatter value={commission.total_paid} prefix={panelData.settings.currency_prefix} /></Text>
            </Group>
            <Group justify="space-between">
                <Text>Created At</Text>
                <Text c="bright">{timeUntil(new Date(commission.created_at))}</Text>
            </Group>
            <Group justify="space-between">
                <Text>Deadline</Text>
                <Text c="bright">{timeUntil(new Date(commission.deadline))}</Text>
            </Group>
            <Button onClick={openCommission} c="#fff" mt="1rem" color="primary">View commission</Button>
        </Stack>
    </Card>
}

