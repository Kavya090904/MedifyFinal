import { query } from './src/config/db.js';

async function deleteCounselors() {
    const names = ['carol white', 'Bob smith', 'Alice Johson', 'Alice Johnson'];

    try {
        console.log('Starting counselor deletion...');

        for (const name of names) {
            // First find the user ids to clean up both tables
            const result = await query(
                "SELECT user_id FROM user_master WHERE LOWER(full_name) = $1 AND role = 'counselor'",
                [name.toLowerCase()]
            );

            if (result.rows.length > 0) {
                for (const row of result.rows) {
                    const userId = row.user_id;
                    console.log(`Deleting ${name} (ID: ${userId})...`);

                    // Delete from counselor_master first due to potential FK (though usually CASCADE is set)
                    await query("DELETE FROM counselor_master WHERE user_id = $1", [userId]);
                    // Delete from user_master
                    await query("DELETE FROM user_master WHERE user_id = $1", [userId]);

                    console.log(`Successfully deleted ${name}`);
                }
            } else {
                console.log(`Counselor ${name} not found.`);
            }
        }

        console.log('Deletion process completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error during deletion:', error);
        process.exit(1);
    }
}

deleteCounselors();
