import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

export const register = async (req: Request, res: Response): Promise<void> => {
    const { full_name, email, password, role, department, student_id, mobile_number } = req.body;

    try {
        // Check if user already exists
        const existingUser = await query('SELECT * FROM user_master WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            res.status(400).json({ message: 'User with this email already exists' });
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert user
        const result = await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, must_change_password)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING user_id, full_name, email, role, must_change_password`,
            [full_name, email, passwordHash, role || 'student', department, student_id, mobile_number, false]
        );

        const user = result.rows[0];

        if (user.role === 'counselor') {
            await query(
                'INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, $3)',
                [user.user_id, full_name, department || null]
            );
        }

        const token = jwt.sign(
            { user_id: user.user_id, role: user.role, mustChangePassword: user.must_change_password },
            process.env.JWT_SECRET as string,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    try {
        const result = await query('SELECT * FROM user_master WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            res.status(401).json({ message: 'Invalid email or password' });
            return;
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            res.status(401).json({ message: 'Invalid email or password' });
            return;
        }

        const token = jwt.sign(
            { user_id: user.user_id, role: user.role, mustChangePassword: user.must_change_password },
            process.env.JWT_SECRET as string,
            { expiresIn: '24h' }
        );

        if (user.must_change_password) {
            res.status(200).json({
                message: 'Password update required',
                token,
                requirePasswordUpdate: true,
                user: {
                    user_id: user.user_id,
                    full_name: user.full_name,
                    email: user.email,
                    role: user.role,
                    department: user.department,
                    student_id: user.student_id,
                    yearly_balance: user.yearly_balance
                }
            });
            return;
        }

        res.json({
            message: 'Login successful',
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                department: user.department,
                student_id: user.student_id,
                yearly_balance: user.yearly_balance
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
    const { new_password } = req.body;
    const userId = req.user?.user_id;

    if (!userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(new_password, salt);

        await query(
            'UPDATE user_master SET password_hash = $1, must_change_password = $2, updated_at = CURRENT_TIMESTAMP WHERE user_id = $3',
            [passwordHash, false, userId]
        );

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.user_id;

    if (!userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    try {
        const result = await query(
            'SELECT user_id, full_name, email, role, department, student_id, yearly_balance, mobile_number, must_change_password FROM user_master WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        const user = result.rows[0];
        res.json({
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                department: user.department,
                student_id: user.student_id,
                yearly_balance: user.yearly_balance,
                mobile_number: user.mobile_number,
                must_change_password: user.must_change_password
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const listUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const result = await query(
            `SELECT user_id, full_name, email, role, department, student_id, mobile_number, yearly_balance, must_change_password, created_at, assigned_counsellor_id 
             FROM user_master ORDER BY created_at DESC`
        );
        res.json({ users: result.rows });
    } catch (error) {
        console.error('List users error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const listStudents = async (req: AuthRequest, res: Response): Promise<void> => {
    const role = req.user?.role;
    const userId = req.user?.user_id;

    try {
        let sql = `SELECT user_id, full_name, email, role, department, student_id, assigned_counsellor_id, yearly_balance, mobile_number
                   FROM user_master WHERE role = 'student'`;
        const params: any[] = [];

        if (role === 'hod' && userId) {
            const userRes = await query('SELECT department FROM user_master WHERE user_id = $1', [userId]);
            const dept = userRes.rows[0]?.department;
            if (dept) {
                sql += ` AND department = $1`;
                params.push(dept);
            }
        }

        sql += ` ORDER BY full_name ASC`;
        const result = await query(sql, params);
        res.json({ students: result.rows });
    } catch (error) {
        console.error('List students error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const listCounselors = async (req: AuthRequest, res: Response): Promise<void> => {
    const role = req.user?.role;
    const userId = req.user?.user_id;

    try {
        let sql = `SELECT user_id, full_name, email, role, department, mobile_number
                   FROM user_master WHERE role = 'counselor'`;
        const params: any[] = [];

        if (role === 'hod' && userId) {
            const userRes = await query('SELECT department FROM user_master WHERE user_id = $1', [userId]);
            const dept = userRes.rows[0]?.department;
            if (dept) {
                sql += ` AND department = $1`;
                params.push(dept);
            }
        }

        sql += ` ORDER BY full_name ASC`;
        const result = await query(sql, params);
        res.json({ counselors: result.rows });
    } catch (error) {
        console.error('List counselors error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const assignCounselor = async (req: AuthRequest, res: Response): Promise<void> => {
    const { studentId, counselorId } = req.body;

    try {
        // Verify student exists and is a student
        const studentCheck = await query('SELECT role FROM user_master WHERE user_id = $1', [studentId]);
        if (studentCheck.rows.length === 0 || studentCheck.rows[0].role !== 'student') {
            res.status(400).json({ message: 'Invalid student ID' });
            return;
        }

        // Verify counselor exists and is a counselor (if provided)
        if (counselorId) {
            const counselorCheck = await query('SELECT role FROM user_master WHERE user_id = $1', [counselorId]);
            if (counselorCheck.rows.length === 0 || counselorCheck.rows[0].role !== 'counselor') {
                res.status(400).json({ message: 'Invalid counselor ID' });
                return;
            }
        }

        const result = await query(
            'UPDATE user_master SET assigned_counsellor_id = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING user_id, full_name, assigned_counsellor_id',
            [counselorId, studentId]
        );

        // Also update any PENDING slips for this student to the new counselor
        if (counselorId) {
            const counselorDetails = await query('SELECT full_name FROM user_master WHERE user_id = $1', [counselorId]);
            const counselorName = counselorDetails.rows[0]?.full_name || 'Assigned Counselor';

            await query(
                "UPDATE requisitionslip_master SET counsellor_id = $1, counsellor_name = $2 WHERE student_id = $3 AND approval_status = 'pending'",
                [counselorId, counselorName, studentId]
            );
        }

        res.json({
            message: 'Counselor assigned successfully',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Assign counselor error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const adminCreateUser = async (req: AuthRequest, res: Response): Promise<void> => {
    const { full_name, email, role, department, student_id, mobile_number, institute } = req.body;

    try {
        const existingUser = await query('SELECT * FROM user_master WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            res.status(400).json({ message: 'User with this email already exists' });
            return;
        }

        // Default password for admin-created users
        const defaultPassword = 'temp-password123';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        const result = await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, institute, must_change_password)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING user_id, full_name, email, role, department, student_id, mobile_number, institute, yearly_balance, must_change_password`,
            [full_name, email, passwordHash, role || 'student', department, student_id, mobile_number, institute, true]
        );

        const newUser = result.rows[0];
        if (newUser.role === 'counselor') {
            await query(
                'INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, $3)',
                [newUser.user_id, full_name, department || null]
            );
        }

        res.status(201).json({
            message: 'User created successfully',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Admin user creation error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { full_name, email, role, department, student_id, mobile_number, institute } = req.body;

    try {
        const result = await query(
            `UPDATE user_master 
             SET full_name = COALESCE($1, full_name), 
                 email = COALESCE($2, email), 
                 role = COALESCE($3, role), 
                 department = COALESCE($4, department), 
                 student_id = COALESCE($5, student_id), 
                 mobile_number = COALESCE($6, mobile_number),
                 institute = COALESCE($7, institute),
                 updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $8
             RETURNING user_id, full_name, email, role, department, student_id, mobile_number, institute, yearly_balance, must_change_password`,
            [full_name, email, role, department, student_id, mobile_number, institute, id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.json({
            message: 'User updated successfully',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('User update error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;

    try {
        const result = await query('DELETE FROM user_master WHERE user_id = $1 RETURNING user_id', [id]);

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('User deletion error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const bulkCreateUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    const { users } = req.body;

    try {
        if (!Array.isArray(users)) {
            res.status(400).json({ message: 'Invalid data format. Expected an array of users.' });
            return;
        }

        const defaultPassword = 'temp-password123';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        const createdUsers = [];
        const errors = [];

        for (const user of users) {
            const { full_name, email, role, department, student_id, mobile_number, counselor_name, institute } = user;

            if (!email || !full_name) {
                errors.push({ email: email || 'unknown', message: 'Email and Full Name are required' });
                continue;
            }

            try {
                let assignedCounselorId = null;
                if (counselor_name) {
                    const counselorResult = await query(
                        "SELECT user_id FROM user_master WHERE LOWER(TRIM(full_name)) = $1 AND role = 'counselor'",
                        [counselor_name.toLowerCase().trim()]
                    );
                    if (counselorResult.rows.length > 0) {
                        assignedCounselorId = counselorResult.rows[0].user_id;
                    }
                }

                const existingUser = await query('SELECT * FROM user_master WHERE email = $1', [email]);
                if (existingUser.rows.length > 0) {
                    const userId = existingUser.rows[0].user_id;
                    // Update counselor assignment if provided
                    if (assignedCounselorId) {
                        await query(
                            'UPDATE user_master SET assigned_counsellor_id = $1 WHERE user_id = $2',
                            [assignedCounselorId, userId]
                        );
                    }
                    createdUsers.push({ ...existingUser.rows[0], message: 'Updated existing user' });
                    continue;
                }

                const result = await query(
                    `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, must_change_password, assigned_counsellor_id, institute)
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                   RETURNING user_id, full_name, email, role`,
                    [full_name, email, passwordHash, role || 'student', department, student_id, mobile_number, true, assignedCounselorId, institute]
                );

                const newUser = result.rows[0];
                if (newUser.role === 'counselor') {
                    await query(
                        'INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, $3)',
                        [newUser.user_id, full_name, department || null]
                    );
                }

                createdUsers.push(newUser);
            } catch (err: any) {
                console.error(`Error creating user ${email}:`, err);
                errors.push({ email, message: err.message });
            }
        }

        res.status(201).json({
            message: `Processed ${users.length} users. ${createdUsers.length} created, ${errors.length} failed.`,
            createdCount: createdUsers.length,
            failedCount: errors.length,
            errors
        });
    } catch (error) {
        console.error('Bulk user creation error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
