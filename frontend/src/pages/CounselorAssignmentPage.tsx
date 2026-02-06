import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CounselorAssignment } from '@/components/hod/CounselorAssignment';
import React from 'react';

export default function CounselorAssignmentPage() {
    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Counselor Assignment</h1>
                    <p className="text-muted-foreground">Manage student-counselor mappings for your department</p>
                </div>

                <CounselorAssignment />
            </div>
        </DashboardLayout>
    );
}
