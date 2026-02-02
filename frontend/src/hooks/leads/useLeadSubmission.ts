import { useState } from 'react';
import toast from 'react-hot-toast';
import { useLeadsCreateMutation } from '@/features/leads/leadsApi';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';
import { useNavigate } from 'react-router-dom';

export function useLeadSubmission(masterId: string | undefined, isAuthed: boolean, role: string | null) {
    const navigate = useNavigate();
    const [attach, setAttach] = useState<File[]>([]);
    const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
    // const [premiumSessionId, setPremiumSessionId] = useState<string | null>(null); // PREMIUM LEAD: commented out

    const [uploadMany] = useFilesUploadManyMutation();
    const [createLead, { isLoading }] = useLeadsCreateMutation();

    const handleSendLead = async () => {
        if (!isAuthed || role !== 'CLIENT') {
            toast.error('Only authorized clients can send leads. Please register or log in.');
            navigate('/register');
            return;
        }

        try {
            let fileIds: string[] = [];
            if (attach.length) {
                const up = await uploadMany({ files: attach }).unwrap();
                const items = up?.data?.items ?? up?.items ?? [];
                fileIds = items.map((x: any) => x.id).filter(Boolean);
            }

            const payload: any = {
                masterId,
                name: (document.getElementById('lead_name') as HTMLInputElement)?.value || '',
                clientPhone: (document.getElementById('lead_phone') as HTMLInputElement)?.value || '',
                message: (document.getElementById('lead_message') as HTMLInputElement)?.value || '',
                fileIds,
                // premiumPaymentSessionId: premiumSessionId || undefined, // PREMIUM LEAD: commented out
            };

            const result = await createLead(payload).unwrap();
            const leadId = result?.data?.id ?? result?.id;
            setSubmittedLeadId(leadId || null);
            toast.success('Lead sent');

            const messageEl = document.getElementById('lead_message') as HTMLInputElement;
            if (messageEl) messageEl.value = '';

            const nameEl = document.getElementById('lead_name') as HTMLInputElement;
            if (nameEl) nameEl.value = '';

            const phoneEl = document.getElementById('lead_phone') as HTMLInputElement;
            if (phoneEl) phoneEl.value = '';

            setAttach([]);
            // setPremiumSessionId(null); // PREMIUM LEAD: commented out
        } catch (e: any) {
            toast.error(e?.data?.message || e?.message || 'Failed to send lead');
        }
    };

    const resetSubmittedLead = () => {
        setSubmittedLeadId(null);
    };

    return {
        attach,
        setAttach,
        // premiumSessionId, setPremiumSessionId, // PREMIUM LEAD: commented out
        handleSendLead,
        isLoading,
        submittedLeadId,
        resetSubmittedLead,
    };
}
