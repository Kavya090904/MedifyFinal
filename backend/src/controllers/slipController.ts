import type { Response } from 'express';
import { query } from '../config/db.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

export const createSlip = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.user_id;
    if (!userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    const {
        institute_id,
        department_name,
        student_name,
        phone_no,
        counsellor_id,
        counsellor_name,
        emergency_case,
        description,
        service_type
    } = req.body;

    try {
        // Fetch student's assigned counselor
        const student = await query('SELECT assigned_counsellor_id FROM user_master WHERE user_id = $1', [userId]);
        const assignedCounselorId = student.rows[0]?.assigned_counsellor_id;

        let finalCounselorId = counsellor_id;
        let finalCounselorName = counsellor_name;

        // If automatic assignment exists, use it
        if (assignedCounselorId) {
            finalCounselorId = assignedCounselorId;
            const counselorDef = await query('SELECT full_name FROM user_master WHERE user_id = $1', [assignedCounselorId]);
            finalCounselorName = counselorDef.rows[0]?.full_name;
        }

        const result = await query(
            `INSERT INTO requisitionslip_master 
            (institute_id, department_name, student_id, student_name, phone_no, counsellor_id, counsellor_name, emergency_case, description, service_type)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *`,
            [institute_id, department_name, userId, student_name, phone_no, finalCounselorId, finalCounselorName, emergency_case || 'no', description, service_type]
        );

        res.status(201).json({
            message: 'Requisition slip generated successfully',
            slip: result.rows[0]
        });
    } catch (error) {
        console.error('Create slip error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getMySlips = async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.user_id;
    if (!userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    try {
        const result = await query(
            'SELECT * FROM requisitionslip_master WHERE student_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        res.json({ slips: result.rows });
    } catch (error) {
        console.error('Get my slips error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllSlips = async (req: AuthRequest, res: Response): Promise<void> => {
    const userRole = req.user?.role;
    if (userRole !== 'admin' && userRole !== 'counselor') {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }

    try {
        let result;
        if (userRole === 'counselor') {
            result = await query(
                'SELECT * FROM requisitionslip_master WHERE counsellor_id = $1 ORDER BY created_at DESC',
                [req.user?.user_id]
            );
        } else {
            result = await query(
                'SELECT * FROM requisitionslip_master ORDER BY created_at DESC'
            );
        }
        res.json({ slips: result.rows });
    } catch (error) {
        console.error('Get all slips error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getSlipsByStudent = async (req: AuthRequest, res: Response): Promise<void> => {
    const { studentId } = req.params;
    const userRole = req.user?.role;

    if (userRole !== 'admin' && userRole !== 'counselor' && userRole !== 'hod') {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }

    try {
        const result = await query(
            'SELECT * FROM requisitionslip_master WHERE student_id = $1 ORDER BY created_at DESC',
            [studentId]
        );
        res.json({ slips: result.rows });
    } catch (error) {
        console.error('Get slips by student error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getSlipsByDepartment = async (req: AuthRequest, res: Response): Promise<void> => {
    const { departmentName } = req.params;
    const userRole = req.user?.role;

    if (userRole !== 'admin' && userRole !== 'counselor' && userRole !== 'hod') {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }

    try {
        const result = await query(
            'SELECT * FROM requisitionslip_master WHERE department_name = $1 ORDER BY created_at DESC',
            [departmentName]
        );
        res.json({ slips: result.rows });
    } catch (error) {
        console.error('Get slips by department error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateSlipStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const userRole = req.user?.role;
    if (userRole !== 'admin' && userRole !== 'counselor') {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }

    const { approval_status, remarks } = req.body;

    try {
        const result = await query(
            'UPDATE requisitionslip_master SET approval_status = $1, remarks = $2, updated_at = CURRENT_TIMESTAMP WHERE slip_no = $3 RETURNING *',
            [approval_status, remarks || null, id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'Slip not found' });
            return;
        }

        res.json({
            message: 'Slip status updated successfully',
            slip: result.rows[0]
        });
    } catch (error) {
        console.error('Update slip status error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
