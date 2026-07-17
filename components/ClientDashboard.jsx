'use client'

import { Container, Image, NumberFormatter, Paper, SimpleGrid, Text, Title, TextInput } from "@mantine/core";
import { useFavicon } from "@mantine/hooks";
import { useState } from 'react';
import ClientCommissionWidget from "./ClientCommissionWidget";

export default function ClientDashboard({ panelData, commissions }) {
    useFavicon(panelData.logo);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredCommissions = commissions.filter(commission =>
        commission.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Container size={1200} my="calc(2% + 3rem)">
            <Image src={panelData.logo} alt={panelData.display_name} h={40} w="auto" />

            <SimpleGrid mb="2rem" mt="1rem" cols={{ base: 1, sm: 2, md: 3, lg: 4 }}>
                <Paper>
                    <Text size="xl" fw={500}>Total Spend</Text>
                    <Text fz="2rem" fw={700} c="bright"><NumberFormatter value={commissions.reduce((acc, commission) => acc + commission.total_paid, 0)} prefix={panelData.settings.currency_prefix} /></Text>
                </Paper>
                <Paper>
                    <Text size="xl" fw={500}>Total Owed</Text>
                    <Text fz="2rem" fw={700} c="bright"><NumberFormatter value={commissions.reduce((acc, commission) => acc + (commission.total_value - commission.total_paid), 0)} prefix={panelData.settings.currency_prefix} /></Text>
                </Paper>
                <Paper>
                    <Text size="xl" fw={500}>Total Commissions</Text>
                    <Text fz="2rem" fw={700} c="bright"><NumberFormatter value={commissions.length} /></Text>
                </Paper>
                <Paper>
                    <Text size="xl" fw={500}>Active Commissions</Text>
                    <Text fz="2rem" fw={700} c="bright"><NumberFormatter value={commissions.filter(commission => commission.status === 'in_progress').length} /></Text>
                </Paper>
            </SimpleGrid>
            <Title order={2} fz="1.2rem" mb="1rem">Commissions</Title>
            <TextInput
                placeholder="Search commissions by title"
                value={searchTerm}
                styles={{ input: { border: "none", borderRadius: 15 } }}
                size="md"
                onChange={(event) => setSearchTerm(event.currentTarget.value)}
                mb="1rem"
            />
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
                {filteredCommissions.map(commission => (
                    <ClientCommissionWidget panelData={panelData} commission={commission} />
                ))}
            </SimpleGrid>
        </Container>
    )
}
