import { query } from './src/config/db.js';

async function deleteUsers() {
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
        console.log('Starting user deletion...');

        for (const id of identifiers) {
            console.log(`Searching for: ${id}...`);

            // Search by full_name or student_id
            const result = await query(
                "SELECT user_id, full_name, student_id FROM user_master WHERE LOWER(full_name) = $1 OR LOWER(student_id) = $1",
                [id.toLowerCase()]
            );

            if (result.rows.length > 0) {
                for (const row of result.rows) {
                    const userId = row.user_id;
                    console.log(`Deleting user: ${row.full_name} (ID: ${userId}, Student ID: ${row.student_id})...`);

                    // Delete from counselor_master just in case any were counselors
                    await query("DELETE FROM counselor_master WHERE user_id = $1", [userId]);
                    // Delete from user_master
                    await query("DELETE FROM user_master WHERE user_id = $1", [userId]);

                    console.log(`Successfully deleted ${row.full_name}`);
                }
            } else {
                console.log(`No user found matching: ${id}`);
            }
        }

        console.log('User deletion process completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error during deletion:', error);
        process.exit(1);
    }
}

deleteUsers();
