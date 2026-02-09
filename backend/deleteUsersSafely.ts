import { query } from './src/config/db.js';

async function deleteUsersSafely() {
    const identifiers = [
        'riya',
        'shreya',
        'D24CE161',
        'grishma',
        'Meghansh Thakker',
        'kavya',
        'KAVYA'
    ];

    try {
        console.log('Starting safe user deletion...');

        for (const id of identifiers) {
            const result = await query(
                "SELECT user_id, full_name, student_id FROM user_master WHERE LOWER(full_name) = $1 OR LOWER(student_id) = $1",
                [id.toLowerCase()]
            );

            if (result.rows.length > 0) {
                for (const row of result.rows) {
                    const userId = row.user_id;
                    console.log(`Cleaning up dependencies for user: ${row.full_name} (ID: ${userId})...`);

                    // Cleanup known dependency tables
                    // Order matters if there are nested dependencies
                    await query("DELETE FROM requisitionslip_master WHERE user_id = $1 OR counsellor_id = $1", [userId]);
                    await query("DELETE FROM counselor_master WHERE user_id = $1", [userId]);
                    // Update any users assigned to this person if they were a counselor
                    await query("UPDATE user_master SET assigned_counsellor_id = NULL WHERE assigned_counsellor_id = $1", [userId]);

                    // Finally delete from user_master
                    await query("DELETE FROM user_master WHERE user_id = $1", [userId]);

                    console.log(`Successfully deleted ${row.full_name}`);
                }
            } else {
                console.log(`No user found matching: ${id}`);
            }
        }

        console.log('Safe user deletion process completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error during deletion:', error);
        process.exit(1);
    }
}

deleteUsersSafely();
