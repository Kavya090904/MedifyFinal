import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';
import { sendVerificationEmail, sendCredentialsEmail } from '../utils/emailService.js';
import * as XLSX from 'xlsx';

export const register = async (req: Request, res: Response): Promise<void> => {
    let { full_name, email, password, role, department, student_id, mobile_number, counselor_name } = req.body;

    // Ensure mobile number has +91 prefix if it's just 10 digits
    if (mobile_number && /^\d{10}$/.test(mobile_number)) {
        mobile_number = '+91' + mobile_number;
    }

    try {
        // Validate mobile number
        if (!/^(\+91)?\d{10}$/.test(mobile_number)) {
            res.status(400).json({ message: 'Mobile number must be 10 digits' });
            return;
        }

        // Check if user already exists
        const existingUser = await query(
            'SELECT * FROM user_master WHERE email = $1 OR student_id = $2 OR mobile_number = $3',
            [email, student_id, mobile_number]
        );

        if (existingUser.rows.length > 0) {
            const user = existingUser.rows[0];
            if (user.email === email) {
                res.status(400).json({ message: 'User with this email already exists' });
            } else if (user.student_id === student_id) {
                res.status(400).json({ message: 'User with this Student/Staff ID already exists' });
            } else {
                res.status(400).json({ message: 'User with this mobile number already exists' });
            }
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        let assignedCounselorId = null;
        let isVerified = true; // Default to true for non-students

        if (role === 'student') {
            isVerified = false; // Students need verification
            if (!counselor_name) {
                res.status(400).json({ message: 'Counselor name is required for student registration' });
                return;
            }

            // Find counselor by name
            const counselorRes = await query(
                "SELECT user_id FROM user_master WHERE LOWER(full_name) = LOWER($1) AND role = 'counselor'",
                [counselor_name]
            );

            if (counselorRes.rows.length === 0) {
                res.status(400).json({ message: 'Counselor not found' });
                return;
            }
            assignedCounselorId = counselorRes.rows[0].user_id;
        }

        // Insert user
        const result = await query(
            `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, must_change_password, assigned_counsellor_id, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING user_id, full_name, email, role, must_change_password, is_verified`,
            [full_name, email, passwordHash, role || 'student', department, student_id, mobile_number, false, assignedCounselorId, isVerified]
        );

        const user = result.rows[0];

        if (user.role === 'counselor') {
            await query(
                'INSERT INTO counselor_master (user_id, full_name, department) VALUES ($1, $2, $3)',
                [user.user_id, full_name, department || null]
            );
        }

        if (user.role === 'student' && !user.is_verified) {
            res.status(201).json({
                message: 'Registration successful. Please wait for counselor verification.',
                user: { ...user, token: null }
            });
            return;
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
    } catch (error: any) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message || error });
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

        if (!user.is_verified) {
            res.status(401).json({ message: 'Account pending verification. Please contact your counselor.' });
            return;
        }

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
    const { new_password, current_password } = req.body;
    const userId = req.user?.user_id;

    if (!userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    // Password validation: Minimum 9 characters
    if (!new_password || new_password.length < 9) {
        res.status(400).json({ message: 'New password must be at least 9 characters long' });
        return;
    }

    try {
        // Fetch current password hash to compare
        const userRes = await query('SELECT password_hash FROM user_master WHERE user_id = $1', [userId]);
        if (userRes.rows.length === 0) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        const currentHash = userRes.rows[0].password_hash;

        // Prevent using the same password
        const isSame = await bcrypt.compare(new_password, currentHash);
        if (isSame) {
            res.status(400).json({ message: 'New password cannot be the same as the current password' });
            return;
        }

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
                // Match department case-insensitively, as department may be stored with different casing
                sql += ` AND LOWER(department) = LOWER($1)`;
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
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getPendingStudents = async (req: AuthRequest, res: Response): Promise<void> => {
    const counselorId = req.user?.user_id;
    const role = req.user?.role;

    try {
        let sql = `SELECT user_id, full_name, email, department, student_id, mobile_number, created_at 
                   FROM user_master 
                   WHERE role = 'student' AND is_verified = FALSE`;
        const params: any[] = [];

        if (role === 'counselor') {
            sql += ` AND assigned_counsellor_id = $1`;
            params.push(counselorId);
        }

        sql += ` ORDER BY created_at ASC`;

        const result = await query(sql, params);
        res.json({ students: result.rows });
    } catch (error) {
        console.error('Get pending students error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const approveStudent = async (req: AuthRequest, res: Response): Promise<void> => {
    const { studentId } = req.body;
    const counselorId = req.user?.user_id;

    if (!studentId) {
        res.status(400).json({ message: 'Student ID is required' });
        return;
    }

    try {
        // Optional: Verify this student is assigned to this counselor (security check)
        if (req.user?.role === 'counselor') {
            const check = await query('SELECT assigned_counsellor_id FROM user_master WHERE user_id = $1', [studentId]);
            if (check.rows.length === 0 || check.rows[0].assigned_counsellor_id !== counselorId) {
                res.status(403).json({ message: 'You are not assigned to this student' });
                return;
            }
        }

        const result = await query(
            'UPDATE user_master SET is_verified = TRUE WHERE user_id = $1 RETURNING user_id, full_name, email',
            [studentId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }

        const student = result.rows[0];

        // Send Email
        await sendVerificationEmail(student.email, student.full_name);

        res.json({ message: 'Student verified and email sent' });
    } catch (error) {
        console.error('Approve student error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const rejectStudent = async (req: AuthRequest, res: Response): Promise<void> => {
    const { studentId } = req.body;
    const counselorId = req.user?.user_id;

    if (!studentId) {
        res.status(400).json({ message: 'Student ID is required' });
        return;
    }

    try {
        // Optional: Verify this student is assigned to this counselor (security check)
        if (req.user?.role === 'counselor') {
            const check = await query('SELECT assigned_counsellor_id FROM user_master WHERE user_id = $1', [studentId]);
            if (check.rows.length === 0 || check.rows[0].assigned_counsellor_id !== counselorId) {
                res.status(403).json({ message: 'You are not assigned to this student' });
                return;
            }
        }

        const result = await query(
            'DELETE FROM user_master WHERE user_id = $1 RETURNING full_name, email',
            [studentId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }

        const student = result.rows[0];

        // Send Rejection Email
        await sendVerificationEmail(student.email, student.full_name, false);

        res.json({ message: 'Student rejected and email sent' });
    } catch (error) {
        console.error('Reject student error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getPublicCounselors = async (req: Request, res: Response): Promise<void> => {
    const { department } = req.query;

    try {
        let sql = `SELECT full_name, department FROM user_master WHERE role = 'counselor'`;
        const params: any[] = [];

        if (department) {
            // Match department case-insensitively to avoid missing counselors due to casing differences
            sql += ` AND LOWER(department) = LOWER($1)`;
            params.push(department);
        }

        sql += ` ORDER BY full_name ASC`;

        const result = await query(sql, params);
        res.json({ counselors: result.rows });
    } catch (error) {
        console.error('Get public counselors error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const bulkUploadStudents = async (req: AuthRequest, res: Response): Promise<void> => {
    const counselorId = req.user?.user_id;

    if (!req.file) {
        res.status(400).json({ message: 'No file uploaded' });
        return;
    }

    try {
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        if (workbook.SheetNames.length === 0) {
            res.status(400).json({ message: 'Excel file has no sheets' });
            return;
        }
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
            res.status(400).json({ message: 'No sheet found' });
            return;
        }
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
            res.status(400).json({ message: 'Sheet not found in workbook' });
            return;
        }
        const data = XLSX.utils.sheet_to_json(sheet);

        if (data.length === 0) {
            res.status(400).json({ message: 'Excel sheet is empty' });
            return;
        }

        const createdUsers: any[] = [];
        const errors: any[] = [];

        // Temp password as per requirement
        const tempPassword = '123456';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(tempPassword, salt);

        // Get counselor department
        let counselorDepartment = '';
        if (counselorId) {
            const counselorRes = await query('SELECT department FROM user_master WHERE user_id = $1', [counselorId]);
            if (counselorRes.rows.length > 0) {
                counselorDepartment = counselorRes.rows[0].department;
            }
        }

        // Helper to normalize keys (lowercase, remove spaces)
        const normalizeKey = (key: string) => key.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');

        for (const item of data) {
            const row: any = {};
            // Create a normalized row object
            Object.keys(item as object).forEach(key => {
                row[normalizeKey(key)] = (item as any)[key];
            });

            // Map normalized keys to variables
            // expected: fullname, email, studentid, mobilenumber, department, institute
            const fullName = row['fullname'] || row['name'] || (item as any)['Full Name'];
            const email = (row['email'] || row['mail'])?.toString().trim();
            const studentId = row['studentid'] || row['id'] || row['enrollment'] || (item as any)['Student ID'];
            const mobileNumber = row['mobilenumber'] || row['phone'] || row['mobile'] || row['contact'];
            const department = row['department'] || row['dept'] || counselorDepartment;
            const institute = row['institute'] || row['college'];

            if (!email || !fullName || !studentId) {
                errors.push({ row: item, message: 'Missing required fields (Name, Email, ID)' });
                continue;
            }

            try {
                // Check for duplicates
                const existingUser = await query(
                    'SELECT * FROM user_master WHERE email = $1 OR student_id = $2',
                    [email, studentId]
                );

                if (existingUser.rows.length > 0) {
                    errors.push({ email, message: 'User with this Email or Student ID already exists' });
                    continue;
                }

                // Create user
                const result = await query(
                    `INSERT INTO user_master (full_name, email, password_hash, role, department, student_id, mobile_number, institute, must_change_password, assigned_counsellor_id, is_verified)
                     VALUES ($1, $2, $3, 'student', $4, $5, $6, $7, $8, $9, $10)
                     RETURNING user_id, full_name, email, student_id`,
                    [
                        fullName,
                        email,
                        passwordHash,
                        department,
                        studentId,
                        mobileNumber,
                        institute,
                        true, // Must change password
                        counselorId,
                        true // Auto-verified since counselor is uploading
                    ]
                );

                const newUser = result.rows[0];
                createdUsers.push(newUser);

                // Send Credential Email
                await sendCredentialsEmail(newUser.email, newUser.full_name, newUser.student_id, tempPassword);

            } catch (err: any) {
                console.error(`Error processing row for ${email}:`, err);
                errors.push({ email, message: err.message });
            }
        }

        res.json({
            message: `Processed ${data.length} rows. ${createdUsers.length} created, ${errors.length} failed.`,
            createdCount: createdUsers.length,
            failedCount: errors.length,
            errors
        });

    } catch (error) {
        console.error('Bulk upload error:', error);
        res.status(500).json({ message: 'Internal server error processing file' });
    }
};
